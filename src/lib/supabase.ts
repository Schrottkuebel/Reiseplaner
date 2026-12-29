import { createClient } from '@supabase/supabase-js'

// Beide Werte sind öffentlich und dürfen im Code stehen. Den Schutz der Daten
// übernehmen die Zugriffsregeln in der Datenbank (supabase/migrations).
// Hier niemals einen Secret- oder service_role-Key eintragen.
export const SUPABASE_URL = 'https://tonylaoegxukcpvxmzji.supabase.co'
const PUBLISHABLE_KEY = 'sb_publishable_PXmti1wAwXbRvjH_LFyGpA_YxwWzJ_W'

/** Unter diesem Namen merkt sich das Gerät die Anmeldung. */
export const SESSION_KEY = 'reiseplaner.anmeldung'

export const supabase = createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
  auth: { storageKey: SESSION_KEY, detectSessionInUrl: false },
  global: {
    // no-store: Der Browser soll keine eigene Kopie der Reisen behalten.
    // Zeitlimit: Bei sehr schlechtem Empfang lieber eine Meldung als endloses Warten.
    fetch: (input, init) =>
      fetch(input, { ...init, cache: 'no-store', signal: init?.signal ?? AbortSignal.timeout(15_000) }),
  },
})
