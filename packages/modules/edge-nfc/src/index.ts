import React from 'react'
import type { CAPModule, NavItemConfig, SearchItemConfig } from '@serafort/shared-types'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import SensorDoorIcon from '@mui/icons-material/SensorDoor'
import HistoryIcon from '@mui/icons-material/History'

import { edgeNfcRouteConfig, accessControlRouteConfig } from './routes/routes'
import Path, { EdgeNfcPath, AccessControlPath } from './routes/path'
import { edgeNfcDictionaries, accessControlDictionaries, registerDictionary } from './i18n/registry'

export { edgeNfcRouteConfig, accessControlRouteConfig, Path, EdgeNfcPath, AccessControlPath }
export { default as NfcCardInventory } from './screens/cards/NfcCardInventory'
export { default as AccessPointManagement } from './screens/points/AccessPointManagement'
export { default as PhysicalEntryLogs } from './screens/logs/PhysicalEntryLogs'
export { default as NoOrganizationNotice } from './screens/NoOrganizationNotice'

export * from './types'
export * from './services'
export * from './hooks'
export * from './i18n/registry'

registerDictionary(edgeNfcDictionaries as any)

export const edgeNfcNavItems: Array<NavItemConfig> = [
  {
    id: 'edge-nfc-cards',
    label: 'accessControl.cards.title',
    icon: React.createElement(CreditCardIcon),
    path: Path.cards,
    roles: ['admin'],
    variant: ['vertical', 'horizontal'],
    order: 46,
  },
  {
    id: 'edge-nfc-points',
    label: 'accessControl.points.title',
    icon: React.createElement(SensorDoorIcon),
    path: Path.points,
    roles: ['admin'],
    variant: ['vertical', 'horizontal'],
    order: 47,
  },
  {
    id: 'edge-nfc-logs',
    label: 'accessControl.logs.title',
    icon: React.createElement(HistoryIcon),
    path: Path.logs,
    roles: ['admin'],
    variant: ['vertical', 'horizontal'],
    order: 48,
  },
]

export const edgeNfcSearchItems: Array<SearchItemConfig> = [
  {
    id: 'edge-nfc-cards-search',
    name: 'NFC Card Inventory',
    url: Path.cards,
    icon: 'tabler-credit-card',
    section: 'Access Control',
  },
  {
    id: 'edge-nfc-points-search',
    name: 'Access Points (Readers)',
    url: Path.points,
    icon: 'tabler-door',
    section: 'Access Control',
  },
  {
    id: 'edge-nfc-logs-search',
    name: 'Physical Entry Logs',
    url: Path.logs,
    icon: 'tabler-history',
    section: 'Access Control',
  },
]

export const EdgeNfcModule: CAPModule = {
  id: 'edge-nfc-module',
  version: '1.0.0',
  name: 'Edge NFC Module',
  description: 'Physical NFC card inventory, access point reader management, and entry audit logs',
  routes: edgeNfcRouteConfig,
  i18n: edgeNfcDictionaries,
  plugins: [],
  navItems: edgeNfcNavItems,
  searchItems: edgeNfcSearchItems,
}

export const AccessControlModule = EdgeNfcModule
export default EdgeNfcModule
