const NO_CONNECTION =
  'Der Reiseplaner ist gerade nicht erreichbar. Prüfe deine Internetverbindung und versuche es noch einmal.'
const SERVER_PROBLEM = 'Beim Server gibt es gerade ein Problem. Bitte versuche es in ein paar Minuten noch einmal.'
const TOO_MANY = 'Zu viele Versuche hintereinander. Bitte warte ein paar Minuten und versuche es dann noch einmal.'

/** Fehler, dessen Text direkt angezeigt werden darf. */
export class UserError extends Error {}

type Failure = { code?: string; status?: number }

/** Gemeinsame Fälle; status 0 oder kein status heißt: Es kam keine Antwort vom Server. */
function generalMessage({ status }: Failure): string | null {
  if (!status) return NO_CONNECTION
  if (status === 429) return TOO_MANY
  if (status >= 500) return SERVER_PROBLEM
  return null
}

export function signInMessage(error: Failure): string {
  switch (error.code) {
    case 'invalid_credentials':
    case 'validation_failed':
      return 'E-Mail-Adresse oder Passwort ist falsch.'
    case 'email_not_confirmed':
      return 'Dieses Konto ist noch nicht bestätigt. Bitte melde dich bei der Person, die es angelegt hat.'
    case 'user_banned':
      return 'Dieses Konto ist gesperrt.'
  }
  return generalMessage(error) ?? 'Die Anmeldung hat nicht geklappt. Bitte versuche es noch einmal.'
}

export function dataMessage(error: Failure): string {
  switch (error.code) {
    case 'PGRST116': // keine passende Zeile
      return 'Diese Reise gibt es nicht mehr, oder du darfst sie nicht ändern.'
    case '42501': // keine Berechtigung
    case 'PGRST301':
    case 'PGRST302':
    case 'PGRST303':
      return 'Das ist nicht erlaubt, oder deine Anmeldung ist abgelaufen. Melde dich ab und wieder an.'
    case 'PGRST205': // Tabelle fehlt
    case '42P01':
      return 'Die Datenbank ist noch nicht eingerichtet. Die SQL-Datei muss zuerst in Supabase ausgeführt werden.'
  }
  return generalMessage(error) ?? 'Das hat leider nicht geklappt. Bitte versuche es noch einmal.'
}
