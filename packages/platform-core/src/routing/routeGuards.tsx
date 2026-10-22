import React, { Suspense, type ComponentType, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Alert, Backdrop, Box, CircularProgress } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { AppPaths, Roles, type RouteLayout } from '@serafort/shared-types'
import { useAppStore, useHasHydrated, type LayoutOverride } from '@serafort/platform-store'
import { useCan } from '@serafort/authorization'

// ---------------------------------------------------------------------------
// Route guard slots
//
// The route factories in ./routeHelpers are the single source of truth for how
// a guarded route is declared. *Which* component enforces the guard is a slot:
// an installed auth module registers its session-aware guards here
// (`registerRouteGuards`), and every module's routes -- dashboard, theme,
// edge-nfc, auth itself -- pick them up at render time. With no auth module
// installed the minimal store-backed defaults below apply, so a feature module
// never has to depend on @serafort/module-auth just to declare a guarded route.
// ---------------------------------------------------------------------------

export interface AuthRouteGuardProps {
  element: ReactNode
  allowedRoles?: (Roles | string)[]
  requiresVerification?: boolean
  layout?: RouteLayout | LayoutOverride
}

export interface GuestRouteGuardProps {
  element: ReactNode
  redirectTo?: string
  layout?: LayoutOverride
}

export interface AdminRouteGuardProps {
  element: ReactNode
  minimumRole?: Roles
  layout?: LayoutOverride
}

export interface RouteGuardComponents {
  auth: ComponentType<AuthRouteGuardProps>
  guest: ComponentType<GuestRouteGuardProps>
  admin: ComponentType<AdminRouteGuardProps>
}

export type RouteGuardKind = keyof RouteGuardComponents

/** Full-viewport veil painted with the theme background token, never a literal white. */
const GuardVeil: React.FC<{ children?: ReactNode }> = ({ children }) => (
  <Backdrop open sx={{ bgcolor: 'background.default', zIndex: 1400 }}>
    {children}
  </Backdrop>
)

const GuardFallback: React.FC = () => (
  <GuardVeil>
    <CircularProgress color='inherit' />
  </GuardVeil>
)

/**
 * Default signed-in guard: waits for store hydration, then requires an
 * authenticated user and (optionally) one of `allowedRoles`. It does not
 * refresh an expired session or enforce `requiresVerification` -- that is the
 * job of the session-aware guard an auth module registers over it.
 */
export const DefaultAuthRouteGuard: React.FC<AuthRouteGuardProps> = ({
  element,
  allowedRoles,
  layout = 'none',
}) => {
  const { t } = useTranslation()
  const hasHydrated = useHasHydrated()
  const user = useAppStore((state) => state.user)
  const isAuthenticated = useAppStore((state) => state.isAuthenticated)
  const location = useLocation()
  const updateLayoutOverride = useAppStore((state) => state.updateLayoutOverride)

  const hasAllowedRoleAccess = useCan('access', {
    type: 'auth_route',
    attributes: { allowedRoles },
  })

  React.useEffect(() => {
    if (layout && layout !== 'none') {
      updateLayoutOverride(layout as LayoutOverride)
      return () => {
        updateLayoutOverride('none')
      }
    }
  }, [layout, updateLayoutOverride])

  if (!hasHydrated) {
    return <GuardFallback />
  }

  if (!isAuthenticated || !user) {
    return (
      <React.Fragment>
        <GuardVeil />
        <Navigate to={AppPaths.auth.signin} replace state={{ from: location }} />
      </React.Fragment>
    )
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasAllowedRoleAccess) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: 2,
          p: 3,
        }}
      >
        <Alert severity='error' sx={{ maxWidth: 500 }}>
          {t('routeGuard.forbidden', 'You don’t have permission to access this page.')}
        </Alert>
      </Box>
    )
  }

  return <Suspense fallback={<GuardFallback />}>{element}</Suspense>
}

/** Default signed-out guard: bounces an authenticated user back to where they came from. */
export const DefaultGuestRouteGuard: React.FC<GuestRouteGuardProps> = ({
  element,
  redirectTo = AppPaths.dashboard.dashboard,
  layout = 'none',
}) => {
  const hasHydrated = useHasHydrated()
  const user = useAppStore((state) => state.user)
  const isAuthenticated = useAppStore((state) => state.isAuthenticated)
  const location = useLocation()
  const updateLayoutOverride = useAppStore((state) => state.updateLayoutOverride)

  React.useEffect(() => {
    if (layout !== 'none') {
      updateLayoutOverride(layout)
      return () => updateLayoutOverride('none')
    }
  }, [layout, updateLayoutOverride])

  if (!hasHydrated) {
    return <GuardFallback />
  }

  if (isAuthenticated && user) {
    const from =
      (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || redirectTo
    return <Navigate to={from} replace state={{ from: location }} />
  }

  return <Suspense fallback={<GuardFallback />}>{element}</Suspense>
}

/** Default admin guard: the signed-in guard restricted to `minimumRole`. */
export const DefaultAdminRouteGuard: React.FC<AdminRouteGuardProps> = ({
  element,
  minimumRole = Roles.ADMIN,
  layout = 'admin',
}) => <DefaultAuthRouteGuard element={element} allowedRoles={[minimumRole]} layout={layout} />

const defaultRouteGuards: RouteGuardComponents = {
  auth: DefaultAuthRouteGuard,
  guest: DefaultGuestRouteGuard,
  admin: DefaultAdminRouteGuard,
}

let registeredRouteGuards: Partial<RouteGuardComponents> = {}

/**
 * Supplies the components that enforce `createAuthRoute`, `createGuestRoute`
 * and `createAdminRoute`. Call once at module load (the auth module does this
 * from its entry point). Later registrations override earlier ones per kind.
 */
export const registerRouteGuards = (guards: Partial<RouteGuardComponents>): void => {
  registeredRouteGuards = { ...registeredRouteGuards, ...guards }
}

/** Restores the built-in default guards. Intended for tests. */
export const resetRouteGuards = (): void => {
  registeredRouteGuards = {}
}

/** The guard currently enforcing `kind`: the registered one, else the default. */
export const getRouteGuard = <K extends RouteGuardKind>(kind: K): RouteGuardComponents[K] =>
  registeredRouteGuards[kind] ?? defaultRouteGuards[kind]

// Resolved at render time rather than when a route is declared, so a module's
// route table can be built before (or without) the auth module registering.

export const AuthRouteGuard: React.FC<AuthRouteGuardProps> = (props) => {
  const Guard = getRouteGuard('auth')
  return <Guard {...props} />
}

export const GuestRouteGuard: React.FC<GuestRouteGuardProps> = (props) => {
  const Guard = getRouteGuard('guest')
  return <Guard {...props} />
}

export const AdminRouteGuard: React.FC<AdminRouteGuardProps> = (props) => {
  const Guard = getRouteGuard('admin')
  return <Guard {...props} />
}
