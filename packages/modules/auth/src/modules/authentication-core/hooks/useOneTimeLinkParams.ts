import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * Handles an emailed one-time link (`/auth/verify-email?token=...`,
 * `/auth/reset-password?token=...`, or the deprecated signed form).
 *
 * The token is a credential. Left in the address bar it survives in browser
 * history, in the same-origin `Referer` of any later request, and in Sentry
 * navigation breadcrumbs. This hook therefore:
 *
 *  1. captures the query string ONCE into component state (lazy initialiser,
 *     so it survives React 19 StrictMode's double effect run and the re-render
 *     that follows the strip),
 *  2. strips the query from the address bar with a `replace` navigation (the
 *     path, including a legacy `:email` segment, is kept), and
 *  3. sets `<meta name="referrer" content="no-referrer">` while mounted,
 *     restoring the previous value on unmount.
 *
 * The captured values live only in memory: never persist or log them.
 */
export function useOneTimeLinkParams() {
  const location = useLocation()
  const navigate = useNavigate()

  const [captured] = useState(() => {
    const search = location.search
    return { search, params: new URLSearchParams(search) }
  })

  const stripped = useRef(false)
  useEffect(() => {
    if (stripped.current || !captured.search) return
    stripped.current = true
    navigate(location.pathname, { replace: true })
  }, [captured.search, location.pathname, navigate])

  useEffect(() => {
    const head = document.head
    const existing = head.querySelector<HTMLMetaElement>('meta[name="referrer"]')
    const previous = existing ? existing.getAttribute('content') : null
    const meta = existing ?? document.createElement('meta')
    if (!existing) {
      meta.setAttribute('name', 'referrer')
      head.appendChild(meta)
    }
    meta.setAttribute('content', 'no-referrer')

    return () => {
      if (!existing) {
        meta.remove()
      } else if (previous === null) {
        meta.removeAttribute('content')
      } else {
        meta.setAttribute('content', previous)
      }
    }
  }, [])

  return captured
}

export default useOneTimeLinkParams
