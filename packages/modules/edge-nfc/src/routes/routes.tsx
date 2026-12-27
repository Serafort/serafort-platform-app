import React from 'react'
import type { ModuleRouteConfig } from '@serafort/shared-types'
import { createAdminRoute } from '@serafort/platform-core'
import Path from './path'
import '../i18n/registry' // side effect: registers the edge-nfc dictionaries

const NfcCardInventory = React.lazy(() => import('../screens/cards/NfcCardInventory'))
const AccessPointManagement = React.lazy(() => import('../screens/points/AccessPointManagement'))
const PhysicalEntryLogs = React.lazy(() => import('../screens/logs/PhysicalEntryLogs'))

/**
 * Physical access control & Edge NFC is admin-gated and organization-scoped.
 * The screens resolve the organization from the session rather than the URL.
 */
export const edgeNfcRouteConfig: ModuleRouteConfig[] = [
  createAdminRoute(Path.cards, <NfcCardInventory />),
  createAdminRoute(Path.points, <AccessPointManagement />),
  createAdminRoute(Path.logs, <PhysicalEntryLogs />),
]

export const accessControlRouteConfig = edgeNfcRouteConfig
export default edgeNfcRouteConfig
