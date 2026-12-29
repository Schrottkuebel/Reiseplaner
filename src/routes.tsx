import { Outlet, ScrollRestoration, type RouteObject } from 'react-router'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { TripPage } from './pages/TripPage'

function Layout() {
  return (
    <>
      <main className="page">
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/reise/:tripId', element: <TripPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
