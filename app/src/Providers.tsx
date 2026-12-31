// cspell:ignore languagedetector reactour Toastify
import React from 'react'
import { useTheme } from '@mui/material/styles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Dev-only: lazily loaded so the devtools bundle is fully tree-shaken from
// production builds (import.meta.env.DEV is statically replaced with `false`).
type DevtoolsProps = { initialIsOpen?: boolean; buttonPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }
const ReactQueryDevtools: React.ComponentType<DevtoolsProps> = import.meta.env.DEV
  ? React.lazy(() =>
    import('@tanstack/react-query-devtools')
      .then((m) => ({
        default: m.ReactQueryDevtools,
      }))
      .catch((err) => {
        console.warn('[ReactQueryDevtools] Failed to load devtools bundle:', err)
        return { default: () => null }
      }),
  )
  : () => null
import { I18nextProvider } from 'react-i18next'
import i18next from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { BrowserRouter, useLocation } from 'react-router-dom'
import {
  TenantProvider,
  themeConfig,
  i18n,
  onForbiddenError,
  useNetworkSync,
  getModules,
  useTenant,
  LayoutEngineProvider,
  useSerafortPlatformShellAdapter,
  useAppStore,
} from '@serafort/platform-core'
import type { ChildrenType } from '@serafort/platform-core'
import { TourProvider } from '@reactour/tour'
import { toast } from 'react-toastify'
import common_us from './data/dictionaries/en.json'
import common_fr from './data/dictionaries/fr.json'
import common_ar from './data/dictionaries/ar.json'
import {
  ThemeBridge,
  AppReactToastify,
  ShellAdapterProvider,
  WidgetMarketplaceDrawer,
  WidgetInspectorDrawer,
} from '@serafort/layout'
import { GlobalZIndexStyles } from '@serafort/theme'

import { ThemeEditor } from '@serafort/module-theme'
import EntitlementListener from './EntitlementListener'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
      // A 4xx is the server's final answer (not signed in, not allowed, plan does not include it): asking again
      // returns the same thing, and the default three retries with backoff kept a screen on its loading skeleton
      // for about seven seconds before it could say so. Only failures that can pass on their own are retried.
      retry: (failureCount, error) => {
        const status = (error as { status?: number } | null)?.status
        if (typeof status === 'number' && status >= 400 && status < 500) return false
        return failureCount < 2
      },
    },
  },
})

const deepMergeObj = (target: any, source: any): any => {
  const output = { ...target }
  if (target && typeof target === 'object' && source && typeof source === 'object') {
    Object.keys(source).forEach((key) => {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        output[key] = deepMergeObj(target[key] || {}, source[key])
      } else {
        output[key] = source[key]
      }
    })
  }
  return output
}

if (!i18next.isInitialized) {
  const initialResources: any = {
    en: { common: { ...common_us } },
    fr: { common: { ...common_fr } },
    ar: { common: { ...common_ar } },
  }

  // Dynamically merge i18n from all registered modules isolated by module name/id & into defaultNS common
  const modules = getModules()

  modules.forEach((module: any) => {
    const moduleNs = module.id || module.name || 'common'
    if (module.i18n) {
      Object.entries(module.i18n).forEach(([lang, resources]: [string, any]) => {
        const langKey = lang.toLowerCase()
        if (initialResources[langKey]) {
          initialResources[langKey][moduleNs] = deepMergeObj(
            initialResources[langKey][moduleNs] || {},
            resources,
          )
          initialResources[langKey]['common'] = deepMergeObj(
            initialResources[langKey]['common'] || {},
            resources,
          )
        }
      })
    }
  })

  i18next.use(LanguageDetector).init({
    interpolation: { escapeValue: false },
    // No hardcoded `lng`: setting it makes LanguageDetector a no-op, which is
    // why a chosen language (and with it the RTL writing direction) used to
    // reset to English on every reload. `fallbackLng` still covers the case
    // where nothing is stored and nothing can be detected.
    fallbackLng: i18n.defaultLocale,
    supportedLngs: [...i18n.locales],
    detection: {
      order: ['querystring', 'localStorage', 'cookie', 'navigator'],
      lookupQuerystring: 'lng',
      caches: ['localStorage'],
    },
    defaultNS: 'common',
    fallbackNS: 'common',
    resources: initialResources,
  })
}

const tourConfig = [
  {
    selector: '[data-tut="reactour__logo"]',
    content: `And this is our cool bus...`,
  },
  {
    selector: '[data-tut="reactour__iso"]',
    content: `Ok, let's start with the name of the Tour that is about to begin.`,
  },
]

const ForbiddenListener = () => {
  React.useEffect(() => {
    const unregister = onForbiddenError(() => {
      toast.error('Access Denied: You do not have permission to perform this action.', {
        toastId: 'forbidden-error',
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        className: 'custom-toast',
      })
    })
    return () => {
      unregister()
    }
  }, [])

  return null
}

const NetworkSync = () => {
  useNetworkSync()
  return null
}

const ThemedTourProvider: React.FC<ChildrenType> = ({ children }) => {
  const theme = useTheme()

  const tourStyles = React.useMemo(
    () => ({
      close: (base: React.CSSProperties) => ({
        ...base,
        color: theme.palette.text.primary,
      }),
      popover: (base: React.CSSProperties) => ({
        ...base,
        boxShadow: theme.customShadows?.xl || theme.shadows[16],
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
      }),
    }),
    [
      theme.palette.text.primary,
      theme.palette.background.paper,
      theme.customShadows?.xl,
      theme.shadows,
    ],
  )

  return (
    <TourProvider
      steps={tourConfig}
      defaultOpen={false}
      rtl={theme.direction === 'rtl'}
      styles={tourStyles}
    >
      {children}
    </TourProvider>
  )
}

const GlobalThemeEditor = () => {
  const { saveTheme } = useTenant()
  const location = useLocation()
  const handleSave = React.useCallback((theme: any) => saveTheme(theme), [saveTheme])
  // Avoid mounting a duplicate drawer over the full-page /theme studio route.
  if (location.pathname.startsWith('/theme')) return null
  return <ThemeEditor asDrawer onSave={handleSave} />
}

const AuthenticatedDrawers = () => {
  const isAuthenticated = useAppStore((state) => state.isAuthenticated)
  if (!isAuthenticated) return null
  return (
    <>
      <WidgetMarketplaceDrawer />
      <WidgetInspectorDrawer />
    </>
  )
}

const SerafortPlatformShellBridge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const adapter = useSerafortPlatformShellAdapter()
  return <ShellAdapterProvider adapter={adapter}>{children}</ShellAdapterProvider>
}

const Providers: React.FC<ChildrenType> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18next}>
        <TenantProvider>
          <BrowserRouter>
            <SerafortPlatformShellBridge>
              <ThemeBridge>
                <GlobalZIndexStyles />
                <ForbiddenListener />
                <EntitlementListener />
                <NetworkSync />
                <ThemedTourProvider>
                  <LayoutEngineProvider>{children}</LayoutEngineProvider>
                </ThemedTourProvider>
                <GlobalThemeEditor />
                <AuthenticatedDrawers />
                <AppReactToastify position={themeConfig.toastPosition} hideProgressBar />
                {import.meta.env.DEV && (
                  <React.Suspense fallback={null}>
                    <ReactQueryDevtools initialIsOpen={false} buttonPosition='bottom-left' />
                  </React.Suspense>
                )}
              </ThemeBridge>
            </SerafortPlatformShellBridge>
          </BrowserRouter>
        </TenantProvider>
      </I18nextProvider>
    </QueryClientProvider>
  )
}

export default Providers
