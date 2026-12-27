// @vitest-environment jsdom
import { StrictMode } from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// ── Mocks ─────────────────────────────────────────────────────────────────────

let routeParams: Record<string, string | undefined> = {}
let search = ''
const mockNavigate = vi.fn()

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => routeParams,
  useSearchParams: () => [new URLSearchParams(search)],
  useLocation: () => ({ pathname: '/auth/reset-password', search }),
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}))

// `t` must be referentially stable: it is an effect dependency, so a fresh
// function per render would re-run the link verification on every render.
const stableT = (_key: string, fallback?: string) => fallback ?? _key
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: stableT }),
}))

vi.mock('@serafort/platform-core', () => ({
  useAppStore: { getState: () => ({ setUser: vi.fn() }) },
}))

vi.mock('../../components/shared/auth', () => ({
  AuthPageLayout: ({ children }: any) => <div>{children}</div>,
  AuthCard: ({ children }: any) => <div>{children}</div>,
  AuthCardHeader: ({ title }: any) => <h1>{title}</h1>,
  AuthInputLabel: ({ children, htmlFor }: any) => <label htmlFor={htmlFor}>{children}</label>,
  AuthActionButton: ({ label, disabled }: any) => (
    <button type='submit' disabled={disabled}>
      {label}
    </button>
  ),
  AuthTextField: ({ id, value, onChange, onBlur, name }: any) => (
    <input id={id} name={name} value={value ?? ''} onChange={onChange} onBlur={onBlur} />
  ),
  PasswordStrengthMeter: () => null,
}))

vi.mock('../../hooks/useActionLock', () => ({
  useActionLock: () => ({
    isLocked: false,
    executeWithLock: (fn: () => unknown) => fn(),
  }),
}))

const mockMutate = vi.fn()
vi.mock('../../hooks/useAuthQuery', () => ({
  useResetPassword: () => ({ mutate: mockMutate, isPending: false }),
}))

const mockVerifyResetToken = vi.fn()
const mockVerifyResetPassword = vi.fn()
vi.mock('../../services/auth.service', () => ({
  default: {
    verifyResetToken: (...args: unknown[]) => mockVerifyResetToken(...args),
    verifyResetPassword: (...args: unknown[]) => mockVerifyResetPassword(...args),
    handleLoginSuccess: vi.fn(),
  },
}))

import ResetPassword from './ResetPassword'

const STRONG_PASSWORD = 'Str0ng!Passw0rd#2026'

async function submitNewPassword() {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('New password'), STRONG_PASSWORD)
  await user.type(screen.getByLabelText('Confirm password'), STRONG_PASSWORD)
  await user.click(screen.getByRole('button', { name: 'Reset Password' }))
}

beforeEach(() => {
  vi.clearAllMocks()
  routeParams = {}
  search = ''
  mockVerifyResetToken.mockResolvedValue({ status: 200, data: { valid: true } })
  mockVerifyResetPassword.mockResolvedValue({ status: 200, data: { token: 'unused' } })
})

afterEach(() => cleanup())

describe('ResetPassword', () => {
  it('verifies and submits a token-only link without ever sending an email address', async () => {
    search = '?token=opaque-reset-token'

    render(<ResetPassword />)

    await waitFor(() => expect(mockVerifyResetToken).toHaveBeenCalledTimes(1))
    // A token-only link has no address, so none is passed on.
    expect(mockVerifyResetToken).toHaveBeenCalledWith(undefined, 'opaque-reset-token')

    await submitNewPassword()

    await waitFor(() => expect(mockMutate).toHaveBeenCalledTimes(1))
    const { data } = mockMutate.mock.calls[0][0]
    expect(data).toEqual({
      token: 'opaque-reset-token',
      password: STRONG_PASSWORD,
      confirmPassword: STRONG_PASSWORD,
    })
    expect('email' in data).toBe(false)
  })

  it('strips the token from the address bar with a replace navigation yet still submits it', async () => {
    search = '?token=opaque-reset-token'

    render(<ResetPassword />)

    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith('/auth/reset-password', { replace: true }),
    )
    // The destination must not carry the token anywhere.
    for (const call of mockNavigate.mock.calls) {
      expect(JSON.stringify(call)).not.toContain('opaque-reset-token')
    }

    await submitNewPassword()
    await waitFor(() => expect(mockMutate).toHaveBeenCalledTimes(1))
    expect(mockMutate.mock.calls[0][0].data.token).toBe('opaque-reset-token')
  })

  it('keeps the token across StrictMode double effects', async () => {
    search = '?token=opaque-reset-token'

    render(
      <StrictMode>
        <ResetPassword />
      </StrictMode>,
    )

    await waitFor(() => expect(mockVerifyResetToken).toHaveBeenCalled())
    for (const call of mockVerifyResetToken.mock.calls) {
      expect(call).toEqual([undefined, 'opaque-reset-token'])
    }
    expect(mockNavigate).toHaveBeenCalledWith('/auth/reset-password', { replace: true })

    await submitNewPassword()
    await waitFor(() => expect(mockMutate).toHaveBeenCalledTimes(1))
    expect(mockMutate.mock.calls[0][0].data.token).toBe('opaque-reset-token')
  })

  it('does not navigate when the link carries no query string', async () => {
    render(<ResetPassword />)
    await waitFor(() => expect(screen.getByText('Invalid or Expired Link')).toBeTruthy())
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('sets a no-referrer policy while mounted and restores the previous one on unmount', async () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'referrer')
    meta.setAttribute('content', 'strict-origin-when-cross-origin')
    document.head.appendChild(meta)
    search = '?token=opaque-reset-token'

    const { unmount } = render(<ResetPassword />)
    await waitFor(() => expect(mockVerifyResetToken).toHaveBeenCalled())
    expect(meta.getAttribute('content')).toBe('no-referrer')

    unmount()
    expect(meta.getAttribute('content')).toBe('strict-origin-when-cross-origin')
    meta.remove()

    const { unmount: unmount2 } = render(<ResetPassword />)
    expect(document.head.querySelector('meta[name="referrer"]')?.getAttribute('content')).toBe(
      'no-referrer',
    )
    unmount2()
    expect(document.head.querySelector('meta[name="referrer"]')).toBeNull()
  })

  it('still sends the address for a deprecated link that carries it in the path', async () => {
    routeParams = { email: 'Old%40Example.com' }
    search = '?token=legacy-reset-token&signature=sig&expires=1'

    render(<ResetPassword />)

    await waitFor(() => expect(mockVerifyResetToken).toHaveBeenCalledTimes(1))
    expect(mockVerifyResetToken).toHaveBeenCalledWith('old@example.com', 'legacy-reset-token')

    await submitNewPassword()

    await waitFor(() => expect(mockMutate).toHaveBeenCalledTimes(1))
    expect(mockMutate.mock.calls[0][0].data).toMatchObject({
      token: 'legacy-reset-token',
      email: 'old@example.com',
    })
  })

  it('shows the invalid-link state when there is no token', async () => {
    render(<ResetPassword />)

    await waitFor(() => expect(screen.getByText('Invalid or Expired Link')).toBeTruthy())
    expect(mockVerifyResetToken).not.toHaveBeenCalled()
    expect(mockVerifyResetPassword).not.toHaveBeenCalled()
  })
})
