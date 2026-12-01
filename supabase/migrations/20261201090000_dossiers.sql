-- Dossiers pour ranger les documents écrits et les fichiers du projet.
-- Additif uniquement : nouvelle table, nouvelle colonne folder_id (vide pour l'existant), rien n'est supprimé.
-- Supprimer un dossier = corbeille (deleted_at) : son contenu garde folder_id et réapparaît « pas encore rangé ».

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  parent_id uuid references public.folders (id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  color text not null default 'indigo' check (color in ('indigo', 'corail', 'bleu', 'vert', 'jaune', 'rose', 'violet', 'gris')),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  deleted_by uuid references auth.users (id) on delete set null
);
create index if not exists folders_group_idx on public.folders (group_id);
alter table public.folders enable row level security;
drop policy if exists "dossiers lisibles" on public.folders;
create policy "dossiers lisibles" on public.folders for select using (public.is_member(group_id));
drop policy if exists "dossiers créés" on public.folders;
create policy "dossiers créés" on public.folders for insert with check (public.can_write(group_id) and created_by = auth.uid());
drop policy if exists "dossiers modifiés" on public.folders;
create policy "dossiers modifiés" on public.folders for update using (public.can_write(group_id)) with check (public.can_write(group_id));

-- Un dossier ne change jamais de projet, et son parent est du même projet.
create or replace function public.guard_folder()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id;
    new.group_id := old.group_id;
    new.created_by := old.created_by;
    new.created_at := old.created_at;
  end if;
  if new.parent_id is not null then
    if new.parent_id = new.id or not exists (select 1 from folders f where f.id = new.parent_id and f.group_id = new.group_id) then
      raise exception 'dossier parent invalide';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists folders_guard on public.folders;
create trigger folders_guard before insert or update on public.folders for each row execute function public.guard_folder();
revoke execute on function public.guard_folder() from public, anon, authenticated;

alter table public.notes add column if not exists folder_id uuid references public.folders (id) on delete set null;
alter table public.documents add column if not exists folder_id uuid references public.folders (id) on delete set null;

-- Le dossier d'un document est toujours du même projet.
create or replace function public.guard_item_folder()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.folder_id is not null and not exists (select 1 from folders f where f.id = new.folder_id and f.group_id = new.group_id) then
    raise exception 'dossier invalide';
  end if;
  return new;
end;
$$;
drop trigger if exists notes_folder_guard on public.notes;
create trigger notes_folder_guard before insert or update of folder_id on public.notes for each row execute function public.guard_item_folder();
drop trigger if exists documents_folder_guard on public.documents;
create trigger documents_folder_guard before insert or update of folder_id on public.documents for each row execute function public.guard_item_folder();
revoke execute on function public.guard_item_folder() from public, anon, authenticated;

-- Corbeille : les dossiers s'ajoutent.
create or replace function public.list_trash(gid uuid)
returns table (kind text, id uuid, title text, deleted_at timestamptz, deleted_by uuid)
language plpgsql security definer set search_path = public as $$
begin
  if not is_member(gid) then raise exception 'accès refusé'; end if;
  return query
    select 'task'::text, t.id, t.title, t.deleted_at, t.deleted_by from tasks t where t.group_id = gid and t.deleted_at > now() - interval '30 days'
    union all
    select 'link'::text, l.id, l.title, l.deleted_at, l.deleted_by from links l where l.group_id = gid and l.deleted_at > now() - interval '30 days'
    union all
    select 'document'::text, d.id, d.name, d.deleted_at, d.deleted_by from documents d where d.group_id = gid and d.deleted_at > now() - interval '30 days'
    union all
    select 'note'::text, n.id, n.title, n.deleted_at, n.deleted_by from notes n where n.group_id = gid and n.deleted_at > now() - interval '30 days'
    union all
    select 'channel'::text, c.id, '#' || c.name, c.deleted_at, c.deleted_by from channels c where c.group_id = gid and c.deleted_at > now() - interval '30 days'
    union all
    select 'folder'::text, f.id, f.name, f.deleted_at, f.deleted_by from folders f where f.group_id = gid and f.deleted_at > now() - interval '30 days'
    order by 4 desc;
end;
$$;

create or replace function public.restore_item(item_kind text, item_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare gid uuid;
begin
  if item_kind = 'task' then
    select group_id into gid from tasks where id = item_id;
    if gid is null or not can_write(gid) then raise exception 'accès refusé'; end if;
    update tasks set deleted_at = null, deleted_by = null where id = item_id;
  elsif item_kind = 'link' then
    select group_id into gid from links where id = item_id;
    if gid is null or not can_write(gid) then raise exception 'accès refusé'; end if;
    update links set deleted_at = null, deleted_by = null where id = item_id;
  elsif item_kind = 'document' then
    select group_id into gid from documents where id = item_id;
    if gid is null or not can_write(gid) then raise exception 'accès refusé'; end if;
    update documents set deleted_at = null, deleted_by = null where id = item_id;
  elsif item_kind = 'note' then
    select group_id into gid from notes where id = item_id;
    if gid is null or not can_write(gid) then raise exception 'accès refusé'; end if;
    update notes set deleted_at = null, deleted_by = null where id = item_id;
  elsif item_kind = 'channel' then
    select group_id into gid from channels where id = item_id;
    if gid is null or not is_admin(gid) then raise exception 'accès refusé'; end if;
    update channels set deleted_at = null, deleted_by = null where id = item_id;
  elsif item_kind = 'folder' then
    select group_id into gid from folders where id = item_id;
    if gid is null or not can_write(gid) then raise exception 'accès refusé'; end if;
    update folders set deleted_at = null, deleted_by = null where id = item_id;
  else
    raise exception 'type inconnu';
  end if;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'folders') then
    alter publication supabase_realtime add table public.folders;
  end if;
end $$;
