import type { Trip } from './trip'

const CACHE_KEY = 'reiseplaner.reisen'

/** Was das Gerät für den Offline-Betrieb behält: wer angemeldet ist und die zuletzt geladenen Reisen. */
export type Cache = {
  userId: string
  trips: Trip[] | null
  /** Zeitpunkt des letzten Ladens in Millisekunden */
  savedAt: number | null
}

export function readCache(): Cache | null {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as Cache | null
  } catch {
    return null
  }
}

function writeCache(cache: Cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Speicher voll oder gesperrt: Die App funktioniert dann nur online.
  }
}

/** Merkt sich die angemeldete Person. Reisen einer anderen Person werden dabei verworfen. */
export function cacheUser(userId: string) {
  if (readCache()?.userId !== userId) writeCache({ userId, trips: null, savedAt: null })
}

/** Speichert nur, solange dieselbe Person angemeldet ist. Eine verspätete Antwort nach dem Abmelden bleibt so ohne Folgen. */
export function cacheTrips(userId: string, trips: Trip[], savedAt: number) {
  if (readCache()?.userId === userId) writeCache({ userId, trips, savedAt })
}

export function clearCache() {
  localStorage.removeItem(CACHE_KEY)
}
