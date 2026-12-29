import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, test } from 'vitest'
import { routes } from './routes'

function openApp(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

test('Startseite zeigt beide Beispielreisen', () => {
  openApp('/')
  expect(screen.getByRole('heading', { level: 1, name: 'Meine Reisen' })).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
  expect(screen.getByRole('heading', { name: 'Wandern in Südtirol' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Inselzeit in Dänemark' })).toBeInTheDocument()
})

test('Antippen öffnet die Reise, der Zurück-Link führt zur Startseite', async () => {
  openApp('/')
  fireEvent.click(screen.getByRole('link', { name: /Südtirol/ }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Wandern in Südtirol' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: /Meine Reisen/ }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Meine Reisen' })).toBeInTheDocument()
})

test.each(['/reise/gibt-es-nicht', '/quatsch'])('Unbekannte Adresse %s zeigt einen Hinweis', (path) => {
  openApp(path)
  expect(screen.getByRole('heading', { name: 'Seite nicht gefunden' })).toBeInTheDocument()
})
