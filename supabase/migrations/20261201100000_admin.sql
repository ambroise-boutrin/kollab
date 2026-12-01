-- Espace admin de Kollab : réservé aux comptes de platform_admins (au départ, celui d'Ambroise).
-- Tout est vérifié côté serveur : chaque fonction refuse un compte qui n'est pas dans la liste.
-- Les actions (mot de passe, email, suspension, offres) passent par la fonction edge « admin ».
-- Migration additive : de nouvelles tables et fonctions, group_plan() redéfini. Rien n'est supprimé.

-- Qui est admin de Kollab ----------------------------------------------------
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;
-- Aucune politique : personne ne lit ni n'écrit cette table depuis l'app.

insert into public.platform_admins (user_id)
select id from auth.users where lower(email) = 'boutrinambroise@gmail.com'
on conflict (user_id) do nothing;

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from platform_admins where user_id = auth.uid());
$$;
revoke execute on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;

-- Journal : qui a fait quoi, à qui, quand --------------------------------------
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  admin_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_user uuid,
  target_group uuid,
  target_label text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.admin_log enable row level security;
drop policy if exists "journal lisible par les admins Kollab" on public.admin_log;
create policy "journal lisible par les admins Kollab" on public.admin_log
  for select using (public.is_platform_admin());
-- Pas d'écriture depuis l'app : seule la fonction edge « admin » (clé service) écrit.

-- Offre posée à la main par un admin sur un groupe (passe avant tout le reste) ------
create table if not exists public.group_admin_plan (
  group_id uuid primary key references public.groups (id) on delete cascade,
  plan text not null check (plan in ('free', 'team', 'founder')),
  until timestamptz,               -- null = sans fin
  set_by uuid references auth.users (id) on delete set null,
  set_at timestamptz not null default now()
);
alter table public.group_admin_plan enable row level security;
-- Aucune politique : seul le serveur lit et écrit.

-- Offre offerte à un compte (créée par la migration « offre-inscrits ») ; la recréer ne change rien.
create table if not exists public.plan_offert (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'founder' check (plan in ('team', 'founder')),
  jusqu_au timestamptz,
  created_at timestamptz not null default now()
);
alter table public.plan_offert enable row level security;

-- Offre en vigueur : choix de l'admin, sinon offre payée, sinon offre offerte au créateur, sinon Gratuit.
create or replace function public.group_plan(gid uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(
    (select a.plan from group_admin_plan a
      where a.group_id = gid and (a.until is null or a.until > now())),
    (select b.plan from group_billing b
      where b.group_id = gid
        and b.plan <> 'free'
        and (b.status = 'active' or (b.status = 'past_due' and b.grace_until > now()))),
    (select o.plan from groups g
      join plan_offert o on o.user_id = g.created_by
      where g.id = gid and (o.jusqu_au is null or o.jusqu_au > now())),
    'free');
$$;

-- Lectures pour l'espace admin ------------------------------------------------
create or replace function public.admin_guard()
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then
    raise exception 'admin_seulement' using errcode = '42501';
  end if;
end;
$$;

-- Chiffres du haut.
create or replace function public.admin_overview()
returns json language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform admin_guard();
  return json_build_object(
    'users', (select count(*) from auth.users),
    'newUsers', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'activeUsers', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'groups', (select count(*) from groups where deleted_at is null),
    'paidGroups', (select count(*) from group_billing where plan <> 'free' and status = 'active' and stripe_subscription_id is not null),
    'lateGroups', (select count(*) from group_billing where status = 'past_due'),
    'founderUsed', (select count(*) from group_billing where plan = 'founder' and status <> 'canceled'),
    'offered', (select count(*) from plan_offert where jusqu_au is null or jusqu_au > now())
  );
end;
$$;

-- Une ligne par compte.
create or replace function public.admin_user_row(u auth.users)
returns json language sql stable security definer set search_path = public, auth as $$
  select json_build_object(
    'id', u.id,
    'email', u.email,
    'name', coalesce(p.name, split_part(u.email, '@', 1)),
    'color', coalesce(p.color, '#5546E0'),
    'avatarUrl', p.avatar_url,
    'createdAt', u.created_at,
    'lastSignIn', u.last_sign_in_at,
    'confirmed', u.email_confirmed_at is not null,
    'bannedUntil', case when u.banned_until > now() then u.banned_until end,
    'providers', coalesce(u.raw_app_meta_data -> 'providers', '[]'::jsonb),
    'groups', (select count(*) from group_members m join groups g on g.id = m.group_id where m.user_id = u.id and g.deleted_at is null),
    'offered', (select json_build_object('plan', o.plan, 'until', o.jusqu_au) from plan_offert o
                 where o.user_id = u.id and (o.jusqu_au is null or o.jusqu_au > now())),
    'bestPlan', (select coalesce(max(case public.group_plan(m.group_id) when 'founder' then 3 when 'team' then 2 else 1 end), 0)
                 from group_members m join groups g on g.id = m.group_id where m.user_id = u.id and g.deleted_at is null),
    'isAdmin', exists (select 1 from platform_admins a where a.user_id = u.id)
  )
  from (select 1) one left join profiles p on p.id = u.id;
$$;
revoke execute on function public.admin_user_row(auth.users) from public, anon, authenticated;

-- Comptes, récents d'abord ; q cherche dans le nom et l'email.
create or replace function public.admin_users(q text default '', lim int default 100)
returns json language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform admin_guard();
  return coalesce((
    select json_agg(admin_user_row(u) order by u.created_at desc)
    from (
      select u.* from auth.users u left join profiles p on p.id = u.id
      where coalesce(q, '') = ''
         or u.email ilike '%' || q || '%'
         or p.name ilike '%' || q || '%'
      order by u.created_at desc
      limit least(greatest(lim, 1), 500)
    ) u
  ), '[]'::json);
end;
$$;

-- Fiche d'un compte : ses groupes en plus.
create or replace function public.admin_user(uid uuid)
returns json language plpgsql stable security definer set search_path = public, auth as $$
declare
  r json;
begin
  perform admin_guard();
  select admin_user_row(u) into r from auth.users u where u.id = uid;
  if r is null then return null; end if;
  return (r::jsonb || jsonb_build_object(
    'groupList', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'name', g.name, 'role', m.role, 'plan', public.group_plan(g.id),
        'members', (select count(*) from group_members x where x.group_id = g.id),
        'owner', g.created_by = uid, 'deletedAt', g.deleted_at) order by m.joined_at)
      from group_members m join groups g on g.id = m.group_id where m.user_id = uid
    ), '[]'::jsonb)
  ))::json;
end;
$$;

-- Groupes (projets), récents d'abord, supprimés compris.
create or replace function public.admin_groups(q text default '', lim int default 100)
returns json language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform admin_guard();
  return coalesce((
    select json_agg(json_build_object(
      'id', g.id,
      'name', g.name,
      'color', g.color,
      'createdAt', g.created_at,
      'deletedAt', g.deleted_at,
      'owner', (select json_build_object('id', u.id, 'email', u.email, 'name', coalesce(p.name, u.email))
                from auth.users u left join profiles p on p.id = u.id where u.id = g.created_by),
      'members', (select count(*) from group_members m where m.group_id = g.id),
      'plan', public.group_plan(g.id),
      'source', case
        when exists (select 1 from group_admin_plan a where a.group_id = g.id and (a.until is null or a.until > now())) then 'admin'
        when exists (select 1 from group_billing b where b.group_id = g.id and b.plan <> 'free'
                      and (b.status = 'active' or (b.status = 'past_due' and b.grace_until > now()))) then 'stripe'
        when exists (select 1 from plan_offert o where o.user_id = g.created_by and (o.jusqu_au is null or o.jusqu_au > now())) then 'offert'
        else 'free' end,
      'adminPlan', (select json_build_object('plan', a.plan, 'until', a.until) from group_admin_plan a where a.group_id = g.id),
      'billing', (select json_build_object('plan', b.plan, 'status', b.status, 'periodEnd', b.current_period_end,
                    'graceUntil', b.grace_until, 'trialEnd', b.trial_end, 'stripe', b.stripe_subscription_id is not null)
                  from group_billing b where b.group_id = g.id)
    ) order by g.created_at desc)
    from (
      select g.* from groups g
      where coalesce(q, '') = '' or g.name ilike '%' || q || '%'
         or exists (select 1 from auth.users u where u.id = g.created_by and u.email ilike '%' || q || '%')
      order by g.created_at desc
      limit least(greatest(lim, 1), 500)
    ) g
  ), '[]'::json);
end;
$$;

-- Journal, récent d'abord.
create or replace function public.admin_journal(lim int default 100)
returns json language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform admin_guard();
  return coalesce((
    select json_agg(json_build_object(
      'id', l.id, 'action', l.action, 'targetUser', l.target_user, 'targetGroup', l.target_group,
      'label', l.target_label, 'details', l.details, 'at', l.created_at,
      'by', (select coalesce(p.name, u.email) from auth.users u left join profiles p on p.id = u.id where u.id = l.admin_id)
    ) order by l.created_at desc)
    from (select * from admin_log order by created_at desc limit least(greatest(lim, 1), 500)) l
  ), '[]'::json);
end;
$$;

revoke execute on function public.admin_guard() from public, anon;
revoke execute on function public.admin_overview() from public, anon;
revoke execute on function public.admin_users(text, int) from public, anon;
revoke execute on function public.admin_user(uuid) from public, anon;
revoke execute on function public.admin_groups(text, int) from public, anon;
revoke execute on function public.admin_journal(int) from public, anon;
grant execute on function public.admin_guard() to authenticated;
grant execute on function public.admin_overview() to authenticated;
grant execute on function public.admin_users(text, int) to authenticated;
grant execute on function public.admin_user(uuid) to authenticated;
grant execute on function public.admin_groups(text, int) to authenticated;
grant execute on function public.admin_journal(int) to authenticated;
