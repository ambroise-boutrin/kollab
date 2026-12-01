-- Recherche Cmd+K : chercher vite dans les messages du chat.
-- Additif uniquement : une extension et un index. Aucune donnée n'est modifiée.
-- Sans cet index la recherche marche quand même, elle est juste plus lente sur les gros projets.
create extension if not exists pg_trgm with schema extensions;
create index if not exists messages_body_trgm_idx on public.messages using gin (body extensions.gin_trgm_ops);
