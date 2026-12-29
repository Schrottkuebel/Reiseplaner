import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { startFakeSupabase, TRIP_ID, USER } from './fakeSupabase'

let server: ReturnType<typeof startFakeSupabase>

beforeEach(() => {
  localStorage.clear()
  // Jeder Neustart der App im Test wäre sonst ein weiteres offenes Fenster.
  vi.stubGlobal('BroadcastChannel', undefined)
  server = startFakeSupabase()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Startet die App ganz neu, wie nach dem Schließen auf dem iPhone. */
async function openApp(path = '/') {
  cleanup()
  vi.resetModules()
  const { routes } = await import('./routes')
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

async function openSignedIn(path = '/') {
  server.rememberLogin()
  await openApp(path)
}

const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const click = (name: string | RegExp, role = 'button') => fireEvent.click(screen.getByRole(role, { name }))
const heading = (name: string | RegExp) => screen.findByRole('heading', { name })

async function login(password = USER.password) {
  await screen.findByLabelText('Passwort')
  type('E-Mail-Adresse', USER.email)
  type('Passwort', password)
  click('Anmelden')
}

test.each(['/', '/neue-reise', `/reise/${TRIP_ID}`, '/quatsch'])(
  'Ohne Anmeldung zeigt %s nur die Anmeldeseite',
  async (path) => {
    await openApp(path)
    expect(await screen.findByRole('button', { name: 'Anmelden' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(server.requests).toEqual([])
  },
)

test('Anmelden zeigt die Reisen, auch nach einem Neustart', async () => {
  await openApp()
  await login()
  expect(await heading('Wandern im Testgebirge')).toBeInTheDocument()
  await openApp()
  expect(await heading('Wandern im Testgebirge')).toBeInTheDocument()
  expect(screen.queryByLabelText('Passwort')).not.toBeInTheDocument()
})

test('Falsches Passwort und leere Felder ergeben verständliche Meldungen', async () => {
  await openApp()
  await screen.findByLabelText('Passwort')
  click('Anmelden')
  expect(screen.getByRole('alert')).toHaveTextContent('Bitte gib E-Mail-Adresse und Passwort ein.')
  await login('falsch')
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('E-Mail-Adresse oder Passwort ist falsch.'))
})

test('Offline erklärt die Anmeldeseite, dass Internet fehlt', async () => {
  server.setOnline(false)
  await openApp()
  await login()
  expect(await screen.findByRole('alert')).toHaveTextContent('Du bist offline')
})

test('Reise anlegen', async () => {
  await openSignedIn()
  fireEvent.click(await screen.findByRole('link', { name: 'Neue Reise' }))
  await heading('Neue Reise')
  type('Titel', '  Inseltage  ')
  type('Ziel', 'Nirgendwo-Insel')
  type('Anreise', '2027-05-01')
  type('Abreise', '2027-05-01')
  type(/Beschreibung/, 'Viel Strand.')
  click('Speichern')
  expect(await screen.findByRole('heading', { level: 1, name: 'Inseltage' })).toBeInTheDocument()
  expect(screen.getByText('1 Tag')).toBeInTheDocument()
  expect(server.rows[1]).toMatchObject({ title: 'Inseltage', start_date: '2027-05-01', description: 'Viel Strand.' })

  click(/Meine Reisen/, 'link')
  await heading('Meine Reisen')
  const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
  expect(titles).toEqual(['Inseltage', 'Wandern im Testgebirge'])
})

test('Unvollständige Angaben werden nicht gespeichert', async () => {
  await openSignedIn('/neue-reise')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Speichern' })).toBeEnabled())
  type('Ziel', 'Fantasia')
  type('Anreise', '2027-05-02')
  type('Abreise', '2027-05-01')
  click('Speichern')
  expect(await screen.findByText('Bitte gib der Reise einen Titel.')).toBeInTheDocument()
  expect(screen.getByText('Die Abreise darf nicht vor der Anreise liegen.')).toBeInTheDocument()
  expect(server.requests).not.toContain('POST /rest/v1/trips')
})

test('Reise ändern', async () => {
  await openSignedIn(`/reise/${TRIP_ID}`)
  fireEvent.click(await screen.findByRole('link', { name: 'Bearbeiten' }))
  await heading('Reise bearbeiten')
  expect(screen.getByLabelText('Titel')).toHaveValue('Wandern im Testgebirge')
  type('Titel', 'Klettern im Testgebirge')
  click('Speichern')
  expect(await heading('Klettern im Testgebirge')).toBeInTheDocument()
  expect(server.rows[0]?.title).toBe('Klettern im Testgebirge')
})

test('Löschen passiert erst nach der Rückfrage', async () => {
  await openSignedIn(`/reise/${TRIP_ID}`)
  fireEvent.click(await screen.findByRole('button', { name: 'Löschen' }))
  expect(screen.getByRole('alertdialog')).toHaveTextContent('wirklich löschen?')
  click('Abbrechen')
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(server.rows).toHaveLength(1)

  click('Löschen')
  click('Endgültig löschen')
  expect(await screen.findByText(/noch nichts geplant/)).toBeInTheDocument()
  expect(server.rows).toHaveLength(0)
})

test('Fehler beim Speichern lässt die Eingaben stehen', async () => {
  await openSignedIn(`/reise/${TRIP_ID}/bearbeiten`)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Speichern' })).toBeEnabled())
  type('Titel', 'Neuer Titel')
  server.override = (request) => (request.startsWith('PATCH') ? new Response('{}', { status: 500 }) : null)
  click('Speichern')
  expect(await screen.findByRole('alert')).toHaveTextContent('Beim Server gibt es gerade ein Problem')
  expect(screen.getByLabelText('Titel')).toHaveValue('Neuer Titel')

  server.override = null
  server.rows = []
  click('Speichern')
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Diese Reise gibt es nicht mehr'))
})

test('Fehler beim Laden zeigt den gespeicherten Stand ohne Bearbeiten', async () => {
  await openSignedIn()
  await heading('Wandern im Testgebirge')
  server.override = (request) => (request.startsWith('GET') ? new Response('{}', { status: 500 }) : null)
  await openApp()
  expect(await screen.findByText(/Beim Server gibt es gerade ein Problem/)).toBeInTheDocument()
  expect(await heading('Wandern im Testgebirge')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Neue Reise' })).not.toBeInTheDocument()

  server.override = null
  click('Erneut laden')
  expect(await screen.findByRole('link', { name: 'Neue Reise' })).toBeInTheDocument()
})

test('Offline sind gespeicherte Reisen lesbar, aber nicht bearbeitbar, auch mit abgelaufener Sitzung', async () => {
  await openSignedIn()
  await heading('Wandern im Testgebirge')

  server.setOnline(false)
  server.rememberLogin(-60)
  await openApp()
  expect(await screen.findByText(/Du bist offline/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Neue Reise' })).not.toBeInTheDocument()
  click(/Testgebirge/, 'link')
  expect(await screen.findByText('Von Hütte zu Hütte.')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Bearbeiten' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Löschen' })).not.toBeInTheDocument()

  act(() => server.setOnline(true))
  expect(await screen.findByRole('link', { name: 'Bearbeiten' })).toBeInTheDocument()
})

test('Geht das Internet beim Ausfüllen verloren, bleiben die Eingaben und Speichern ist gesperrt', async () => {
  await openSignedIn('/neue-reise')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Speichern' })).toBeEnabled())
  type('Titel', 'Halb fertig')
  act(() => server.setOnline(false))
  expect(await screen.findByText(/Du bist offline/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Speichern' })).toBeDisabled()
  expect(screen.getByLabelText('Titel')).toHaveValue('Halb fertig')
})

test.each([
  ['online', true, 3600],
  ['offline', false, 3600],
  ['offline mit abgelaufener Sitzung', false, -60],
])('Abmelden löscht alles vom Gerät: %s', async (_, online, expiresIn) => {
  await openSignedIn()
  await heading('Wandern im Testgebirge')
  server.setOnline(online)
  server.rememberLogin(expiresIn)
  await openApp()
  await heading('Wandern im Testgebirge')
  click('Abmelden')
  expect(localStorage).toHaveLength(0)
  expect(await screen.findByRole('button', { name: 'Anmelden' })).toBeInTheDocument()
  if (online) await waitFor(() => expect(server.requests).toContain('POST /auth/v1/logout'))

  await openApp()
  expect(await screen.findByRole('button', { name: 'Anmelden' })).toBeInTheDocument()
  expect(localStorage).toHaveLength(0)
})

test('Eine verspätete Antwort nach dem Abmelden speichert nichts auf dem Gerät', async () => {
  let answer = (_: Response) => {}
  server.override = (request) =>
    request.startsWith('GET') ? new Promise<Response>((resolve) => (answer = resolve)) : null
  await openSignedIn()
  await waitFor(() => expect(server.requests).toContain('GET /rest/v1/trips'))
  click('Abmelden')
  await act(async () => {
    answer(new Response('[]', { headers: { 'content-type': 'application/json' } }))
    await new Promise((resolve) => setTimeout(resolve, 20))
  })
  expect(localStorage).toHaveLength(0)
})

test('Wird das Konto auf dem Server gesperrt, verschwinden die Reisen vom Gerät', async () => {
  await openSignedIn()
  await heading('Wandern im Testgebirge')
  server.rememberLogin(-60)
  server.override = (request) =>
    request.includes('/token')
      ? new Response(JSON.stringify({ code: 'user_banned', error_code: 'user_banned', msg: 'banned' }), { status: 403 })
      : null
  await openApp()
  expect(await screen.findByRole('button', { name: 'Anmelden' })).toBeInTheDocument()
  expect(localStorage).toHaveLength(0)
})

test.each(['/reise/gibt-es-nicht', '/quatsch'])('Unbekannte Adresse %s zeigt einen Hinweis', async (path) => {
  await openSignedIn(path)
  expect(await heading('Seite nicht gefunden')).toBeInTheDocument()
})
