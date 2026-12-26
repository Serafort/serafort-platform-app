import React from 'react'
import i18next from 'i18next'
import { useAppStore, type AppStore } from '@serafort/platform-store'
import { RouteLayoutEnum, type RouteLayout } from '@serafort/shared-types'

export interface LayoutRouteWrapperProps {
  element?: React.ReactNode
  children?: React.ReactNode
  layout?: RouteLayout | string
  label?: string
}

/**
 * Sole owner of the `layoutOverride` Zustand slice for every route.
 *
 * Route guards (`AuthRoute`, `GuestRoute`, `AdminRoute`) must NOT mutate
 * `layoutOverride` directly — pass `layout` explicitly on every route config
 * so this wrapper sets and cleans up the override deterministically on mount/unmount.
 */
export const LayoutRouteWrapper: React.FC<LayoutRouteWrapperProps> = ({
  element,
  children,
  layout,
  label,
}) => {
  const updateLayoutOverride = useAppStore((state: AppStore) => state.updateLayoutOverride)

  React.useEffect(() => {
    if (!layout && typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
      console.warn('[LayoutRouteWrapper] Route mounted without explicit `layout`; defaulting to "public".')
    }
    const effectiveLayout =
      !layout || layout === RouteLayoutEnum.NONE
        ? RouteLayoutEnum.PUBLIC
        : (layout as RouteLayoutEnum)
    updateLayoutOverride(effectiveLayout)

    return () => {
      updateLayoutOverride(RouteLayoutEnum.NONE)
    }
  }, [layout, updateLayoutOverride])

  React.useEffect(() => {
    if (label) {
      const i18nInstance = (i18next as any)?.default || i18next
      const translated =
        i18nInstance?.isInitialized && i18nInstance.exists?.(label)
          ? i18nInstance.t(label)
          : i18nInstance?.t
            ? i18nInstance.t(label)
            : label
      document.title = translated || label
    }
  }, [label])

  const content = children ?? element

  return <React.Fragment>{content}</React.Fragment>
}

export default LayoutRouteWrapper
