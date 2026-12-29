import { Link, useParams } from 'react-router'
import { TripCover } from '../components/TripCover'
import { exampleTrips, type Trip } from '../data/trips'
import { countDays, formatDateRange } from '../lib/dates'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { NotFoundPage } from './NotFoundPage'

export function TripPage() {
  const { tripId } = useParams()
  const trip = exampleTrips.find((t) => t.id === tripId)
  return trip ? <TripDetails trip={trip} /> : <NotFoundPage />
}

function TripDetails({ trip }: { trip: Trip }) {
  useDocumentTitle(trip.title)

  return (
    <article className="trip">
      <Link className="back" to="/">
        <span aria-hidden="true">‹</span> Meine Reisen
      </Link>
      <TripCover cover={trip.cover} />
      <h1>{trip.title}</h1>
      <p className="lead">{trip.description}</p>
      <dl>
        <div>
          <dt>Ziel</dt>
          <dd>{trip.region}</dd>
        </div>
        <div>
          <dt>Zeitraum</dt>
          <dd>{formatDateRange(trip.startDate, trip.endDate)}</dd>
        </div>
        <div>
          <dt>Dauer</dt>
          <dd>{countDays(trip.startDate, trip.endDate)} Tage</dd>
        </div>
      </dl>
    </article>
  )
}
