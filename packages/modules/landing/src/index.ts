import type { CAPModule, NavItemConfig } from '@serafort/shared-types'
import { landingRouteConfig, LandingPath } from './routes'
import { landingDictionaries } from './i18n/registry'
import { registerLandingWidgets } from './widgets'

// Routes
export {
  default as CommonRoutes,
  landingRoutes,
  LandingRoutes,
  landingRouteConfig,
  LandingPath,
  LandingPath as Path,
} from './routes'

// Screens
export { default as FeatureComparison } from './screens/FeatureComparison'
export { default as ContactUs } from './screens/ContactUs'
export { default as PrivacyPolicy } from './screens/PrivacyPolicy'
export { default as TermsOfService } from './screens/TermsOfService'
export { default as DataProcessingAddendum } from './screens/DataProcessingAddendum'
export { default as AboutUs } from './screens/AboutUs'
export { default as Pricing } from './screens/Pricing'

// Widgets export
export * from './widgets'

// Deterministically register all landing widgets in globalWidgetRegistry
registerLandingWidgets()

// I18n Registry & Dictionaries (registered inside ./i18n/registry on import)
export {
  landingDictionaries,
  registerDictionary,
  getMergedDictionary,
  getAvailableLocales,
  i18n,
  type Locale,
} from './i18n/registry'

export const landingNavItems: NavItemConfig[] = [
  {
    id: 'nav-home',
    label: 'landing.home',
    path: LandingPath.home,
    variant: ['public'],
    guestOnly: true,
    order: 10,
  },
  {
    id: 'guest-features',
    label: 'landing.features',
    path: LandingPath.features,
    variant: ['public'],
    order: 20,
  },
  {
    id: 'guest-pricing',
    label: 'landing.pricing',
    path: LandingPath.pricing,
    variant: ['public'],
    order: 30,
  },
  {
    id: 'guest-about',
    label: 'landing.about',
    path: LandingPath.about,
    variant: ['public'],
    order: 40,
  },
  {
    id: 'guest-contact',
    label: 'landing.contact',
    path: LandingPath.contact,
    variant: ['public'],
    order: 50,
  },
]

export const landingSearchItems = [
  {
    id: 'search-landing-home',
    name: 'landing.home',
    url: LandingPath.home,
    section: 'navigation.pages',
  },
  {
    id: 'search-landing-features',
    name: 'landing.features',
    url: LandingPath.features,
    section: 'navigation.pages',
  },
  {
    id: 'search-landing-pricing',
    name: 'landing.pricing',
    url: LandingPath.pricing,
    section: 'navigation.pages',
  },
  {
    id: 'search-landing-about',
    name: 'landing.about',
    url: LandingPath.about,
    section: 'navigation.pages',
  },
  {
    id: 'search-landing-contact',
    name: 'landing.contact',
    url: LandingPath.contact,
    section: 'navigation.pages',
  },
  {
    id: 'search-landing-privacy',
    name: 'landing.privacyPolicy',
    url: LandingPath.privacyPolicy,
    section: 'footer.columns.legal',
  },
  {
    id: 'search-landing-terms',
    name: 'landing.termsOfService',
    url: LandingPath.termsOfService,
    section: 'footer.columns.legal',
  },
  {
    id: 'search-landing-dpa',
    name: 'footer.links.dpa',
    url: LandingPath.dpa,
    section: 'footer.columns.legal',
  },
]

export const LandingModule: CAPModule = {
  id: 'landing-module',
  version: '1.0.0',
  name: 'Landing & Public Site',
  description:
    'The public marketing site: home, features, pricing, about and contact, plus the guest ' +
    'onboarding entry points.',
  routes: landingRouteConfig,
  i18n: landingDictionaries,
  navItems: landingNavItems,
  searchItems: landingSearchItems,
}

export default LandingModule
