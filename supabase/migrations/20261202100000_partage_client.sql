-- Partager un projet avec un client : un lien secret, en lecture seule, sans compte.
-- Le client ne voit que l'avancement (sprints, titres des tâches) et les documents choisis.
-- Jamais : chat, membres, revues GitHub, commentaires, fichiers.
-- Migration additive : une nouvelle table et de nouvelles fonctions. Rien n'est supprimé.

create table if not exists public.client_shares (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  token text not null unique,
  show_tasks boolean not null default true,
  show_roadmap boolean not null default true,
  note_ids uuid[] not null default '{}',
  views int not null default 0,
  last_viewed_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
-- Un seul lien actif par projet.
create unique index if not exists client_shares_one_active on public.client_shares (group_id) where revoked_at is null;
alter table public.client_shares enable row level security;
-- Aucune politique : tout passe par les fonctions ci-dessous (admins du projet, ou jeton du client).

-- Jeton non devinable : 144 bits aléatoires, lisibles dans une adresse.
create or replace function public.new_share_token()
returns text language sql volatile set search_path = public, extensions as $$
  select replace(translate(encode(extensions.gen_random_bytes(18), 'base64'), '+/', '-_'), '=', '');
$$;
revoke execute on function public.new_share_token() from public, anon, authenticated;

-- Côté équipe (admins) ----------------------------------------------------------
create or replace function public.client_share_get(gid uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s client_shares;
begin
  if not is_admin(gid) then raise exception 'accès refusé'; end if;
  select * into s from client_shares where group_id = gid and revoked_at is null;
  if s.id is null then return null; end if;
  return jsonb_build_object('token', s.token, 'showTasks', s.show_tasks, 'showRoadmap', s.show_roadmap,
    'noteIds', to_jsonb(s.note_ids), 'views', s.views, 'lastViewedAt', s.last_viewed_at, 'createdAt', s.created_at);
end;
$$;

-- Crée le lien s'il n'existe pas, sinon met à jour ce que le client voit.
create or replace function public.client_share_save(gid uuid, p_show_tasks boolean, p_show_roadmap boolean, p_note_ids uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare ids uuid[];
begin
  if not is_admin(gid) then raise exception 'accès refusé'; end if;
  -- Seulement des documents de ce projet.
  select coalesce(array_agg(n.id), '{}') into ids from notes n
    where n.group_id = gid and n.deleted_at is null and n.id = any(coalesce(p_note_ids, '{}'));
  update client_shares set show_tasks = coalesce(p_show_tasks, true), show_roadmap = coalesce(p_show_roadmap, true), note_ids = ids
    where group_id = gid and revoked_at is null;
  if not found then
    insert into client_shares (group_id, token, show_tasks, show_roadmap, note_ids)
    values (gid, new_share_token(), coalesce(p_show_tasks, true), coalesce(p_show_roadmap, true), ids);
  end if;
  return client_share_get(gid);
end;
$$;

-- Coupe le lien : l'ancienne adresse ne marche plus jamais.
create or replace function public.client_share_revoke(gid uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin(gid) then raise exception 'accès refusé'; end if;
  update client_shares set revoked_at = now() where group_id = gid and revoked_at is null;
end;
$$;

revoke execute on function public.client_share_get(uuid) from public, anon;
revoke execute on function public.client_share_save(uuid, boolean, boolean, uuid[]) from public, anon;
revoke execute on function public.client_share_revoke(uuid) from public, anon;
grant execute on function public.client_share_get(uuid) to authenticated;
grant execute on function public.client_share_save(uuid, boolean, boolean, uuid[]) to authenticated;
grant execute on function public.client_share_revoke(uuid) to authenticated;

-- Côté client (sans compte) -----------------------------------------------------
create or replace function public.client_view(tok text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s client_shares; g groups; res jsonb;
begin
  if tok is null or char_length(tok) < 20 then return null; end if;
  select * into s from client_shares where token = tok and revoked_at is null;
  if s.id is null then return null; end if;
  select * into g from groups where id = s.group_id and deleted_at is null;
  if g.id is null then return null; end if;
  update client_shares set views = views + 1, last_viewed_at = now() where id = s.id;

  res := jsonb_build_object(
    'project', jsonb_build_object('id', g.id, 'name', g.name, 'color', g.color, 'logoUrl', g.logo_url),
    'showTasks', s.show_tasks,
    'showRoadmap', s.show_roadmap,
    'sprints', coalesce((
      select jsonb_agg(jsonb_build_object('id', sp.id, 'name', sp.name, 'goal', sp.goal, 'startsOn', sp.starts_on,
        'endsOn', sp.ends_on, 'status', sp.status) order by sp.starts_on)
      from sprints sp where sp.group_id = g.id and sp.deleted_at is null), '[]'::jsonb),
    'tasks', case when s.show_tasks then coalesce((
      select jsonb_agg(jsonb_build_object('id', t.id, 'title', t.title, 'status', t.status, 'points', t.points,
        'sprintId', t.sprint_id, 'doneAt', t.done_at, 'dueOn', t.due_on) order by t.position)
      from (select * from tasks where group_id = g.id and deleted_at is null order by position limit 500) t), '[]'::jsonb)
      else '[]'::jsonb end,
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object('id', n.id, 'title', n.title, 'kind', n.kind, 'updatedAt', n.updated_at) order by n.updated_at desc)
      from notes n where n.group_id = g.id and n.deleted_at is null and n.id = any(s.note_ids)), '[]'::jsonb),
    'updatedAt', greatest(
      (select max(coalesce(t.done_at, t.created_at)) from tasks t where t.group_id = g.id),
      (select max(n.updated_at) from notes n where n.id = any(s.note_ids)))
  );
  return res;
end;
$$;

-- Contenu d'un document partagé (état Yjs), seulement s'il fait partie du partage.
create or replace function public.client_view_note(tok text, nid uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s client_shares;
begin
  if tok is null or char_length(tok) < 20 then return null; end if;
  select * into s from client_shares where token = tok and revoked_at is null;
  if s.id is null or not (nid = any(s.note_ids)) then return null; end if;
  return (select jsonb_build_object('id', n.id, 'title', n.title, 'kind', n.kind, 'ystate', n.ystate, 'preview', n.preview, 'updatedAt', n.updated_at)
    from notes n join groups g on g.id = n.group_id
    where n.id = nid and n.group_id = s.group_id and n.deleted_at is null and g.deleted_at is null);
end;
$$;

revoke execute on function public.client_view(text) from public;
revoke execute on function public.client_view_note(text, uuid) from public;
grant execute on function public.client_view(text) to anon, authenticated;
grant execute on function public.client_view_note(text, uuid) to anon, authenticated;
