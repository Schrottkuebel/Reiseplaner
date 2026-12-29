import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import type { Trip } from '../lib/trip'
import { NotFoundPage } from '../pages/NotFoundPage'
import { useTrips } from '../trips'
import { BackLink } from './BackLink'

/** Sucht die Reise aus der Adresse und zeigt sie, sobald sie geladen ist. */
export function TripLoader({ children }: { children: (trip: Trip) => ReactNode }) {
  const { tripId } = useParams()
  const { trips, loading, fresh } = useTrips()
  const trip = trips?.find((t) => t.id === tripId)
  if (trip) return children(trip)
  if (fresh) return <NotFoundPage />
  return (
    <>
      <BackLink />
      <p role="status">{loading ? 'Reise wird geladen …' : 'Diese Reise ist auf dem Gerät nicht gespeichert.'}</p>
    </>
  )
}
