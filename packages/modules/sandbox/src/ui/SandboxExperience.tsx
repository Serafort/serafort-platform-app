import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '@serafort/platform-store'
import { registerSandboxI18n } from '../i18n/resources'
import { useSandboxStore } from '../store/sandboxStore'
import { SandboxBanner } from './SandboxBanner'
import { SandboxLaunchCard } from './SandboxLaunchCard'
import { SandboxTourWidget } from './SandboxTourWidget'

/**
 * How long "signed out" must hold before the launch card is offered. The app signs a returning visitor back
 * in from the refresh cookie after first paint; offering the card at once would flash it at them.
 */
const SETTLE_MS = 600

export interface SandboxExperienceProps {
  /** Where "Create a real account" goes; omitted, the button is not shown. */
  signUpUrl?: string
}

/**
 * Everything the sandbox adds to the app, as one component for the app to load lazily: the launch card for
 * an anonymous visitor, and the countdown banner and tour widget once a sandbox is running.
 */
export function SandboxExperience({ signUpUrl }: SandboxExperienceProps) {
  const { i18n } = useTranslation()
  // Idempotent, and needed before the first render of any string below.
  useState(() => registerSandboxI18n(i18n))

  const isAuthenticated = useAppStore((s) => s.isAuthenticated)
  const isLoading = useAppStore((s) => s.isLoading)
  const status = useSandboxStore((s) => s.status)
  const resume = useSandboxStore((s) => s.resume)
  const reset = useSandboxStore((s) => s.reset)

  const signedOut = !isAuthenticated && !isLoading
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (!signedOut) {
      setSettled(false)
      return
    }
    const timer = setTimeout(() => setSettled(true), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [signedOut])

  // Back after a reload: the cookie signed the app in again, so bring the countdown back.
  useEffect(() => {
    if (isAuthenticated && status === 'idle') void resume()
  }, [isAuthenticated, status, resume])

  // The tenant was purged or the visitor signed out: forget it and offer a fresh one.
  useEffect(() => {
    if (status === 'ready' && signedOut) reset()
  }, [status, signedOut, reset])

  if (status === 'ready' && isAuthenticated) {
    return (
      <>
        <SandboxBanner signUpUrl={signUpUrl} />
        <SandboxTourWidget />
      </>
    )
  }
  if (status === 'launching' || status === 'error' || (signedOut && settled)) {
    return <SandboxLaunchCard />
  }
  return null
}
