/// <reference types="vite/client" />
import './types/pwa.d.ts'
import './types/mui.d.ts'

export * from '@serafort/platform-store'
export { AdaptiveLogo, Alert, Copyright } from '@serafort/theme'

export { default as defaultCoreTheme } from './theme'
export type { Settings } from '@serafort/shared-types'
export * from './types'
export * from './services'
export * from './i18n/i18n'
export * from './i18n/registry'
export { themeConfig } from '@serafort/theme'

export * from './utils'
export * from './assembly'
export { default as useObjectCookie } from './hooks/useObjectCookie'
export * from './hooks/usePermissions'
export * from './contexts/tenantContext'
export * from './contexts/LayoutEngineContext'
export * from './hooks/useDynamicTheme'
export * from './hooks/useNetworkSync'
export * from './hooks/useAuth'
export * from './hooks/usePlatformShellAdapter'
export * from './hooks/useActiveOrganizationId'
export * from './hooks/useNavigation'
// Container-size / widget-registry primitives now live in @serafort/theme (a lower tier)
// so @serafort/theme's widget components no longer need to import up into @serafort/platform-core.
// Re-exported here to keep @serafort/platform-core's public surface unchanged.
export {
  useResizeObserver,
  useContainerQuery,
  ContainerSizeContext,
  ContainerSizeProvider,
  useContainerSize,
  useContainerSizeClass,
  observeElement,
  unobserveElement,
  globalWidgetRegistry,
  registerModuleWidgets,
} from '@serafort/theme'
export type {
  ResizeBoxSizing,
  ObserveOptions,
  ContainerSize,
  ContainerBreakpoints,
  ElementSize,
  UseResizeObserverOptions,
  ContainerSizeProviderProps,
  WidgetDescriptor,
  RegisterModuleWidgetsOptions,
} from '@serafort/theme'
export * from './components'

export * from './registry/PluginRegistry'
export * from './authorization/bootstrap'
export * from './routing/routeGuards'
export * from './routing/routeHelpers'
