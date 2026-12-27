import type { GridLayout } from '@serafort/shared-types'
import { globalWidgetRegistry, type WidgetDescriptor } from '@serafort/theme'
import HeroBannerWidget from './HeroBannerWidget'
import FeaturesWidget from './FeaturesWidget'
import PricingTeaserWidget from './PricingTeaserWidget'
import AboutWidget from './AboutWidget'
import StatsWidget from './StatsWidget'
import CtaWidget from './CtaWidget'

export { HeroBannerWidget, FeaturesWidget, PricingTeaserWidget, AboutWidget, StatsWidget, CtaWidget }

export const LANDING_WIDGET_IDS = {
  heroBanner: 'landing-widget-hero',
  features: 'landing-widget-features',
  pricingTeaser: 'landing-widget-pricing-teaser',
  about: 'landing-widget-about',
  stats: 'landing-widget-stats',
  cta: 'landing-widget-cta',
} as const

export type LandingWidgetId = (typeof LANDING_WIDGET_IDS)[keyof typeof LANDING_WIDGET_IDS]

const LANDING_WIDGET_DESCRIPTORS: WidgetDescriptor[] = [
  {
    id: LANDING_WIDGET_IDS.heroBanner,
    titleKey: 'landing.widgets.heroBanner.title',
    Component: HeroBannerWidget,
  },
  {
    id: LANDING_WIDGET_IDS.features,
    titleKey: 'landing.widgets.features.title',
    Component: FeaturesWidget,
  },
  {
    id: LANDING_WIDGET_IDS.pricingTeaser,
    titleKey: 'landing.widgets.pricingTeaser.title',
    Component: PricingTeaserWidget,
  },
  {
    id: LANDING_WIDGET_IDS.about,
    titleKey: 'landing.widgets.about.title',
    Component: AboutWidget,
  },
  {
    id: LANDING_WIDGET_IDS.stats,
    titleKey: 'landing.widgets.stats.title',
    Component: StatsWidget,
  },
  {
    id: LANDING_WIDGET_IDS.cta,
    titleKey: 'landing.widgets.cta.title',
    Component: CtaWidget,
  },
]

/**
 * Deterministically and idempotently registers all landing widgets in
 * `globalWidgetRegistry`. Replaces the broken `typeof import.meta.glob === 'function'`
 * runtime guard (Vite's `import.meta.glob` is a compile-time macro, never a
 * runtime function property on `import.meta`).
 */
export function registerLandingWidgets(): void {
  for (const descriptor of LANDING_WIDGET_DESCRIPTORS) {
    if (!globalWidgetRegistry.get(descriptor.id)) {
      globalWidgetRegistry.register(descriptor)
    }
  }
}

registerLandingWidgets()

export const DEFAULT_LANDING_GRID_LAYOUT: GridLayout = {
  id: 'landing-v2',
  slots: ['slot-1', 'slot-2', 'slot-3'],
  slotWidgets: {
    'slot-1': LANDING_WIDGET_IDS.heroBanner,
    'slot-2': LANDING_WIDGET_IDS.features,
    'slot-3': LANDING_WIDGET_IDS.pricingTeaser,
  },
  slotSizes: {
    'slot-1': { span: 12, height: 'auto' },
    'slot-2': { span: 12, height: 'auto' },
    'slot-3': { span: 12, height: 'auto' },
  },
}
