import React from 'react'

/**
 * Loads the public-demo experience (launch card, countdown banner, guided tour) on the sandbox deployment
 * only. `VITE_SANDBOX_ENABLED` is read at build time: when it is not `'true'` the bundler folds the
 * condition and drops the dynamic import, so the production bundle emits no sandbox chunk at all (no
 * runtime check could give that guarantee).
 */
const SandboxExperience =
  import.meta.env.VITE_SANDBOX_ENABLED === 'true'
    ? React.lazy(() =>
        import('@serafort/module-sandbox').then((m) => ({ default: m.SandboxExperience })),
      )
    : null

const SandboxGate: React.FC = () => {
  if (!SandboxExperience) return null
  const signUpUrl = (import.meta.env.VITE_SANDBOX_SIGNUP_URL ?? '').trim() || undefined
  return (
    <React.Suspense fallback={null}>
      <SandboxExperience signUpUrl={signUpUrl} />
    </React.Suspense>
  )
}

export default SandboxGate
