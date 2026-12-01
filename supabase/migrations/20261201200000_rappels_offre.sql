-- Kollab : rappels de mise à niveau.
-- Additif : un type de notification en plus, deux champs de plus dans group_billing_info,
-- une fonction pour prévenir les admins. Rien n'est supprimé.

-- 1. Nouveau type de notification « upgrade » (un membre demande à l'admin de passer à Équipe).
alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('assigned', 'mention', 'invited', 'joined', 'upgrade'));

-- 2. Place utilisée par les fichiers du groupe, et place permise par l'offre.
create or replace function public.plan_storage_limit(p text)
returns bigint language sql immutable set search_path = public as $$
  select case when p in ('team', 'founder') then 20::bigint else 1::bigint end * 1024 * 1024 * 1024;
$$;

create or replace function public.group_billing_info(gid uuid)
returns json language sql stable security definer set search_path = public as $$
  select case when not is_member(gid) then null else json_build_object(
    'plan', group_plan(gid),
    'paidPlan', coalesce(b.plan, 'free'),
    'status', coalesce(b.status, 'active'),
    'period', b.billing_period,
    'periodEnd', b.current_period_end,
    'graceUntil', b.grace_until,
    'trialEnd', case when b.trial_end > now() then b.trial_end end,
    'trialUsed', b.stripe_subscription_id is not null,
    'hasCustomer', b.stripe_customer_id is not null,
    'members', (select count(*) from group_members where group_id = gid),
    'memberLimit', plan_member_limit(group_plan(gid)),
    'locked', group_locked(gid),
    'founderLeft', greatest(0, 20 - (select count(*) from group_billing where plan = 'founder' and status <> 'canceled')),
    'storageUsed', (select coalesce(sum(size), 0) from documents where group_id = gid),
    'storageLimit', plan_storage_limit(group_plan(gid))
  ) end
  from (select 1) one left join group_billing b on b.group_id = gid;
$$;

-- 3. Un membre prévient les admins (une fois par jour au plus). Renvoie le nombre d'admins prévenus.
create or replace function public.ask_upgrade(gid uuid, reason text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_member(gid) then raise exception 'non membre'; end if;
  if exists (select 1 from notifications where kind = 'upgrade' and group_id = gid and actor_id = auth.uid()
             and created_at > now() - interval '1 day') then return -1; end if;
  insert into notifications (user_id, group_id, actor_id, kind, title, body, link, data)
  select m.user_id, gid, auth.uid(), 'upgrade', 'Passer à Équipe ?',
         actor_name() || ' aimerait ' || case reason
           when 'discord' then 'relier Discord au chat'
           when 'calls' then 'lancer des appels à plusieurs'
           when 'members' then 'inviter plus de 5 membres'
           when 'storage' then 'plus de place pour les fichiers'
           else 'passer à l''offre Équipe' end,
         '/projet?offres=1', jsonb_build_object('reason', reason)
  from group_members m
  where m.group_id = gid and m.role = 'admin' and m.user_id <> auth.uid();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.ask_upgrade(uuid, text) from public, anon;
grant execute on function public.ask_upgrade(uuid, text) to authenticated;

-- Vérification : place utilisée par groupe, et place permise.
select g.name, pg_size_pretty((select coalesce(sum(size), 0) from public.documents d where d.group_id = g.id)) as utilise,
       pg_size_pretty(public.plan_storage_limit(public.group_plan(g.id))) as permis
from public.groups g where g.deleted_at is null;
