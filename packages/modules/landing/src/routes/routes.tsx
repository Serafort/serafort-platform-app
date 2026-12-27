import React from 'react'
import { Route, type RoutesProps } from 'react-router-dom'
import type { ModuleRouteConfig } from '@serafort/shared-types'
import { LayoutRouteWrapper } from '@serafort/layout'
import { LandingPath } from './path'

const Home = React.lazy(() => import('../screens/Home'))
const FeatureComparison = React.lazy(() => import('../screens/FeatureComparison'))
const PrivacyPolicy = React.lazy(() => import('../screens/PrivacyPolicy'))
const TermsOfService = React.lazy(() => import('../screens/TermsOfService'))
const DataProcessingAddendum = React.lazy(() => import('../screens/DataProcessingAddendum'))
const ContactUs = React.lazy(() => import('../screens/ContactUs'))
const AboutUs = React.lazy(() => import('../screens/AboutUs'))
const Pricing = React.lazy(() => import('../screens/Pricing'))

export const landingRouteConfig: ModuleRouteConfig[] = [
  {
    path: LandingPath.home,
    id: 'nav-home',
    element: <Home />,
    label: 'landing.home',
    layout: 'public',
    variant: ['public'],
    guestOnly: true,
  },
  {
    path: LandingPath.features,
    id: 'guest-features',
    element: <FeatureComparison />,
    label: 'landing.features',
    layout: 'public',
    variant: ['public'],
  },
  {
    path: LandingPath.privacyPolicy,
    element: <PrivacyPolicy />,
    label: 'landing.privacyPolicy',
    layout: 'public',
  },
  {
    path: LandingPath.termsOfService,
    element: <TermsOfService />,
    label: 'landing.termsOfService',
    layout: 'public',
  },
  {
    path: LandingPath.dpa,
    element: <DataProcessingAddendum />,
    label: 'footer.links.dpa',
    layout: 'public',
  },
  {
    path: LandingPath.contact,
    id: 'guest-contact',
    element: <ContactUs />,
    label: 'landing.contact',
    layout: 'public',
    variant: ['public'],
  },
  {
    path: LandingPath.about,
    id: 'guest-about',
    element: <AboutUs />,
    label: 'landing.about',
    layout: 'public',
    variant: ['public'],
  },
  {
    path: LandingPath.pricing,
    id: 'guest-pricing',
    element: <Pricing />,
    label: 'landing.pricing',
    layout: 'public',
    variant: ['public'],
  },
]

/**
 * Route component for standalone or sub-router rendering of Landing module routes.
 * Wrapped with LayoutRouteWrapper to respect route layout intent.
 */
export const landingRoutes: React.FC<RoutesProps> = () => (
  <>
    {landingRouteConfig.map((route) => (
      <Route
        key={route.path}
        path={route.path}
        element={
          <LayoutRouteWrapper layout={route.layout || 'public'}>{route.element}</LayoutRouteWrapper>
        }
      />
    ))}
  </>
)

export const LandingRoutes = landingRoutes
export default landingRoutes
