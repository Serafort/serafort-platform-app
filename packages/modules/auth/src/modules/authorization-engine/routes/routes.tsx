import React from 'react'
import { AuthRouteConfig } from '@serafort/platform-core'
import Path from '../screens/path'
import { createAuthRoute } from '../../../routes/routeHelpers'

// ---------------------------------------------------------------------------
// API Tokens
// ---------------------------------------------------------------------------







const APITokenSecurityWarning = React.lazy(
  () => import('../screens/api-tokens/APITokenSecurityWarning'),
)
const MachineIdentityManagement = React.lazy(
  () => import('../screens/api-tokens/MachineIdentityManagement'),
)
// ---------------------------------------------------------------------------
// Domain Verification
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Policies
// ---------------------------------------------------------------------------
const RoleList = React.lazy(() => import('../screens/roles/RoleList'))
const PermissionRegistry = React.lazy(() => import('../screens/roles/PermissionRegistry'))
const VisualPolicyCanvas = React.lazy(() => import('../screens/policies/VisualPolicyCanvas'))
// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------




export const authorizationEngineRouteConfig: AuthRouteConfig[] = [
  createAuthRoute(Path.securityWarning, <APITokenSecurityWarning />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  createAuthRoute(Path.machineIdentities, <MachineIdentityManagement />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  // --- Visual Policy & ABAC Canvas ---
  createAuthRoute(Path.roles, <RoleList />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  createAuthRoute(Path.permissions, <PermissionRegistry />, {
    requiresVerification: true,
    layout: 'admin',
  }),
  createAuthRoute(Path.policyCanvas, <VisualPolicyCanvas />, {
    requiresVerification: true,
    layout: 'admin',
  }),]
