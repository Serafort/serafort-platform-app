// Re-export all types from a single location
export * from './auth-plugin.types'
export * from './Response'
export { Roles, PlatformRoles, TenantRoles, hasAdminRole, normalizeRole } from '@serafort/shared-types'
export type { default as IPermission } from './IPermission'
export type { default as IRole } from './IRole'
// Re-export core types for convenience
export type {
  Layout,
  Skin,
  Mode,
  SystemMode,
  Direction,
  LayoutComponentWidth,
  LayoutComponentPosition,
  ChildrenType,
  ThemeColor,
  Dictionary,
  CAPModule,
  SearchItemConfig,
  NavItemConfig,
  NavVariant,
  RouteLayout,
} from '@serafort/shared-types'
export type { Settings } from '@serafort/shared-types'

// Platform-core specific types
export type { DemoName } from '@serafort/shared-types'

export * from './app-types'
export * from './tenant'
