// @vitest-environment jsdom
import { StrictMode } from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor, fireEvent, act } from '@testing-library/react'

// ── Mocks ─────────────────────────────────────────────────────────────────────

let routeParams: Record<string, string | undefined> = {}
let search = ''
const mockNavigate = vi.fn()

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => routeParams,
  useSearchParams: () => [new URLSearchParams(search)],
  useLocation: () => ({ pathname: '/auth/verify-email', search }),
}))

// `t` must be referentially stable: it is an effect dependency.
const stableT = (_key: string, fallback?: string | { count?: number; defaultValue?: string }) => {
  if (fallback && typeof fallback === 'object') {
    return (fallback.defaultValue ?? _key).replace('{{count}}', String(fallback.count ?? ''))
  }
  return fallback ?? _key
}
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: stableT }),
}))

vi.mock('@serafort/platform-core', () => ({}))

// The shared auth chrome pulls in the settings store; the behaviour under test
// is which request the screen sends, not how it is laid out.
vi.mock('../../../components/shared/auth', async () => ({
  // The real resend button, so the in-flight / cooldown disabling is what is under test.
  AuthResendButton: (await import('../../../components/shared/auth/AuthResendButton')).default,
  AuthPageLayout: ({ children }: any) => <div>{children}</div>,
  AuthCard: ({ children }: any) => <div>{children}</div>,
  AuthCardHeader: ({ title, subtitle }: any) => (
    <div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  ),
  AuthBackLink: ({ label }: any) => <span>{label}</span>,
  AuthActionButton: ({ label }: any) => <button>{label}</button>,
}))

vi.mock('./RegistrationSuccess', () => ({
  default: () => <div data-testid='registration-success' />,
}))

const mockVerifyEmail = vi.fn()
const mockVerifyEmailToken = vi.fn()
const mockResendByToken = vi.fn()
vi.mock('../../../services/auth.service', () => ({
  default: {
    verifyEmail: (...args: unknown[]) => mockVerifyEmail(...args),
    verifyEmailToken: (...args: unknown[]) => mockVerifyEmailToken(...args),
    resendVerificationByToken: (...args: unknown[]) => mockResendByToken(...args),
  },
}))

import EmailVerificationScreen from './EmailVerificationScreen'

beforeEach(() => {
  vi.clearAllMocks()
  routeParams = {}
  search = ''
  mockVerifyEmail.mockResolvedValue({ status: 200, data: { success: true } })
  mockVerifyEmailToken.mockResolvedValue({ status: 200, data: { success: true } })
  mockResendByToken.mockResolvedValue({ status: 200, data: { success: true } })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** What apiClient throws for a non-2xx answer: the parsed body sits on `response.data`. */
const httpError = (status: number, data: Record<string, unknown>) =>
  Object.assign(new Error(String(data.message)), { response: { status, data } })

const outdatedLinkError = () =>
  httpError(403, {
    success: false,
    code: 'VERIFICATION_LINK_OUTDATED',
    message: 'This verification link is outdated. Request a new one.',
  })

describe('EmailVerificationScreen', () => {
  it('verifies a token-only link with the token alone (no address anywhere)', async () => {
    search = '?token=opaque-token-value'

    render(<EmailVerificationScreen />)

    await waitFor(() => expect(mockVerifyEmailToken).toHaveBeenCalledTimes(1))
    expect(mockVerifyEmailToken).toHaveBeenCalledWith('opaque-token-value')
    expect(mockVerifyEmail).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.getByTestId('registration-success')).toBeTruthy())
  })

  it('strips the token from the address bar with a replace navigation yet still posts it', async () => {
    search = '?token=opaque-token-value'

    render(<EmailVerificationScreen />)

    await waitFor(() => expect(mockVerifyEmailToken).toHaveBeenCalledWith('opaque-token-value'))
    expect(mockNavigate).toHaveBeenCalledWith('/auth/verify-email', { replace: true })
    for (const call of mockNavigate.mock.calls) {
      expect(JSON.stringify(call)).not.toContain('opaque-token-value')
    }
  })

  it('keeps the token across StrictMode double effects', async () => {
    search = '?token=opaque-token-value'

    render(
      <StrictMode>
        <EmailVerificationScreen />
      </StrictMode>,
    )

    await waitFor(() => expect(mockVerifyEmailToken).toHaveBeenCalled())
    for (const call of mockVerifyEmailToken.mock.calls) {
      expect(call).toEqual(['opaque-token-value'])
    }
    expect(mockNavigate).toHaveBeenCalledWith('/auth/verify-email', { replace: true })
  })

  it('sets a no-referrer policy while mounted and removes it on unmount', async () => {
    search = '?token=opaque-token-value'

    const { unmount } = render(<EmailVerificationScreen />)
    await waitFor(() => expect(mockVerifyEmailToken).toHaveBeenCalled())
    expect(document.head.querySelector('meta[name="referrer"]')?.getAttribute('content')).toBe(
      'no-referrer',
    )

    unmount()
    expect(document.head.querySelector('meta[name="referrer"]')).toBeNull()
  })

  it('still verifies a deprecated signed link by forwarding its query string verbatim', async () => {
    routeParams = { email: 'old%40example.com' }
    search = '?email=old%40example.com&expires=1&signature=abc'

    render(<EmailVerificationScreen />)

    await waitFor(() => expect(mockVerifyEmail).toHaveBeenCalledTimes(1))
    expect(mockVerifyEmail).toHaveBeenCalledWith(search)
    expect(mockVerifyEmailToken).not.toHaveBeenCalled()
  })

  it('shows the invalid-link state when neither a token nor a signed link is present', async () => {
    render(<EmailVerificationScreen />)

    await waitFor(() =>
      expect(screen.getAllByText('Invalid verification link.').length).toBeGreaterThan(0),
    )
    expect(mockVerifyEmail).not.toHaveBeenCalled()
    expect(mockVerifyEmailToken).not.toHaveBeenCalled()
  })
})

describe('EmailVerificationScreen - outdated link', () => {
  beforeEach(() => {
    search = '?token=old-link-token'
    mockVerifyEmailToken.mockRejectedValue(outdatedLinkError())
  })

  it('shows a distinct outdated state with a resend action instead of the dead-end failure', async () => {
    render(<EmailVerificationScreen />)

    await waitFor(() => expect(screen.getByText('This link is outdated')).toBeTruthy())
    expect(screen.getByRole('button', { name: 'Resend verification email' })).toBeTruthy()
    expect(screen.queryByText('Verification failed')).toBeNull()
    expect(mockResendByToken).not.toHaveBeenCalled()
  })

  it('one click resends with the in-memory token only, then cools down', async () => {
    render(<EmailVerificationScreen />)
    const button = await screen.findByRole('button', { name: 'Resend verification email' })

    fireEvent.click(button)

    await waitFor(() => expect(mockResendByToken).toHaveBeenCalledTimes(1))
    expect(mockResendByToken).toHaveBeenCalledWith('old-link-token')
    await waitFor(() =>
      expect(screen.getByText('A new verification link has been sent to your email.')).toBeTruthy(),
    )

    const cooling = await screen.findByRole('button', { name: 'Resend in 60s' })
    expect((cooling as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(cooling)
    expect(mockResendByToken).toHaveBeenCalledTimes(1)

    // No address and no token in any navigation.
    for (const call of mockNavigate.mock.calls) {
      expect(JSON.stringify(call)).not.toContain('old-link-token')
    }
  })

  it('re-enables the resend action once the cooldown has elapsed', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    render(<EmailVerificationScreen />)
    fireEvent.click(await screen.findByRole('button', { name: 'Resend verification email' }))
    await screen.findByRole('button', { name: 'Resend in 60s' })

    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    const again = await screen.findByRole('button', { name: 'Resend verification email' })
    expect((again as HTMLButtonElement).disabled).toBe(false)
  })

  it('reports a failed resend without starting a cooldown', async () => {
    mockResendByToken.mockRejectedValue(httpError(429, { message: 'Too many requests' }))
    render(<EmailVerificationScreen />)

    fireEvent.click(await screen.findByRole('button', { name: 'Resend verification email' }))

    await waitFor(() =>
      expect(screen.getByText('Failed to send new link. Please try again later.')).toBeTruthy(),
    )
    const retry = screen.getByRole('button', { name: 'Resend verification email' })
    expect((retry as HTMLButtonElement).disabled).toBe(false)
  })

  it('keeps the plain failure screen for every other refusal (no resend, nothing learned)', async () => {
    mockVerifyEmailToken.mockRejectedValue(
      httpError(403, { success: false, code: 'LINK_EXPIRED', message: 'Link is invalid' }),
    )
    render(<EmailVerificationScreen />)

    await waitFor(() => expect(screen.getByText('Verification failed')).toBeTruthy())
    expect(screen.queryByText('This link is outdated')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Resend verification email' })).toBeNull()
  })

  it('ignores the outdated code on a deprecated signed link (no token to resend with)', async () => {
    routeParams = { email: 'old%40example.com' }
    search = '?email=old%40example.com&expires=1&signature=abc'
    mockVerifyEmail.mockRejectedValue(outdatedLinkError())
    render(<EmailVerificationScreen />)

    await waitFor(() => expect(screen.getByText('Verification failed')).toBeTruthy())
    expect(screen.queryByRole('button', { name: 'Resend verification email' })).toBeNull()
  })
})
