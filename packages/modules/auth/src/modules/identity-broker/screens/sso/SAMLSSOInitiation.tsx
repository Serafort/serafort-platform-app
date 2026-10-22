import SSOProviderSelection from './SSOProviderSelection'

/**
 * SAMLSSOInitiation (Unified Enterprise Sign-In)
 *
 * Deprecates the disconnected dark glassmorphic login screen in favor of
 * the canonical high-contrast white card enterprise authentication container
 * with automated domain discovery and manual provider fallback.
 */
export default function SAMLSSOInitiation() {
  return <SSOProviderSelection />
}
