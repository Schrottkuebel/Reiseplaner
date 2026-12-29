import { Link } from 'react-router'
import { TripCover } from '../components/TripCover'
import { exampleTrips } from '../data/trips'
import { countDays, formatDateRange } from '../lib/dates'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function HomePage() {
  useDocumentTitle('Meine Reisen')

  return (
    <>
      <header className="page-header">
        <h1>Meine Reisen</h1>
        <p>Zwei erfundene Beispiele zum Ausprobieren.</p>
      </header>
      <ul className="trip-list">
        {exampleTrips.map((trip) => (
          <li key={trip.id}>
            <Link className="trip-card" to={`/reise/${trip.id}`}>
              <TripCover cover={trip.cover} />
              <div className="trip-card-text">
                <h2>{trip.title}</h2>
                <p>{trip.region}</p>
                <p className="trip-dates">
                  {formatDateRange(trip.startDate, trip.endDate)}
                  <span>{countDays(trip.startDate, trip.endDate)} Tage</span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
