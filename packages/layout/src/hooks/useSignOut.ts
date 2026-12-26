import { useShellAdapter } from '../contexts/ShellAdapterContext'
import { useNavigate } from 'react-router-dom'

interface UseSignOutOptions {
  redirectTo?: string
  onSuccess?: () => void
  onError?: (error: unknown) => void
}

export const useSignOut = (options: UseSignOutOptions = {}) => {
  const adapter = useShellAdapter()
  const navigate = useNavigate()

  const signOut = () => {
    const fn = adapter.onSignOut ?? adapter.auth.signOut ?? adapter.auth.logout
    fn?.()
    options.onSuccess?.()
    if (options.redirectTo) {
      navigate(options.redirectTo)
    }
  }

  return {
    signOut,
    isSigningOut: false,
  }
}
