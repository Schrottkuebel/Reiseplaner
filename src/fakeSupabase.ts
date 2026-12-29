// Nachbildung von Supabase für die Tests. Sie ersetzt fetch, es geht also nie eine
// Anfrage ins Internet. Alle Personen, Passwörter und Reisen sind erfunden.
import { vi } from 'vitest'
import { SESSION_KEY, SUPABASE_URL } from './lib/supabase'

export const USER = { id: '00000000-0000-4000-8000-000000000001', email: 'test@example.com', password: 'nur-ein-test' }

type Row = {
  id: string
  title: string
  destination: string
  start_date: string
  end_date: string
  description: string
}

export const TRIP_ID = '20000000-0000-4000-8000-000000000001'
const exampleRow: Row = {
  id: TRIP_ID,
  title: 'Wandern im Testgebirge',
  destination: 'Fantasia',
  start_date: '2027-06-12',
  end_date: '2027-06-19',
  description: 'Von Hütte zu Hütte.',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const toTrip = (row: Row) => ({
  id: row.id,
  title: row.title,
  destination: row.destination,
  startDate: row.start_date,
  endDate: row.end_date,
  description: row.description,
})

function session(expiresIn = 3600) {
  const encode = (value: object) => btoa(JSON.stringify(value)).replaceAll('=', '')
  const expiresAt = Math.floor(Date.now() / 1000) + expiresIn
  return {
    access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: USER.id, exp: expiresAt })}.c2ln`,
    token_type: 'bearer',
    expires_in: expiresIn,
    expires_at: expiresAt,
    refresh_token: 'erfunden',
    user: { id: USER.id, email: USER.email, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '' },
  }
}

export function startFakeSupabase() {
  const server = {
    rows: [{ ...exampleRow }] as Row[],
    requests: [] as string[],
    /** Antwortet statt der normalen Nachbildung, solange gesetzt */
    override: null as ((request: string) => Response | Promise<Response> | null) | null,
    online: true,
    setOnline(online: boolean) {
      server.online = online
      window.dispatchEvent(new Event(online ? 'online' : 'offline'))
    },
    /** Das Gerät hat sich früher schon angemeldet. */
    rememberLogin(expiresIn?: number) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session(expiresIn)))
    },
  }

  vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => server.online)

  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit = {}) => {
    const url = new URL(input)
    if (url.origin !== SUPABASE_URL) throw new Error(`Unerwartete Anfrage an ${url.origin}`)
    const request = `${init.method ?? 'GET'} ${url.pathname}`
    server.requests.push(request)
    if (!server.online) throw new TypeError('Failed to fetch')
    const special = server.override?.(request)
    if (special) return special

    const body = init.body ? (JSON.parse(init.body as string) as Record<string, string>) : {}
    if (request === 'POST /auth/v1/token') {
      const allowed =
        url.searchParams.get('grant_type') === 'refresh_token' ||
        (body.email === USER.email && body.password === USER.password)
      return allowed
        ? json(session())
        : json({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400)
    }
    if (request === 'POST /auth/v1/logout') return new Response(null, { status: 204 })

    // Wie in der Datenbank: Ohne Anmeldung gibt es keinen Zugriff.
    const headers = new Headers(init.headers)
    if (!headers.get('authorization')?.includes('.')) return json({ code: '42501', message: 'permission denied' }, 401)

    const id = url.searchParams.get('id')?.replace('eq.', '')
    const single = (row: Row | undefined) =>
      row ? json(toTrip(row)) : json({ code: 'PGRST116', message: '0 rows' }, 406)
    const found = server.rows.find((row) => row.id === id)
    switch (request) {
      case 'GET /rest/v1/trips':
        return json(server.rows.map(toTrip))
      case 'POST /rest/v1/trips': {
        const row = { id: crypto.randomUUID(), ...body } as Row
        server.rows.push(row)
        return single(row)
      }
      case 'PATCH /rest/v1/trips':
        if (found) Object.assign(found, body)
        return single(found)
      case 'DELETE /rest/v1/trips':
        server.rows = server.rows.filter((row) => row !== found)
        return single(found)
    }
    throw new Error(`Nicht nachgebildet: ${request}`)
  })

  return server
}
