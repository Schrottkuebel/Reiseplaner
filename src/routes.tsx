import { Outlet, ScrollRestoration, type RouteObject } from 'react-router'
import { AuthProvider, useAuth } from './auth'
import { StatusNotice } from './components/StatusNotice'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { EditTripPage, NewTripPage } from './pages/TripFormPage'
import { TripPage } from './pages/TripPage'
import { TripsProvider } from './trips'

function Layout() {
  return (
    <AuthProvider>
      <main className="page">
        <SignedInOnly />
      </main>
      <ScrollRestoration />
    </AuthProvider>
  )
}

/** Ohne Anmeldung erscheint auf jeder Adresse nur die Anmeldeseite. */
function SignedInOnly() {
  const { userId } = useAuth()
  if (userId === undefined) return <p role="status">Einen Moment …</p>
  if (userId === null) return <LoginPage />
  return (
    <TripsProvider key={userId} userId={userId}>
      <StatusNotice />
      <Outlet />
    </TripsProvider>
  )
}

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/neue-reise', element: <NewTripPage /> },
      { path: '/reise/:tripId', element: <TripPage /> },
      { path: '/reise/:tripId/bearbeiten', element: <EditTripPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
