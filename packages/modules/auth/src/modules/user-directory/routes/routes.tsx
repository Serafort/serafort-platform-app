import React from 'react'
import { Navigate } from 'react-router-dom'
import { AuthRouteConfig } from '@serafort/platform-core'
import { AppPaths } from '@serafort/shared-types'
import { createAuthRoute } from '../../../routes/routeHelpers'
import Path from './../screens/path'

// ---------------------------------------------------------------------------
// admin organization
// ---------------------------------------------------------------------------
// Deprecated: Redirected to canonical AppPaths.admin.domainVerification



// ---------------------------------------------------------------------------
// admin user directory
// ---------------------------------------------------------------------------


const UserList = React.lazy(() => import('./../screens/admin/users/UserList'))
const OrganizationListDashboard = React.lazy(
  () => import('./../screens/admin/organizations/OrganizationListDashboard'),
)
const UserDataExport = React.lazy(() => import('./../screens/admin/users/DataExport'))
const UserImpersonationLogs = React.lazy(() => import('./../screens/admin/users/ImpersonationLogs'))


// ---------------------------------------------------------------------------
// Profile screens
// ---------------------------------------------------------------------------


// ---------------------------------------------------------------------------
// Setting screens
// ---------------------------------------------------------------------------


// Deprecated: Redirected to admin Data Portability view






export const userDirectoryRouteConfig: Array<AuthRouteConfig> = [
  // --- User profile (verified auth) ---
  createAuthRoute(
    Path.admin.organizations.domain_verification,
    <Navigate to={AppPaths.admin.domainVerification} replace />,
    {
      requiresVerification: true,
      layout: 'noLayout',
    },
  ),
  createAuthRoute(Path.admin.users.list, <UserList />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  createAuthRoute(Path.admin.organizations.list, <OrganizationListDashboard />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  createAuthRoute(Path.admin.users.data_export, <UserDataExport />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  createAuthRoute(Path.admin.users.impersonation_logs, <UserImpersonationLogs />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  createAuthRoute(Path.settings.data_export, <UserDataExport />, {
    requiresVerification: true,
    layout: 'admin',
  }),]
