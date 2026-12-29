import { Link } from 'react-router'
import { useAuth } from '../auth'
import { TripCover } from '../components/TripCover'
import { formatDateRange, formatDays } from '../lib/dates'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useTrips } from '../trips'

export function HomePage() {
  useDocumentTitle('Meine Reisen')
  const { signOut } = useAuth()
  const { trips, loading, editable } = useTrips()

  return (
    <>
      <header className="page-header">
        <h1>Meine Reisen</h1>
        <div className="actions">
          {editable && (
            <Link className="button primary" to="/neue-reise">
              Neue Reise
            </Link>
          )}
          <button type="button" className="button" onClick={signOut}>
            Abmelden
          </button>
        </div>
      </header>
      {!trips && loading && <p role="status">Reisen werden geladen …</p>}
      {trips?.length === 0 && <p>Hier ist noch nichts geplant. Lege deine erste Reise an.</p>}
      {trips && trips.length > 0 && (
        <ul className="trip-list">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link className="trip-card" to={`/reise/${trip.id}`}>
                <TripCover tripId={trip.id} />
                <div className="trip-card-text">
                  <h2>{trip.title}</h2>
                  <p>{trip.destination}</p>
                  <p className="trip-dates">
                    {formatDateRange(trip.startDate, trip.endDate)}
                    <span>{formatDays(trip.startDate, trip.endDate)}</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
