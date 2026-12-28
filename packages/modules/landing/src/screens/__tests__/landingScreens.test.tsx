// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18next from 'i18next'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { contactService } from '@serafort/auth-contracts'
import { PricingTeaserWidget } from '../../widgets/PricingTeaserWidget'
import { Pricing } from '../Pricing'
import { FeatureComparison } from '../FeatureComparison'
import { AboutUs } from '../AboutUs'
import ContactUs from '../ContactUs'
import PrivacyPolicy from '../PrivacyPolicy'
import TermsOfService from '../TermsOfService'
import DataProcessingAddendum from '../DataProcessingAddendum'

const i18n = i18next.createInstance()
void i18n.init({ lng: 'en', resources: { en: { translation: {} } } })
const theme = createTheme({
  palette: {
    mode: 'dark',
    secondary: { main: '#032457' },
    background: { default: '#031433', paper: '#032457' },
  },
})

const renderWithProviders = (node: React.ReactElement, initialEntries: string[] = ['/']) =>
  render(
    <I18nextProvider i18n={i18n}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={initialEntries}>{node}</MemoryRouter>
      </ThemeProvider>
    </I18nextProvider>,
  )

describe('Landing screens modularity & cross-screen coherence', () => {
  afterEach(() => {
    cleanup()
  })

  it('keeps pricing identical between Home PricingTeaserWidget and Pricing screen', () => {
    const { unmount } = renderWithProviders(<PricingTeaserWidget />)

    expect(screen.getByRole('heading', { name: 'Developer' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Growth' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Enterprise' })).toBeTruthy()
    expect(screen.getByText('$0')).toBeTruthy()
    expect(screen.getByText('$149')).toBeTruthy()
    expect(screen.getByText('Custom')).toBeTruthy()
    unmount()

    renderWithProviders(<Pricing />)
    expect(screen.getByRole('heading', { name: 'Developer' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Growth' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Enterprise' })).toBeTruthy()
    expect(screen.getByText('$0')).toBeTruthy()
    expect(screen.getByText('$149')).toBeTruthy()
    expect(screen.getByText('Custom')).toBeTruthy()

    // Toggle to annual billing (20% discount on Growth -> $119)
    fireEvent.click(screen.getByRole('button', { name: 'Annual billing' }))
    expect(screen.getByText('$119')).toBeTruthy()
    expect(screen.getByText(/billed annually · save 20%/i)).toBeTruthy()
  })

  it('renders FeatureComparison with deep-link anchors and highlights active hash section', () => {
    const { container } = renderWithProviders(<FeatureComparison />, ['/features#mcp'])

    expect(screen.getByRole('heading', { name: 'Compare every zero-trust capability.' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'PostgreSQL RLS' }).getAttribute('href')).toBe('/features#rls')
    expect(screen.getByRole('link', { name: 'MCP Agent Gates' }).getAttribute('href')).toBe('/features#mcp')
    expect(screen.getByRole('link', { name: 'Passkeys & SSO' }).getAttribute('href')).toBe('/features#identity')
    expect(screen.getByRole('link', { name: 'Audit & Compliance' }).getAttribute('href')).toBe('/features#audit')
    expect(container.querySelector('#mcp')?.getAttribute('data-active')).toBe('true')
    expect(container.querySelector('#rls')?.getAttribute('data-active')).toBe('false')
    expect(container.textContent).not.toMatch(/Job Listings|Upload Resume/i)
  })

  it('renders AboutUs with telemetry & monogram avatars and zero external images', () => {
    const { container } = renderWithProviders(<AboutUs />)

    expect(screen.getByRole('heading', { name: 'Our Mission' })).toBeTruthy()
    expect(screen.getByText('0.12ms')).toBeTruthy()
    expect(screen.getByText('4-Tier')).toBeTruthy()
    expect(screen.getByText('Amine Mansouri')).toBeTruthy()
    expect(container.querySelectorAll('img').length).toBe(0)
  })

  it('renders ContactUs with topic routing (?topic=soc2), updates subject on pill click, and validates inline fields', () => {
    const { container } = renderWithProviders(<ContactUs />, ['/contact?topic=soc2'])

    expect(screen.getByText('sales@serafort.com')).toBeTruthy()
    expect(screen.getByText('security@serafort.com')).toBeTruthy()
    expect(container.textContent).not.toMatch(/mascayiti\.com/i)

    const subjectInput = screen.getByLabelText(/subject/i) as HTMLInputElement
    expect(subjectInput.value).toBe('SOC 2 Type II Audit Report Request')
    expect(screen.getByText('Mutual NDA')).toBeTruthy()

    // Switching topic updates default subject
    fireEvent.click(screen.getByRole('button', { name: 'Technical Support' }))
    expect(subjectInput.value).toBe('Technical Support Request')

    // Submitting empty form shows summary alert + per-field errors
    fireEvent.click(screen.getByRole('button', { name: /send message/i }))
    expect(screen.getByRole('alert').textContent).toMatch(/fill in all required fields/i)
    expect(screen.getByText('Full name is required.')).toBeTruthy()
    expect(screen.getByText('Work email is required.')).toBeTruthy()
    expect(screen.getByText('Message is required.')).toBeTruthy()

    // Clearing inline error on typing & validating malformed email
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Alex Morgan' } })
    expect(screen.queryByText('Full name is required.')).toBeNull()

    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'a@b.' } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'Need SOC 2 PDF.' } })
    fireEvent.click(screen.getByRole('button', { name: /send message/i }))
    expect(screen.getByText('Please enter a valid email address.')).toBeTruthy()
  }, 15000)

  it('submits ContactUs form successfully with org & topic metadata and moves focus to confirmation', async () => {
    const spy = vi.spyOn(contactService, 'submitContactMessage').mockResolvedValueOnce({
      data: { success: true },
    } as Awaited<ReturnType<typeof contactService.submitContactMessage>>)

    renderWithProviders(<ContactUs />, ['/contact?topic=soc2'])

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Alex Morgan' } })
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'alex@acme.com' } })
    fireEvent.change(screen.getByLabelText(/organization/i), { target: { value: 'Acme Corp' } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'Please send NDA link.' } })

    fireEvent.click(screen.getByRole('button', { name: /send message/i }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Inquiry Received' })).toBeTruthy()
    })

    expect(spy).toHaveBeenCalledWith({
      fullName: 'Alex Morgan',
      email: 'alex@acme.com',
      subject: 'SOC 2 Type II Audit Report Request',
      message: 'Organization: Acme Corp\nTopic: SOC 2 Type II Report\n\nPlease send NDA link.',
    })
    expect(document.activeElement?.textContent).toMatch(/Inquiry Received/i)
    spy.mockRestore()
  })

  it('displays an error alert when ContactUs API submission fails', async () => {
    const spy = vi
      .spyOn(contactService, 'submitContactMessage')
      .mockRejectedValueOnce(new Error('Network unavailable'))

    renderWithProviders(<ContactUs />, ['/contact?topic=sales'])

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Alex Morgan' } })
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'alex@acme.com' } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'Enterprise inquiry.' } })

    fireEvent.click(screen.getByRole('button', { name: /send message/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toMatch(/Network unavailable/i)
    })
    spy.mockRestore()
  })

  it('renders PrivacyPolicy with Serafort legal copy', () => {
    const { container } = renderWithProviders(<PrivacyPolicy />)
    expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeTruthy()
    expect(screen.getByText('privacy@serafort.com')).toBeTruthy()
    expect(container.textContent).not.toMatch(/Job Application Tracker|jobtracker\.com/i)
  })

  it('renders TermsOfService with Serafort legal copy', () => {
    const { container } = renderWithProviders(<TermsOfService />)
    expect(screen.getByRole('heading', { name: 'Terms of Service' })).toBeTruthy()
    expect(screen.getByText('legal@serafort.com')).toBeTruthy()
    expect(container.textContent).not.toMatch(/Job Application Tracker|jobtracker\.com/i)
  })

  it('renders DataProcessingAddendum with GDPR Article 28 clauses', () => {
    const { container } = renderWithProviders(<DataProcessingAddendum />)
    expect(screen.getByRole('heading', { name: 'Data Processing Addendum (DPA)' })).toBeTruthy()
    expect(container.textContent).toMatch(/Article 28/i)
    expect(screen.getByText('privacy@serafort.com')).toBeTruthy()
  })
})
