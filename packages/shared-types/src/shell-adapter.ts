import type { NavItemConfig, NavVariant, SearchItemConfig } from "./module";

export interface ShellAuthState {
  user: any | null;
  isAuthenticated: boolean;
  isAdmin?: boolean;
  isLoading?: boolean;
  isLoggingOut?: boolean;
  login?: () => void;
  logout?: () => void;
  signOut?: (callback?: (status: number) => void) => void | Promise<void>;
}

export interface ShellGuestState {
  isGuest: boolean;
  guestSession?: any | null;
  analysisCounts?: Record<string, number>;
  clearGuestSession?: () => void;
}

export interface ShellTenantState {
  tenant: any | null;
  theme: any | null;
  isLoadingTheme?: boolean;
  errorTheme?: string | null;
  refetchTheme?: () => Promise<void>;
  updateTheme?: (updates: any) => Promise<void>;
  saveTheme?: (config: any) => Promise<void>;
}

/**
 * Decoupled adapter interface supplied by host applications (serafort-platform-app,
 * Sentinel, Arelis) so `@serafort/layout` has zero hard dependency on `@serafort/platform-core`.
 */
export interface ShellAdapter {
  auth: ShellAuthState;
  guest: ShellGuestState;
  tenant: ShellTenantState;
  getNavItems: (variant: NavVariant) => NavItemConfig[];
  getSearchItems: () => SearchItemConfig[];
  onSignOut?: () => void | Promise<void>;
}
