-- Reisen und Freigaben
--
-- Diese Datei einmal komplett in den SQL Editor von Supabase einfügen und ausführen.
-- Alles steht in einer Transaktion: Entweder klappt alles, oder es wird nichts verändert.

begin;

-- ---------------------------------------------------------------------------
-- Tabellen
-- ---------------------------------------------------------------------------

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  -- Wird ein Konto gelöscht, verschwinden auch seine Reisen.
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  destination text not null check (char_length(btrim(destination)) between 1 and 120),
  start_date date not null,
  end_date date not null,
  description text not null default '' check (char_length(description) <= 5000),
  created_at timestamptz not null default now(),
  constraint trips_end_not_before_start check (end_date >= start_date)
);

create index trips_owner_id_idx on public.trips (owner_id);

create table public.trip_shares (
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  permission text not null check (permission in ('lesen', 'bearbeiten')),
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

create index trip_shares_user_id_idx on public.trip_shares (user_id);

-- ---------------------------------------------------------------------------
-- Hilfsfunktionen
--
-- Die Regeln der Reisen müssen in den Freigaben nachsehen und umgekehrt. Direkt
-- in den Regeln wäre das eine endlose Schleife. Diese Funktionen lesen deshalb
-- mit "security definer" an den Regeln vorbei. Sie antworten nur über die gerade
-- angemeldete Person und liegen in einem Schema, das die Data API nicht anbietet.
-- ---------------------------------------------------------------------------

create schema if not exists private;

create function private.is_trip_owner(checked_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.trips
    where id = checked_trip_id
      and owner_id = (select auth.uid())
  );
$$;

-- 'lesen', 'bearbeiten' oder null, wenn nichts freigegeben ist
create function private.shared_permission(checked_trip_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select permission
  from public.trip_shares
  where trip_id = checked_trip_id
    and user_id = (select auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Zugriffsregeln (Row Level Security)
-- ---------------------------------------------------------------------------

alter table public.trips enable row level security;
alter table public.trip_shares enable row level security;

create policy "Eigene und freigegebene Reisen lesen"
  on public.trips for select to authenticated
  using (
    owner_id = (select auth.uid())
    or private.shared_permission(id) is not null
  );

create policy "Reisen nur für sich selbst anlegen"
  on public.trips for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Eigene und zum Bearbeiten freigegebene Reisen ändern"
  on public.trips for update to authenticated
  using (
    owner_id = (select auth.uid())
    or private.shared_permission(id) = 'bearbeiten'
  )
  with check (
    owner_id = (select auth.uid())
    or private.shared_permission(id) = 'bearbeiten'
  );

create policy "Nur eigene Reisen löschen"
  on public.trips for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy "Freigaben sehen Besitzer und betroffene Person"
  on public.trip_shares for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_trip_owner(trip_id)
  );

create policy "Nur Besitzer geben frei"
  on public.trip_shares for insert to authenticated
  with check (
    private.is_trip_owner(trip_id)
    and user_id <> (select auth.uid())
  );

create policy "Nur Besitzer ändern Freigaben"
  on public.trip_shares for update to authenticated
  using (private.is_trip_owner(trip_id))
  with check (private.is_trip_owner(trip_id));

create policy "Nur Besitzer nehmen Freigaben zurück"
  on public.trip_shares for delete to authenticated
  using (private.is_trip_owner(trip_id));

-- ---------------------------------------------------------------------------
-- Rechte für die Data API: nur angemeldete Nutzer, nichts für anon
--
-- owner_id fehlt absichtlich bei insert und update: Der Besitzer ist immer, wer
-- die Reise anlegt, und lässt sich über die App danach von niemandem ändern.
-- Deshalb hier nie ein "grant update" für die ganze Tabelle vergeben.
-- ---------------------------------------------------------------------------

revoke all on public.trips, public.trip_shares from public, anon, authenticated;

grant select, delete on public.trips to authenticated;
grant insert (title, destination, start_date, end_date, description) on public.trips to authenticated;
grant update (title, destination, start_date, end_date, description) on public.trips to authenticated;

grant select, delete on public.trip_shares to authenticated;
grant insert (trip_id, user_id, permission) on public.trip_shares to authenticated;
grant update (permission) on public.trip_shares to authenticated;

revoke all on function private.is_trip_owner(uuid), private.shared_permission(uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_trip_owner(uuid), private.shared_permission(uuid) to authenticated;

commit;
