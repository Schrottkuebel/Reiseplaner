import { useState, type FormEvent } from 'react'
import { signIn } from '../auth'
import { UserError } from '../lib/errors'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function LoginPage() {
  useDocumentTitle('Anmelden')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    if (!email.trim() || !password) {
      setError('Bitte gib E-Mail-Adresse und Passwort ein.')
      return
    }
    setError(null)
    setBusy(true)
    try {
      await signIn(email.trim(), password)
    } catch (e) {
      setError(e instanceof UserError ? e.message : 'Die Anmeldung hat nicht geklappt. Bitte versuche es noch einmal.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="narrow">
      <header className="page-header">
        <h1>Reiseplaner</h1>
        <p>Melde dich an, um deine Reisen zu sehen.</p>
      </header>
      <form className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="email">E-Mail-Adresse</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Passwort</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button primary" disabled={busy}>
          {busy ? 'Wird angemeldet …' : 'Anmelden'}
        </button>
      </form>
    </div>
  )
}
