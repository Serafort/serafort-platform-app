import React from 'react'
import { Roles, type ModuleRouteConfig, type RouteLayout } from '@serafort/shared-types'
import { AdminRouteGuard, AuthRouteGuard, GuestRouteGuard } from './routeGuards'

// ---------------------------------------------------------------------------
// Route factory helpers
//
// Every guarded route is declared through one of these four factories, never
// as a bare `{ path, element, layout }` object. The factory name is what tells
// a reader who may reach the screen -- admin, signed-in, signed-out, or
// anyone -- so the guard can never be silently omitted from a new route.
//
// The guard components themselves are pluggable (see ./routeGuards): an
// installed auth module supplies session-aware guards, otherwise the minimal
// defaults apply.
// ---------------------------------------------------------------------------

export interface AuthRouteOptions {
  requiresVerification?: boolean
  layout?: RouteLayout
  label?: string
  allowedRoles?: (Roles | string)[]
}

export interface GuestRouteOptions {
  layout?: RouteLayout
  label?: string
}

export type PublicRouteOptions = GuestRouteOptions

/** A route only an administrator may reach; always rendered in the admin layout. */
export const createAdminRoute = (
  path: string,
  element: React.ReactNode,
  label?: string,
): ModuleRouteConfig => ({
  path,
  label,
  layout: 'admin',
  element: <AdminRouteGuard element={element} minimumRole={Roles.ADMIN} layout='admin' />,
})

/** A route any signed-in user may reach, optionally narrowed by role or verified email. */
export const createAuthRoute = (
  path: string,
  element: React.ReactNode,
  options: AuthRouteOptions = {},
): ModuleRouteConfig => ({
  path,
  label: options.label,
  layout: options.layout ?? 'admin',
  element: (
    <AuthRouteGuard
      element={element}
      requiresVerification={options.requiresVerification}
      layout={options.layout}
      allowedRoles={options.allowedRoles}
    />
  ),
})

/**
 * A route only a signed-OUT visitor should reach. The guest guard bounces an
 * already-authenticated user away, so sign-in and recovery screens do not
 * reappear to someone who is already logged in.
 *
 * Deliberately does NOT set `guestOnly`: that flag makes `extractRoutesAndNav`
 * promote the route into a navigation item, and sign-in / recovery screens are
 * not menu entries.
 */
export const createGuestRoute = (
  path: string,
  element: React.ReactNode,
  options: GuestRouteOptions = {},
): ModuleRouteConfig => ({
  path,
  label: options.label,
  layout: options.layout ?? 'noLayout',
  element: <GuestRouteGuard element={element} />,
})

/**
 * A route anyone may reach, signed in or not -- link landings such as
 * "your email was verified" that are opened straight from an email client.
 */
export const createPublicRoute = (
  path: string,
  element: React.ReactNode,
  options: PublicRouteOptions = {},
): ModuleRouteConfig => ({
  path,
  label: options.label,
  layout: options.layout ?? 'noLayout',
  element,
})
