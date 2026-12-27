// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18next from 'i18next'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { globalWidgetRegistry } from '@serafort/theme'
import { WidgetCanvas } from '@serafort/layout'
import { useAppStore } from '@serafort/platform-store'
import { AppPaths, type GridLayout } from '@serafort/shared-types'
import { LayoutEngineProvider } from '@serafort/platform-core'
import { landingRouteConfig } from '../../routes/routes'
import Home from '../../screens/Home'
import {
  HeroBannerWidget,
  FeaturesWidget,
  PricingTeaserWidget,
  AboutWidget,
  StatsWidget,
  CtaWidget,
  LANDING_WIDGET_IDS,
  DEFAULT_LANDING_GRID_LAYOUT,
  registerLandingWidgets,
} from '../index'

const i18n = i18next.createInstance()
void i18n.init({ lng: 'en', resources: { en: { translation: {} } } })
const theme = createTheme({
  palette: {
    mode: 'dark',
    // Mirror the real Serafort dark theme where secondary.main === background.paper
    secondary: { main: '#032457' },
    background: { default: '#031433', paper: '#032457' },
  },
})

const renderWithProviders = (node: React.ReactElement) =>
  render(
    <I18nextProvider i18n={i18n}>
      <ThemeProvider theme={theme}>
        <MemoryRouter>{node}</MemoryRouter>
      </ThemeProvider>
    </I18nextProvider>,
  )

describe('Landing widgets & WidgetCanvas integration', () => {
  afterEach(() => {
    cleanup()
  })

  it('registers all 6 landing widgets in globalWidgetRegistry deterministically', () => {
    registerLandingWidgets()
    for (const widgetId of Object.values(LANDING_WIDGET_IDS)) {
      const descriptor = globalWidgetRegistry.get(widgetId)
      expect(descriptor, `expected ${widgetId} to be registered`).toBeDefined()
      expect(descriptor?.Component).toBeDefined()
    }
  })

  it('renders all 3 default landing widgets inside WidgetCanvas with zero empty slots', async () => {
    registerLandingWidgets()
    useAppStore.getState().resetLayout('landing', DEFAULT_LANDING_GRID_LAYOUT)

    renderWithProviders(
      <WidgetCanvas
        pageId='landing'
        mode='classic'
        defaultLayout={DEFAULT_LANDING_GRID_LAYOUT}
      />,
    )

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          name: 'One Identity Plane for Humans, AI Agents & Doors',
        }),
      ).toBeTruthy()
    })

    expect(screen.queryByText(/Empty Slot/i)).toBeNull()
    expect(screen.getByRole('heading', { name: 'Kernel-Level PostgreSQL RLS' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Predictable zero-trust pricing.' })).toBeTruthy()
  })

  it('keeps privacyPolicy and termsOfService on public layout without navbar variant', () => {
    const privacy = landingRouteConfig.find((r) => r.path === AppPaths.landing.privacyPolicy)
    const terms = landingRouteConfig.find((r) => r.path === AppPaths.landing.termsOfService)

    expect(privacy?.layout).toBe('public')
    expect(privacy?.variant).toBeUndefined()
    expect(terms?.layout).toBe('public')
    expect(terms?.variant).toBeUndefined()
  })

  it('renders HeroBannerWidget headline and interactive MCP Approval Gate transitions', () => {
    renderWithProviders(<HeroBannerWidget />)

    expect(
      screen.getByRole('heading', {
        name: 'One Identity Plane for Humans, AI Agents & Doors',
      }),
    ).toBeTruthy()
    expect(screen.getByText('Pending Passkey')).toBeTruthy()

    // Approve transition
    fireEvent.click(screen.getByRole('button', { name: 'Approve with Passkey' }))
    expect(screen.getByText('Passkey Approved')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reset Simulation' })).toBeTruthy()

    // Reset transition
    fireEvent.click(screen.getByRole('button', { name: 'Reset Simulation' }))
    expect(screen.getByText('Pending Passkey')).toBeTruthy()

    // Deny transition
    fireEvent.click(screen.getByRole('button', { name: 'Deny' }))
    expect(screen.getByText('Gate Denied')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reset Simulation' })).toBeTruthy()
  })

  it('renders all 5 Bento cards in FeaturesWidget', () => {
    renderWithProviders(<FeaturesWidget />)

    expect(screen.getByRole('heading', { name: 'Kernel-Level PostgreSQL RLS' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: '4-Tier AI Agent Control Plane' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Enterprise SSO, SCIM & Passkeys' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'On-Chain Audit Anchor' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Edge NFC Physical Badges' })).toBeTruthy()
  })

  it('renders Developer, Growth, and Enterprise tiers in PricingTeaserWidget', () => {
    renderWithProviders(<PricingTeaserWidget />)

    expect(screen.getByRole('heading', { name: 'Developer' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Growth' })).toBeTruthy()
    expect(screen.getByText('Most Popular')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Enterprise' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /compare full security matrix/i })).toBeTruthy()
  })

  it('configures DEFAULT_LANDING_GRID_LAYOUT as landing-v2 with auto heights and valid widget IDs', () => {
    const validIds = new Set<string>(Object.values(LANDING_WIDGET_IDS))

    expect(DEFAULT_LANDING_GRID_LAYOUT.id).toBe('landing-v2')
    expect(DEFAULT_LANDING_GRID_LAYOUT.slots).toEqual(['slot-1', 'slot-2', 'slot-3'])

    for (const slotId of DEFAULT_LANDING_GRID_LAYOUT.slots) {
      const widgetId = DEFAULT_LANDING_GRID_LAYOUT.slotWidgets[slotId]
      expect(typeof widgetId).toBe('string')
      expect(validIds.has(widgetId as string)).toBe(true)
      expect(DEFAULT_LANDING_GRID_LAYOUT.slotSizes?.[slotId]).toEqual({
        span: 12,
        height: 'auto',
      })
    }
  })

  it('renders AboutWidget, StatsWidget, and CtaWidget cleanly', () => {
    const { unmount: u1 } = renderWithProviders(<AboutWidget />)
    expect(
      screen.getByText('Zero-Trust Identity Engineered for Modern Infrastructure'),
    ).toBeTruthy()
    expect(screen.getByText('Kernel-Level Isolation')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Explore features' })).toBeTruthy()
    u1()

    const { unmount: u2 } = renderWithProviders(<StatsWidget />)
    expect(screen.getByText('Control Plane Telemetry')).toBeTruthy()
    expect(screen.getByText('0.12ms')).toBeTruthy()
    expect(screen.getByText('99.99%')).toBeTruthy()
    expect(screen.getByText('60s')).toBeTruthy()
    u2()

    renderWithProviders(<CtaWidget />)
    expect(screen.getByRole('heading', { name: 'Ready to get started?' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Create an account' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'See pricing' })).toBeTruthy()
  })

  it('upgrades stale v1 landing layout to landing-v2 on Home mount', async () => {
    const staleV1Layout: GridLayout = {
      slots: ['slot-1'],
      slotWidgets: { 'slot-1': LANDING_WIDGET_IDS.about },
    }
    useAppStore.getState().resetLayout('landing', staleV1Layout)

    renderWithProviders(
      <LayoutEngineProvider>
        <Home />
      </LayoutEngineProvider>,
    )

    await waitFor(() => {
      const stored = useAppStore.getState().layouts.landing
      expect(stored?.id).toBe('landing-v2')
      expect(stored?.slots).toEqual(['slot-1', 'slot-2', 'slot-3'])
    })
  })

  it('preserves a customized landing-v2 layout on Home mount', async () => {
    const customV2Layout: GridLayout = {
      id: 'landing-v2',
      slots: ['slot-1', 'slot-2'],
      slotWidgets: {
        'slot-1': LANDING_WIDGET_IDS.about,
        'slot-2': LANDING_WIDGET_IDS.stats,
      },
      slotSizes: {
        'slot-1': { span: 8, height: 'auto' },
        'slot-2': { span: 4, height: 'auto' },
      },
    }
    useAppStore.getState().resetLayout('landing', customV2Layout)

    renderWithProviders(
      <LayoutEngineProvider>
        <Home />
      </LayoutEngineProvider>,
    )

    await waitFor(() => {
      const stored = useAppStore.getState().layouts.landing
      expect(stored?.id).toBe('landing-v2')
      expect(stored?.slots).toEqual(['slot-1', 'slot-2'])
      expect(stored?.slotWidgets['slot-1']).toBe(LANDING_WIDGET_IDS.about)
      expect(stored?.slotWidgets['slot-2']).toBe(LANDING_WIDGET_IDS.stats)
    })
  })
})
