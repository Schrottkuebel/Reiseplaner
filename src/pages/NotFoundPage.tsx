import { BackLink } from '../components/BackLink'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Seite nicht gefunden')

  return (
    <>
      <header className="page-header">
        <h1>Seite nicht gefunden</h1>
        <p>Diese Adresse gibt es im Reiseplaner nicht.</p>
      </header>
      <BackLink />
    </>
  )
}
