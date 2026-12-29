// @vitest-environment node
//
// Führt die echte SQL-Datei in einer lokalen Postgres-Datenbank (PGlite) aus und
// prüft die Zugriffsregeln mit erfundenen Nutzern. Kein Zugriff auf Supabase.
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'

const migrations = new URL('../migrations/', import.meta.url)

const BESITZERIN = '00000000-0000-4000-8000-000000000001'
const BEARBEITER = '00000000-0000-4000-8000-000000000002'
const LESERIN = '00000000-0000-4000-8000-000000000003'
const FREMDER = '00000000-0000-4000-8000-000000000004'
const REISE = '10000000-0000-4000-8000-000000000001'
const FREMDE_REISE = '10000000-0000-4000-8000-000000000002'

let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  // Das, was Supabase mitbringt. Die großzügigen Standardrechte sind Absicht: So
  // zeigt der Test, dass die SQL-Datei auch dann nur das Nötige erlaubt.
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `)
  for (const file of readdirSync(migrations).sort()) {
    await db.exec(readFileSync(new URL(file, migrations), 'utf8'))
  }
}, 60_000)

afterAll(() => db.close())

beforeEach(async () => {
  await db.exec(`
    reset role;
    truncate auth.users cascade;
    insert into auth.users values ('${BESITZERIN}'), ('${BEARBEITER}'), ('${LESERIN}'), ('${FREMDER}');
    insert into public.trips (id, owner_id, title, destination, start_date, end_date) values
      ('${REISE}', '${BESITZERIN}', 'Testreise', 'Fantasia', '2027-05-01', '2027-05-08'),
      ('${FREMDE_REISE}', '${FREMDER}', 'Andere Reise', 'Nirgendwo', '2027-06-01', '2027-06-02');
    insert into public.trip_shares (trip_id, user_id, permission) values
      ('${REISE}', '${BEARBEITER}', 'bearbeiten'),
      ('${REISE}', '${LESERIN}', 'lesen');
  `)
})

type Row = Record<string, unknown>

/** Führt einen Befehl als angemeldete Person aus, null bedeutet: nicht angemeldet. */
async function as(user: string | null, sql: string): Promise<Row[]> {
  await db.exec('reset role')
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [user ?? ''])
  await db.exec(`set role ${user ? 'authenticated' : 'anon'}`)
  try {
    return (await db.query<Row>(sql)).rows
  } finally {
    await db.exec('reset role')
  }
}

const NOT_ALLOWED = /permission denied/
const BLOCKED_BY_RULE = /row-level security/

const readTrip = `select title from public.trips where id = '${REISE}'`
const changeTrip = `update public.trips set title = 'Neu' where id = '${REISE}' returning title`
const deleteTrip = `delete from public.trips where id = '${REISE}' returning id`
const share = (user: string, trip = REISE) =>
  `insert into public.trip_shares (trip_id, user_id, permission) values ('${trip}', '${user}', 'bearbeiten') returning user_id`

test('Row Level Security ist auf jeder Tabelle eingeschaltet', async () => {
  const { rows } = await db.query<{ relname: string; relrowsecurity: boolean }>(
    `select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`,
  )
  expect(rows).toEqual([
    { relname: 'trip_shares', relrowsecurity: true },
    { relname: 'trips', relrowsecurity: true },
  ])
})

describe('Reisen', () => {
  test.each([
    ['Besitzerin', BESITZERIN, true, true, true],
    ['Bearbeiten', BEARBEITER, true, true, false],
    ['Nur lesen', LESERIN, true, false, false],
    ['Keine Freigabe', FREMDER, false, false, false],
  ])('%s: lesen, ändern, löschen', async (_, user, read, change, remove) => {
    expect(await as(user, readTrip)).toHaveLength(read ? 1 : 0)
    expect(await as(user, changeTrip)).toHaveLength(change ? 1 : 0)
    expect(await as(user, deleteTrip)).toHaveLength(remove ? 1 : 0)
    const { rows } = await db.query(`select 1 from public.trips where id = '${REISE}'`)
    expect(rows).toHaveLength(remove ? 0 : 1)
  })

  test('Jede Person sieht in der Liste nur eigene und freigegebene Reisen', async () => {
    expect(await as(FREMDER, 'select title from public.trips')).toEqual([{ title: 'Andere Reise' }])
    expect(await as(LESERIN, 'select title from public.trips')).toEqual([{ title: 'Testreise' }])
  })

  test('Neue Reisen gehören automatisch der Person, die sie anlegt', async () => {
    const rows = await as(
      LESERIN,
      `insert into public.trips (title, destination, start_date, end_date)
       values ('Meine', 'Fantasia', '2027-07-01', '2027-07-01') returning owner_id`,
    )
    expect(rows).toEqual([{ owner_id: LESERIN }])
  })

  test('Niemand legt Reisen für andere an', async () => {
    const sql = `insert into public.trips (owner_id, title, destination, start_date, end_date)
      values ('${BESITZERIN}', 'Untergeschoben', 'Fantasia', '2027-07-01', '2027-07-01')`
    await expect(as(FREMDER, sql)).rejects.toThrow(NOT_ALLOWED)
  })

  test.each([
    ['Besitzerin', BESITZERIN],
    ['Bearbeiten', BEARBEITER],
    ['Nur lesen', LESERIN],
    ['Keine Freigabe', FREMDER],
  ])('%s kann den Besitzer nicht ändern', async (_, user) => {
    const sql = `update public.trips set owner_id = '${user}' where id = '${REISE}'`
    await expect(as(user, sql)).rejects.toThrow(NOT_ALLOWED)
  })

  test.each([
    ['Ende vor Beginn', `end_date = '2027-04-30'`],
    ['leerer Titel', `title = '  '`],
    ['leeres Ziel', `destination = ''`],
  ])('Ungültige Angaben werden abgelehnt: %s', async (_, change) => {
    await expect(as(BESITZERIN, `update public.trips set ${change} where id = '${REISE}'`)).rejects.toThrow(
      /check constraint/,
    )
  })
})

describe('Freigaben', () => {
  const all = 'select user_id from public.trip_shares order by user_id'

  test('Besitzerin sieht alle, andere nur die eigene Freigabe', async () => {
    expect(await as(BESITZERIN, all)).toEqual([{ user_id: BEARBEITER }, { user_id: LESERIN }])
    expect(await as(BEARBEITER, all)).toEqual([{ user_id: BEARBEITER }])
    expect(await as(LESERIN, all)).toEqual([{ user_id: LESERIN }])
    expect(await as(FREMDER, all)).toEqual([])
  })

  test('Besitzerin gibt frei, ändert das Recht und nimmt es zurück', async () => {
    await as(BESITZERIN, share(FREMDER))
    expect(await as(FREMDER, changeTrip)).toHaveLength(1)
    await as(BESITZERIN, `update public.trip_shares set permission = 'lesen' where user_id = '${FREMDER}'`)
    expect(await as(FREMDER, changeTrip)).toHaveLength(0)
    expect(await as(FREMDER, readTrip)).toHaveLength(1)
    await as(BESITZERIN, `delete from public.trip_shares where user_id = '${FREMDER}'`)
    expect(await as(FREMDER, readTrip)).toHaveLength(0)
  })

  test.each([
    ['Bearbeiten', BEARBEITER],
    ['Nur lesen', LESERIN],
    ['Keine Freigabe', FREMDER],
  ])('%s kann nichts freigeben, ändern oder zurücknehmen', async (_, user) => {
    await expect(as(user, share(FREMDER))).rejects.toThrow(BLOCKED_BY_RULE)
    expect(await as(user, `update public.trip_shares set permission = 'bearbeiten' returning 1`)).toEqual([])
    expect(await as(user, 'delete from public.trip_shares returning 1')).toEqual([])
  })

  test('Freigaben lassen sich nicht auf andere Reisen oder Personen umhängen', async () => {
    await expect(as(BESITZERIN, `update public.trip_shares set trip_id = '${FREMDE_REISE}'`)).rejects.toThrow(NOT_ALLOWED)
    await expect(as(BESITZERIN, `update public.trip_shares set user_id = '${FREMDER}'`)).rejects.toThrow(NOT_ALLOWED)
    await expect(as(BESITZERIN, share(LESERIN, FREMDE_REISE))).rejects.toThrow(BLOCKED_BY_RULE)
  })

  test('Andere Rechte als lesen und bearbeiten gibt es nicht', async () => {
    await expect(as(BESITZERIN, `update public.trip_shares set permission = 'alles'`)).rejects.toThrow(/check constraint/)
  })
})

describe('Ohne Anmeldung', () => {
  test.each([
    readTrip,
    changeTrip,
    deleteTrip,
    `insert into public.trips (title, destination, start_date, end_date) values ('X', 'Y', '2027-01-01', '2027-01-01')`,
    'select * from public.trip_shares',
    share(FREMDER),
    'delete from public.trip_shares',
    `select private.is_trip_owner('${REISE}')`,
  ])('ist verboten: %s', async (sql) => {
    await expect(as(null, sql)).rejects.toThrow(NOT_ALLOWED)
  })
})

test('Auch Angemeldete dürfen Tabellen nicht leeren', async () => {
  await expect(as(BESITZERIN, 'truncate public.trips cascade')).rejects.toThrow(NOT_ALLOWED)
})
