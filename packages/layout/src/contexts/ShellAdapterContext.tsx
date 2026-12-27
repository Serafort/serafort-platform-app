import React, { createContext, useContext, useMemo } from 'react'
import type {
  NavItemConfig,
  NavVariant,
  SearchItemConfig,
  ShellAdapter,
  ShellAuthState,
  ShellGuestState,
  ShellTenantState,
} from '@serafort/shared-types'
import { DEFAULT_THEME_CONFIG } from '@serafort/theme'

export type { ShellAdapter, ShellAuthState, ShellGuestState, ShellTenantState }

export const DEFAULT_SHELL_ADAPTER: ShellAdapter = {
  auth: {
    user: null,
    isAuthenticated: false,
    isAdmin: false,
    isLoading: false,
    isLoggingOut: false,
    login: () => {},
    logout: () => {},
    signOut: async () => {},
  },
  guest: {
    isGuest: false,
    guestSession: null,
    analysisCounts: {},
    clearGuestSession: () => {},
  },
  tenant: {
    tenant: null,
    theme: DEFAULT_THEME_CONFIG,
    isLoadingTheme: false,
    errorTheme: null,
    refetchTheme: async () => {},
    updateTheme: async () => {},
    saveTheme: async () => {},
  },
  getNavItems: () => [],
  getSearchItems: () => [],
  onSignOut: async () => {},
}

export const ShellAdapterContext = createContext<ShellAdapter>(DEFAULT_SHELL_ADAPTER)

export interface ShellAdapterProviderProps {
  adapter: ShellAdapter
  children: React.ReactNode
}

export const ShellAdapterProvider: React.FC<ShellAdapterProviderProps> = ({
  adapter,
  children,
}) => (
  <ShellAdapterContext.Provider value={adapter}>
    {children}
  </ShellAdapterContext.Provider>
)

export const useShellAdapter = (): ShellAdapter => useContext(ShellAdapterContext)

export const useShellAuth = (): ShellAuthState => useShellAdapter().auth

export const useShellGuest = (): ShellGuestState => useShellAdapter().guest

export const useShellTenant = (): ShellTenantState => useShellAdapter().tenant

export const useShellNav = (variant: NavVariant): NavItemConfig[] => {
  const adapter = useShellAdapter()
  return useMemo(() => adapter.getNavItems(variant), [adapter, variant])
}

export const useShellSearchItems = (): SearchItemConfig[] => {
  const adapter = useShellAdapter()
  return useMemo(() => adapter.getSearchItems(), [adapter])
}
