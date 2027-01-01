-- =====================================================================
--  Foody – gemeinsamer Speicher in der Cashboard-Datenbank
--  Einmalig im Supabase-Dashboard unter "SQL Editor" ausführen.
--  Das Skript kann gefahrlos erneut ausgeführt werden und fasst
--  die Tabellen des Cashboards nicht an.
-- =====================================================================

-- Eine einzige Zeile: Plan, Vorrat, Einkaufsliste, eigene Gerichte und Personen der Familie.
-- "version" verhindert, dass sich zwei Handys gegenseitig überschreiben.
create table if not exists public.foody (
  id          int primary key default 1 check (id = 1),
  daten       jsonb not null,
  version     bigint not null default 1,
  updated_at  timestamptz not null default now()
);

-- Nur angemeldete Nutzer (ihr beide) dürfen lesen und schreiben. Löschen darf niemand.
alter table public.foody enable row level security;
revoke all on public.foody from anon, authenticated;
grant select, insert, update on public.foody to authenticated;

drop policy if exists "foody_select" on public.foody;
drop policy if exists "foody_insert" on public.foody;
drop policy if exists "foody_update" on public.foody;
create policy "foody_select" on public.foody for select to authenticated using (true);
create policy "foody_insert" on public.foody for insert to authenticated with check (true);
create policy "foody_update" on public.foody for update to authenticated using (true) with check (true);

-- Live-Abgleich zwischen den Handys
do $$
begin
  alter publication supabase_realtime add table public.foody;
exception when duplicate_object then null;
end $$;
