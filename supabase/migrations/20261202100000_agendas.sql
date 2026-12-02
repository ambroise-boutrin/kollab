-- Agendas reliés (Google, Outlook, lien iCal) et lien iCal Kollab personnel. Ajout seulement.
-- Les accès aux agendas sont chiffrés dans Supabase Vault : l'app ne les lit jamais,
-- seule la fonction serveur « calendar » s'en sert.

create table if not exists public.calendar_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('google', 'microsoft', 'ical')),
  label text not null default '' check (char_length(label) <= 60),
  account text,
  color text not null default '#7A7F8E' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  show boolean not null default true,
  push boolean not null default false,
  secret uuid,                -- jeton de renouvellement ou lien iCal, dans vault.secrets
  remote_calendar_id text,    -- agenda « Kollab » créé chez Google ou Outlook
  last_error text,
  synced_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists calendar_links_user_idx on public.calendar_links (user_id);
alter table public.calendar_links enable row level security;

drop policy if exists "calendar_links_select_own" on public.calendar_links;
create policy "calendar_links_select_own" on public.calendar_links for select to authenticated using (user_id = auth.uid());
drop policy if exists "calendar_links_update_own" on public.calendar_links;
create policy "calendar_links_update_own" on public.calendar_links for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- L'app lit et règle seulement l'affichage ; la création et la suppression passent par la fonction serveur.
revoke all on public.calendar_links from anon, authenticated;
grant select (id, user_id, provider, label, account, color, show, push, last_error, synced_at, created_at) on public.calendar_links to authenticated;
grant update (label, color, show, push) on public.calendar_links to authenticated;

-- Lien iCal Kollab : un jeton secret par personne, à coller dans n'importe quel agenda.
create table if not exists public.calendar_feeds (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now()
);
alter table public.calendar_feeds enable row level security;
drop policy if exists "calendar_feeds_select_own" on public.calendar_feeds;
create policy "calendar_feeds_select_own" on public.calendar_feeds for select to authenticated using (user_id = auth.uid());
drop policy if exists "calendar_feeds_insert_own" on public.calendar_feeds;
create policy "calendar_feeds_insert_own" on public.calendar_feeds for insert to authenticated with check (user_id = auth.uid());
revoke all on public.calendar_feeds from anon;
grant select, insert on public.calendar_feeds to authenticated;

-- Range un accès dans Vault (nouveau ou remplacé). Fonction serveur seulement.
create or replace function public.calendar_secret_put(link uuid, val text)
returns void language plpgsql security definer set search_path = '' as $$
declare cur uuid;
begin
  select secret into cur from public.calendar_links where id = link;
  if cur is null then
    update public.calendar_links set secret = vault.create_secret(val) where id = link;
  else
    perform vault.update_secret(cur, val);
  end if;
end $$;

create or replace function public.calendar_secret_read(link uuid)
returns text language sql security definer set search_path = '' stable as $$
  select nullif((select decrypted_secret from vault.decrypted_secrets where id = l.secret), '')
  from public.calendar_links l where l.id = link
$$;

-- Délier : l'accès est effacé de Vault, puis la ligne.
create or replace function public.calendar_forget(link uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare cur uuid;
begin
  select secret into cur from public.calendar_links where id = link;
  if cur is not null then delete from vault.secrets where id = cur; end if;
  delete from public.calendar_links where id = link;
end $$;

-- Réglages des connexions Google et Microsoft (identifiant et secret), rangés dans Vault par leur nom.
create or replace function public.calendar_app_config(cfg_name text)
returns jsonb language sql security definer set search_path = '' stable as $$
  select decrypted_secret::jsonb from vault.decrypted_secrets where name = cfg_name order by created_at desc limit 1
$$;

revoke all on function public.calendar_secret_put(uuid, text) from public, anon, authenticated;
revoke all on function public.calendar_secret_read(uuid) from public, anon, authenticated;
revoke all on function public.calendar_forget(uuid) from public, anon, authenticated;
revoke all on function public.calendar_app_config(text) from public, anon, authenticated;

-- Clé qui signe l'état des connexions (qui se connecte).
insert into public.app_secrets (name, value) values ('calendar_key', encode(extensions.gen_random_bytes(32), 'hex')) on conflict do nothing;
