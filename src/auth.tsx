import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { signInMessage, UserError } from './lib/errors'
import { SESSION_KEY, supabase } from './lib/supabase'
import { cacheUser, clearCache, readCache } from './lib/tripCache'

/** Kennung der angemeldeten Person, null = abgemeldet, undefined = wird noch geprüft */
type UserId = string | null | undefined

const AuthContext = createContext<{ userId: UserId; signOut: () => void } | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth braucht einen AuthProvider')
  return auth
}

// Eine neue Anmeldung wartet, bis das vorherige Abmelden ganz abgeschlossen ist.
let pendingSignOut: Promise<unknown> = Promise.resolve()

export async function signIn(email: string, password: string) {
  if (!navigator.onLine) throw new UserError('Du bist offline. Zum Anmelden brauchst du Internet.')
  await pendingSignOut
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new UserError(signInMessage(error))
}

function storedAccessToken(): string | null {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as { access_token?: string } | null
    return session?.access_token ?? null
  } catch {
    return null
  }
}

/** Löscht zuerst alles vom Gerät, damit das Abmelden auch ohne Internet sofort wirkt. */
function forgetDevice() {
  const token = storedAccessToken()
  clearCache()
  localStorage.removeItem(SESSION_KEY)
  pendingSignOut = supabase.auth.signOut({ scope: 'local' }).catch(() => {})
  // Meldet das Gerät zusätzlich beim Server ab. Klappt das nicht, ist es trotzdem abgemeldet.
  if (token) void supabase.auth.admin.signOut(token, 'local').catch(() => {})
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Wer sich auf diesem Gerät angemeldet hat, sieht die gespeicherten Reisen sofort,
  // auch offline. Die Anmeldung wird danach im Hintergrund geprüft.
  const [userId, setUserId] = useState<UserId>(() => readCache()?.userId)

  useEffect(() => {
    let active = true
    const signedIn = (id: string) => {
      cacheUser(id)
      setUserId(id)
    }
    const signedOut = () => {
      clearCache()
      setUserId(null)
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') signedOut()
      // INITIAL_SESSION ist auch dann leer, wenn nur das Internet fehlt. Das klärt getSession unten.
      else if (event !== 'INITIAL_SESSION' && session) signedIn(session.user.id)
    })

    void supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!active) return
      if (session) signedIn(session.user.id)
      else if (error && isAuthRetryableFetchError(error)) setUserId((current) => current ?? null)
      else signedOut()
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const signOut = () => {
    forgetDevice()
    setUserId(null)
  }

  return <AuthContext value={{ userId, signOut }}>{children}</AuthContext>
}
