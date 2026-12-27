// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18next from 'i18next'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { AppPaths } from '@serafort/shared-types'
import {
  ShellAdapterProvider,
  DEFAULT_SHELL_ADAPTER,
  PublicLayout,
  PublicNavbar,
  GuestNavbar,
  Footer,
  WidgetCanvas,
  type ShellAdapter,
} from '../index'

const i18n = i18next.createInstance()
void i18n.init({ lng: 'en', resources: { en: { translation: {} } } })
const theme = createTheme({ palette: { mode: 'dark' } })

const publicAdapter: ShellAdapter = {
  ...DEFAULT_SHELL_ADAPTER,
  getNavItems: (variant) =>
    variant === 'public'
      ? [
          { id: 'nav-home', label: 'Home', path: AppPaths.landing.home, variant: ['public'] },
          {
            id: 'guest-features',
            label: 'Features',
            path: AppPaths.landing.features,
            variant: ['public'],
          },
          {
            id: 'guest-pricing',
            label: 'Pricing',
            path: AppPaths.landing.pricing,
            variant: ['public'],
          },
          {
            id: 'guest-about',
            label: 'About',
            path: AppPaths.landing.about,
            variant: ['public'],
          },
          {
            id: 'guest-contact',
            label: 'Contact',
            path: AppPaths.landing.contact,
            variant: ['public'],
          },
        ]
      : [],
  getSearchItems: () => [
    { id: 's-features', name: 'Features', url: AppPaths.landing.features, section: 'Pages' },
  ],
}

const renderWithProviders = (node: React.ReactElement, adapter: ShellAdapter = publicAdapter) =>
  render(
    <I18nextProvider i18n={i18n}>
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <ShellAdapterProvider adapter={adapter}>{node}</ShellAdapterProvider>
        </MemoryRouter>
      </ThemeProvider>
    </I18nextProvider>,
  )

describe('PublicLayout, PublicNavbar, GuestNavbar, and Footer', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders single header, main#main-content, and footer landmarks', () => {
    const { container } = renderWithProviders(
      <PublicLayout header={<PublicNavbar />} footer={<Footer />}>
        <div>Landing Canvas Body</div>
      </PublicLayout>,
    )

    expect(container.querySelectorAll('header').length).toBe(1)
    expect(container.querySelectorAll('main').length).toBe(1)
    expect(container.querySelector('main')?.id).toBe('main-content')
    expect(container.querySelectorAll('footer').length).toBe(1)
    expect(screen.getByText('Landing Canvas Body')).toBeTruthy()
  })

  it('renders PublicNavbar brand, dynamic nav links, Ctrl+K search pill, and auth buttons', () => {
    renderWithProviders(<PublicNavbar />)

    expect(screen.getByRole('link', { name: /serafort/i })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Features' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Pricing' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'About' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Contact' })).toBeTruthy()
    expect(
      screen.getAllByRole('button', { name: /search documentation and commands/i }),
    ).toHaveLength(2)
    expect(screen.getByText('Ctrl+K')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Get Started' })).toBeTruthy()
  })

  it('renders GuestNavbar authenticated state cleanly outside VerticalNavProvider', () => {
    const authAdapter: ShellAdapter = {
      ...publicAdapter,
      auth: {
        user: { firstName: 'Ada', email: 'ada@serafort.dev' },
        isAuthenticated: true,
        isAdmin: false,
        signOut: () => {},
      },
    }

    renderWithProviders(<GuestNavbar />, authAdapter)

    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeTruthy()
    expect(screen.getByText('Ada')).toBeTruthy()
  })

  it('renders structured 4-column Footer with legal router links', () => {
    renderWithProviders(<Footer />)

    expect(screen.getByRole('heading', { name: 'Product' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Company' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Legal' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'PostgreSQL RLS' }).getAttribute('href')).toBe(
      `${AppPaths.landing.features}#rls`,
    )
    expect(screen.getByRole('link', { name: 'MCP Agent Gates' }).getAttribute('href')).toBe(
      `${AppPaths.landing.features}#mcp`,
    )
    expect(screen.getByRole('link', { name: 'Passkeys & SSO' }).getAttribute('href')).toBe(
      `${AppPaths.landing.features}#identity`,
    )
    expect(screen.getByRole('link', { name: 'Contact Sales' }).getAttribute('href')).toBe(
      `${AppPaths.landing.contact}?topic=sales`,
    )
    expect(screen.getByRole('link', { name: 'Trust & Security' }).getAttribute('href')).toBe(
      `${AppPaths.landing.features}#audit`,
    )
    expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe(
      AppPaths.landing.privacyPolicy,
    )
    expect(screen.getByRole('link', { name: 'Terms of Service' }).getAttribute('href')).toBe(
      AppPaths.landing.termsOfService,
    )
    expect(
      screen.getByRole('link', { name: 'Data Processing Addendum' }).getAttribute('href'),
    ).toBe(AppPaths.landing.dpa)
    expect(screen.getByRole('link', { name: 'SOC 2 Report' }).getAttribute('href')).toBe(
      `${AppPaths.landing.contact}?topic=soc2`,
    )
    expect(screen.queryByRole('link', { name: /system status/i })).toBeNull()
  })

  it('uses minmax(0, 1fr) grid tracks in WidgetCanvas to prevent horizontal overflow', () => {
    const { container } = renderWithProviders(
      <WidgetCanvas
        pageId='responsive-test'
        mode='classic'
        defaultLayout={{
          id: 'responsive-test-v1',
          slots: ['slot-1'],
          slotWidgets: { 'slot-1': '' },
          slotSizes: { 'slot-1': { span: 12, height: 'auto' } },
        }}
      />,
    )

    const gridEl = container.firstElementChild as HTMLElement | null
    expect(gridEl).toBeTruthy()
    const computed = gridEl ? window.getComputedStyle(gridEl).gridTemplateColumns : ''
    expect(computed).toContain('minmax(0, 1fr)')
  })
})
