import { useCallback, useMemo } from 'react'
import type { NavVariant, ShellAdapter } from '@serafort/shared-types'
import { useGuest } from '@serafort/platform-store'
import { useAuth } from './useAuth'
import { useNavigationMenu } from './useNavigation'
import { useTenant } from '../contexts/tenantContext'
import { getSearchItems } from '../assembly'

/**
 * Default adapter bridging `@serafort/platform-core` into `@serafort/layout`'s
 * decoupled `ShellAdapterContext`.
 */
export function useSerafortPlatformShellAdapter(): ShellAdapter {
  const auth = useAuth()
  const guest = useGuest()
  const tenant = useTenant()

  const verticalNav = useNavigationMenu('vertical')
  const horizontalNav = useNavigationMenu('horizontal')
  const adminNav = useNavigationMenu('admin')
  const publicNav = useNavigationMenu('public')
  const allNav = useNavigationMenu('all')

  const getNavItems = useCallback(
    (variant: NavVariant) => {
      switch (variant) {
        case 'vertical':
          return verticalNav
        case 'horizontal':
          return horizontalNav
        case 'admin':
          return adminNav
        case 'public':
          return publicNav
        case 'all':
        default:
          return allNav
      }
    },
    [verticalNav, horizontalNav, adminNav, publicNav, allNav],
  )

  return useMemo<ShellAdapter>(
    () => ({
      auth: {
        user: auth.user,
        isAuthenticated: auth.isAuthenticated,
        isAdmin: auth.isAdmin,
        isLoading: auth.isLoading,
        isLoggingOut: auth.isLoggingOut,
        login: auth.login,
        logout: auth.logout,
        signOut: auth.signOut,
      },
      guest: {
        isGuest: guest.isGuest,
        guestSession: guest.guestSession,
        analysisCounts:
          typeof guest.analysisCounts === 'number'
            ? { total: guest.analysisCounts }
            : guest.analysisCounts,
        clearGuestSession: guest.clearGuestSession,
      },
      tenant: {
        tenant: tenant.tenant,
        theme: tenant.theme,
        isLoadingTheme: tenant.isLoadingTheme,
        errorTheme: tenant.errorTheme,
        refetchTheme: tenant.refetchTheme,
        updateTheme: tenant.updateTheme,
        saveTheme: tenant.saveTheme,
      },
      getNavItems,
      getSearchItems,
      onSignOut: auth.signOut,
    }),
    [auth, guest, tenant, getNavItems],
  )
}

export default useSerafortPlatformShellAdapter
