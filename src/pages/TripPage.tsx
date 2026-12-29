import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BackLink } from '../components/BackLink'
import { TripCover } from '../components/TripCover'
import { TripLoader } from '../components/TripLoader'
import { formatDateRange, formatDays } from '../lib/dates'
import { UserError } from '../lib/errors'
import type { Trip } from '../lib/trip'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useTrips } from '../trips'

export function TripPage() {
  return <TripLoader>{(trip) => <TripDetails trip={trip} />}</TripLoader>
}

function TripDetails({ trip }: { trip: Trip }) {
  useDocumentTitle(trip.title)
  const { editable } = useTrips()
  const [asking, setAsking] = useState(false)

  return (
    <article className="trip">
      <BackLink />
      <TripCover tripId={trip.id} />
      <h1>{trip.title}</h1>
      {trip.description && <p className="lead">{trip.description}</p>}
      <dl>
        <div>
          <dt>Ziel</dt>
          <dd>{trip.destination}</dd>
        </div>
        <div>
          <dt>Zeitraum</dt>
          <dd>{formatDateRange(trip.startDate, trip.endDate)}</dd>
        </div>
        <div>
          <dt>Dauer</dt>
          <dd>{formatDays(trip.startDate, trip.endDate)}</dd>
        </div>
      </dl>
      {editable && !asking && (
        <div className="actions">
          <Link className="button" to={`/reise/${trip.id}/bearbeiten`}>
            Bearbeiten
          </Link>
          <button type="button" className="button danger" onClick={() => setAsking(true)}>
            Löschen
          </button>
        </div>
      )}
      {asking && <DeleteQuestion trip={trip} onCancel={() => setAsking(false)} />}
    </article>
  )
}

function DeleteQuestion({ trip, onCancel }: { trip: Trip; onCancel: () => void }) {
  const { editable, deleteTrip } = useTrips()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    setBusy(true)
    setError(null)
    try {
      await deleteTrip(trip.id)
      await navigate('/', { replace: true })
    } catch (e) {
      setError(e instanceof UserError ? e.message : 'Das Löschen hat nicht geklappt. Bitte versuche es noch einmal.')
      setBusy(false)
    }
  }

  return (
    <div className="notice" role="alertdialog" aria-labelledby="delete-question" aria-describedby="delete-hint">
      <p id="delete-question">
        <strong>„{trip.title}“ wirklich löschen?</strong>
      </p>
      <p id="delete-hint">Das lässt sich nicht rückgängig machen.</p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="button" className="button" onClick={onCancel} disabled={busy} autoFocus>
          Abbrechen
        </button>
        <button type="button" className="button danger" onClick={() => void confirm()} disabled={busy || !editable}>
          {busy ? 'Wird gelöscht …' : 'Endgültig löschen'}
        </button>
      </div>
    </div>
  )
}
