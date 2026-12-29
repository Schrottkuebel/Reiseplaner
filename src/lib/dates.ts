// Reisetage sind reine Kalendertage. Wir rechnen durchgehend in UTC, damit sich
// das Datum nicht verschiebt, wenn das Gerät in einer anderen Zeitzone ist.
const formatter = new Intl.DateTimeFormat('de-DE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const toDate = (day: string) => new Date(`${day}T00:00:00Z`)

export function formatDateRange(start: string, end: string): string {
  if (start === end) return formatter.format(toDate(start))
  const from = toDate(start)
  const to = toDate(end)
  const endText = formatter.format(to)
  if (from.getUTCFullYear() !== to.getUTCFullYear()) {
    return `${formatter.format(from)} – ${endText}`
  }
  if (from.getUTCMonth() !== to.getUTCMonth()) {
    const month = from.toLocaleDateString('de-DE', { month: 'long', timeZone: 'UTC' })
    return `${from.getUTCDate()}. ${month} – ${endText}`
  }
  return `${from.getUTCDate()}. – ${endText}`
}

/** Anzahl der Reisetage, An- und Abreisetag mitgezählt. */
export function countDays(start: string, end: string): number {
  return (toDate(end).getTime() - toDate(start).getTime()) / 86_400_000 + 1
}

export function formatDays(start: string, end: string): string {
  const days = countDays(start, end)
  return days === 1 ? '1 Tag' : `${days} Tage`
}
