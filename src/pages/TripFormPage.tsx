import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { BackLink } from '../components/BackLink'
import { TripLoader } from '../components/TripLoader'
import { UserError } from '../lib/errors'
import { cleanDraft, validateDraft, type DraftErrors, type Trip, type TripDraft } from '../lib/trip'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useTrips } from '../trips'

const EMPTY: TripDraft = { title: '', destination: '', startDate: '', endDate: '', description: '' }

export function NewTripPage() {
  return <TripForm />
}

export function EditTripPage() {
  return <TripLoader>{(trip) => <TripForm key={trip.id} trip={trip} />}</TripLoader>
}

function TripForm({ trip }: { trip?: Trip }) {
  const heading = trip ? 'Reise bearbeiten' : 'Neue Reise'
  useDocumentTitle(heading)
  const { editable, saveTrip } = useTrips()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<TripDraft>(trip ?? EMPTY)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || !editable) return
    const cleaned = cleanDraft(draft)
    const found = validateDraft(cleaned)
    setErrors(found)
    setSaveError(null)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }
    setBusy(true)
    try {
      const saved = await saveTrip(cleaned, trip?.id)
      await navigate(`/reise/${saved.id}`, { replace: true })
    } catch (e) {
      setSaveError(
        e instanceof UserError ? e.message : 'Das Speichern hat nicht geklappt. Bitte versuche es noch einmal.',
      )
      setBusy(false)
    }
  }

  /** Gemeinsame Angaben für jedes Eingabefeld */
  const field = (name: keyof TripDraft) => ({
    id: name,
    value: draft[name],
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [name]: e.target.value })),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const hint = (name: keyof TripDraft) =>
    errors[name] && (
      <p className="error" id={`${name}-error`}>
        {errors[name]}
      </p>
    )

  return (
    <div className="narrow">
      {trip ? <BackLink to={`/reise/${trip.id}`}>Zurück zur Reise</BackLink> : <BackLink />}
      <header className="page-header">
        <h1>{heading}</h1>
      </header>
      <form className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="title">Titel</label>
          <input type="text" autoComplete="off" {...field('title')} />
          {hint('title')}
        </div>
        <div className="field">
          <label htmlFor="destination">Ziel</label>
          <input type="text" autoComplete="off" {...field('destination')} />
          {hint('destination')}
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="startDate">Anreise</label>
            <input type="date" max="9999-12-31" {...field('startDate')} />
            {hint('startDate')}
          </div>
          <div className="field">
            <label htmlFor="endDate">Abreise</label>
            <input type="date" min={draft.startDate || undefined} max="9999-12-31" {...field('endDate')} />
            {hint('endDate')}
          </div>
        </div>
        <div className="field">
          <label htmlFor="description">Beschreibung (freiwillig)</label>
          <textarea rows={5} {...field('description')} />
          {hint('description')}
        </div>
        {saveError && (
          <p className="error" role="alert">
            {saveError}
          </p>
        )}
        <button type="submit" className="button primary" disabled={busy || !editable}>
          {busy ? 'Wird gespeichert …' : 'Speichern'}
        </button>
      </form>
    </div>
  )
}
