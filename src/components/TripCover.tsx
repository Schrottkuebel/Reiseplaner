/**
 * Gezeichnetes Titelbild. Farben kommen aus styles.css (hell und dunkel).
 * Das Motiv ergibt sich aus der Kennung und bleibt so für jede Reise gleich.
 */
export function TripCover({ tripId }: { tripId: string }) {
  const cover = tripId.charCodeAt(0) % 2 === 0 ? 'berge' : 'kueste'
  return (
    <svg
      className={`cover cover-${cover}`}
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <rect className="sky" width="400" height="200" />
      {cover === 'berge' ? (
        <>
          <circle className="sun" cx="296" cy="58" r="20" />
          <path className="far" d="M0 134 58 84l34 26 62-64 46 50 34-22 60 48 44-30 62 44v74H0Z" />
          <path className="mid" d="M0 162 70 116l52 34 70-50 66 48 54-26 88 42v36H0Z" />
          <path className="near" d="M0 180q92-34 190-10t210-8v38H0Z" />
        </>
      ) : (
        <>
          <circle className="sun" cx="118" cy="78" r="22" />
          <path className="far" d="M0 112h400v88H0Z" />
          <path className="mid" d="M206 112q44-26 96-24t98-10v34Z" />
          <path className="wave" d="M36 130h56M124 142h74M20 154h40M232 130h44" />
          <path className="near" d="M0 186q110-30 216-14t184-34v62H0Z" />
        </>
      )}
    </svg>
  )
}
