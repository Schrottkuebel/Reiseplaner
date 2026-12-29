import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { dataMessage, UserError } from './lib/errors'
import { supabase } from './lib/supabase'
import { cacheTrips, readCache } from './lib/tripCache'
import type { Trip, TripDraft } from './lib/trip'

const COLUMNS = 'id, title, destination, startDate:start_date, endDate:end_date, description'

type State = {
  /** null, solange auf diesem Gerät noch nie Reisen geladen wurden */
  trips: Trip[] | null
  savedAt: number | null
  /** true, wenn die Reisen seit dem Öffnen vom Server geladen wurden */
  fresh: boolean
  loading: boolean
  error: string | null
}

type TripsContextValue = State & {
  online: boolean
  /** Bearbeiten geht nur online und mit aktuellen Daten, damit nichts Neueres überschrieben wird. */
  editable: boolean
  reload: () => Promise<void>
  /** Legt eine Reise an oder ändert die mit der angegebenen Kennung. */
  saveTrip: (draft: TripDraft, id?: string) => Promise<Trip>
  deleteTrip: (id: string) => Promise<void>
}

const TripsContext = createContext<TripsContextValue | null>(null)

export function useTrips() {
  const trips = useContext(TripsContext)
  if (!trips) throw new Error('useTrips braucht einen TripsProvider')
  return trips
}

function subscribeOnline(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

const byStart = (a: Trip, b: Trip) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title, 'de')

export function TripsProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine)
  const [state, setState] = useState<State>(() => {
    const cache = readCache()
    const own = cache?.userId === userId ? cache : null
    return { trips: own?.trips ?? null, savedAt: own?.savedAt ?? null, fresh: false, loading: true, error: null }
  })
  const latestTrips = useRef(state.trips)
  // Zählt mit, damit eine langsame, ältere Antwort keine neueren Daten ersetzt.
  const version = useRef(0)

  const show = useCallback(
    (trips: Trip[]) => {
      version.current += 1
      const sorted = [...trips].sort(byStart)
      const savedAt = Date.now()
      latestTrips.current = sorted
      cacheTrips(userId, sorted, savedAt)
      setState({ trips: sorted, savedAt, fresh: true, loading: false, error: null })
    },
    [userId],
  )

  const reload = useCallback(async () => {
    const mine = ++version.current
    if (!navigator.onLine) {
      setState((s) => ({ ...s, fresh: false, loading: false, error: null }))
      return
    }
    setState((s) => ({ ...s, loading: true, error: null }))
    const { data, error, status } = await supabase.from('trips').select(COLUMNS)
    if (mine !== version.current) return
    if (error) setState((s) => ({ ...s, fresh: false, loading: false, error: dataMessage({ code: error.code, status }) }))
    else show(data)
  }, [show])

  // Beim Öffnen, bei jedem Wechsel zwischen online und offline und bei der Rückkehr in die App
  useEffect(() => {
    void reload()
    const onVisible = () => {
      if (document.visibilityState === 'visible') void reload()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [online, reload])

  const saveTrip = async (draft: TripDraft, id?: string) => {
    const row = {
      title: draft.title,
      destination: draft.destination,
      start_date: draft.startDate,
      end_date: draft.endDate,
      description: draft.description,
    }
    const table = supabase.from('trips')
    const query = id ? table.update(row).eq('id', id) : table.insert(row)
    const { data, error, status } = await query.select(COLUMNS).single()
    if (error) throw new UserError(dataMessage({ code: error.code, status }))
    show([...(latestTrips.current ?? []).filter((trip) => trip.id !== data.id), data])
    return data
  }

  const deleteTrip = async (id: string) => {
    const { error, status } = await supabase.from('trips').delete().eq('id', id).select('id').single()
    if (error) throw new UserError(dataMessage({ code: error.code, status }))
    show((latestTrips.current ?? []).filter((trip) => trip.id !== id))
  }

  return (
    <TripsContext value={{ ...state, online, editable: online && state.fresh, reload, saveTrip, deleteTrip }}>
      {children}
    </TripsContext>
  )
}
