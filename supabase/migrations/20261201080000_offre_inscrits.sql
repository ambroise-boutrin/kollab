-- Kollab : offre Fondateur offerte aux comptes inscrits avant le 1er décembre 2026.
-- Additif : une nouvelle table, group_plan() redéfini. Rien n'est supprimé.
-- Les groupes que ces comptes créent plus tard sont aussi couverts.
-- Les futurs inscrits n'y ont pas droit.

create table if not exists public.plan_offert (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'founder' check (plan in ('team', 'founder')),
  jusqu_au timestamptz,            -- null = à vie
  created_at timestamptz not null default now()
);
alter table public.plan_offert enable row level security;
-- Aucune policy : seul le serveur lit cette table.

-- Les comptes inscrits aujourd'hui (et seulement eux).
insert into public.plan_offert (user_id)
select id from auth.users
on conflict (user_id) do nothing;

-- L'offre payée passe en premier, sinon l'offre offerte au créateur du groupe.
create or replace function public.group_plan(gid uuid)
returns text
language sql
stable security definer
set search_path to 'public'
as $$
  select coalesce(
    (select b.plan from group_billing b
      where b.group_id = gid
        and b.plan <> 'free'
        and (b.status = 'active' or (b.status = 'past_due' and b.grace_until > now()))),
    (select o.plan from groups g
      join plan_offert o on o.user_id = g.created_by
      where g.id = gid
        and (o.jusqu_au is null or o.jusqu_au > now())),
    'free');
$$;

-- Vérification : doit lister tes groupes avec « founder ».
select g.name, public.group_plan(g.id) as offre
from public.groups g
where g.deleted_at is null;
