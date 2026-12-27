import React from 'react'
import { AuthRouteConfig } from '@serafort/platform-core'
import Path from './../screens/path'
import { createAuthRoute } from '../../../routes/routeHelpers'

// ---------------------------------------------------------------------------
// Account overview: where every sign-in lands (`AppPaths.session.overview`).
// ---------------------------------------------------------------------------
const AccountOverview = React.lazy(() =>
  import('../screens').then((m) => ({ default: m.AccountOverview })),
)

// The session list, password change and activity timeline screens called routes the v1 API does not have.
// They are parked under _retired/ until the backend grows them (see UNIMPLEMENTED_PATHS in shared-types).
export const sessionManagerRouteConfig: AuthRouteConfig[] = [
  createAuthRoute(Path.overview, <AccountOverview />, {
    requiresVerification: true,
    layout: 'admin',
  }),
]
