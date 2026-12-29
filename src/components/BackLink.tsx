import { Link } from 'react-router'

export function BackLink({ to = '/', children = 'Meine Reisen' }: { to?: string; children?: string }) {
  return (
    <Link className="back" to={to}>
      <span aria-hidden="true">‹</span> {children}
    </Link>
  )
}
