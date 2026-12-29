import { useTrips } from '../trips'

const timeFormat = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

/** Hinweis, wenn die Reisen nicht aktuell sind und deshalb nicht bearbeitet werden können. */
export function StatusNotice() {
  const { online, error, trips, savedAt, reload } = useTrips()
  if (online && !error) return null

  const saved = trips && savedAt ? `Du siehst den Stand vom ${timeFormat.format(savedAt)} Uhr.` : null
  return (
    <div className="notice" role="status">
      {online ? (
        <>
          <p>
            {error} {saved}
          </p>
          <button type="button" className="button" onClick={() => void reload()}>
            Erneut laden
          </button>
        </>
      ) : (
        <p>Du bist offline. {saved} Bearbeiten geht erst wieder mit Internet.</p>
      )}
    </div>
  )
}
