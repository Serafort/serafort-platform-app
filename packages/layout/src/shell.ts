/**
 * Standalone `@serafort/ui-shell` entrypoint: layouts, ThemeBridge, ShellAdapterContext,
 * LayoutSwitcher, and IAM/security-aware shell primitives without `@serafort/platform-core`.
 */
export { default as VerticalLayout } from './layouts/VerticalLayout'
export { default as HorizontalLayout } from './layouts/HorizontalLayout'
export { default as PublicLayout } from './layouts/PublicLayout'
export { default as BlankLayout } from './layouts/BlankLayout'
export { default as LayoutWrapper } from './layouts/LayoutWrapper'
export { default as LayoutRouteWrapper } from './components/wrappers/LayoutRouteWrapper'
export { default as LayoutSwitcher } from './components/LayoutSwitcher'
export { default as ThemeBridge, generateTheme } from './providers/ThemeBridge'
export {
  ShellAdapterContext,
  ShellAdapterProvider,
  DEFAULT_SHELL_ADAPTER,
  useShellAdapter,
  useShellAuth,
  useShellGuest,
  useShellTenant,
  useShellNav,
  useShellSearchItems,
  type ShellAdapter,
  type ShellAuthState,
  type ShellGuestState,
  type ShellTenantState,
  type ShellAdapterProviderProps,
} from './contexts/ShellAdapterContext'
export * from './components/security'
