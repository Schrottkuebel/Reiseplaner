import { Link } from 'react-router'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Seite nicht gefunden')

  return (
    <>
      <header className="page-header">
        <h1>Seite nicht gefunden</h1>
        <p>Diese Adresse gibt es im Reiseplaner nicht.</p>
      </header>
      <Link className="back" to="/">
        <span aria-hidden="true">‹</span> Meine Reisen
      </Link>
    </>
  )
}
