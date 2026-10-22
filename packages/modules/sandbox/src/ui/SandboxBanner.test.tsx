// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { useSandboxStore } from '../store/sandboxStore'
import { SandboxBanner } from './SandboxBanner'
import { createTestI18n, renderWithI18n } from './testUtils'

const signOut = vi.fn(async () => {})

vi.mock('@serafort/platform-store', () => ({
  API_CONTRACTS: {},
  apiClient: { baseURL: '' },
  secureTokenManager: {},
  useAppStore: Object.assign(vi.fn(), { getState: () => ({ signOut }) }),
}))
vi.mock('../services/sandbox.service', () => ({
  sandboxService: { launch: vi.fn(), establishSession: vi.fn(), renewAgent: vi.fn() },
}))

const START = Date.parse('2030-06-01T10:00:00.000Z')
const countdown = () => screen.getByTestId('sandbox-countdown').textContent

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date'] })
  vi.setSystemTime(START)
  useSandboxStore.getState().reset()
  useSandboxStore.setState({
    status: 'ready',
    tenant: {
      expiresAt: new Date(START + (3 * 3600 + 12 * 60) * 1000).toISOString(),
      organizationName: 'Sandbox ABCD1234',
    },
  })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  signOut.mockClear()
})

describe('<SandboxBanner/>', () => {
  it('shows the organization and a countdown that ticks down each minute', async () => {
    await renderWithI18n(<SandboxBanner />)

    expect(screen.getByText('Demo sandbox')).toBeTruthy()
    expect(screen.getByText('Sandbox ABCD1234')).toBeTruthy()
    expect(countdown()).toBe('3h 12m left')

    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(countdown()).toBe('3h 11m left')
  })

  it('counts seconds in the last minutes, then says the sandbox has expired', async () => {
    useSandboxStore.setState({
      tenant: { expiresAt: new Date(START + 65_000).toISOString(), organizationName: 'Sandbox ABCD1234' },
    })
    await renderWithI18n(<SandboxBanner />)
    expect(countdown()).toBe('1m 05s left')

    act(() => {
      vi.advanceTimersByTime(66_000)
    })
    expect(countdown()).toBe('This sandbox has expired')
  })

  it('offers the sign-up link only when the deployment gives one', async () => {
    const { unmount } = await renderWithI18n(<SandboxBanner />)
    expect(screen.queryByRole('link', { name: 'Create a real account' })).toBeNull()
    unmount()

    await renderWithI18n(<SandboxBanner signUpUrl='https://app.example.test/sign-up' />)
    const link = screen.getByRole('link', { name: 'Create a real account' }) as HTMLAnchorElement
    expect(link.href).toBe('https://app.example.test/sign-up')
  })

  it('"New sandbox" signs out and clears the sandbox so the launch card comes back', async () => {
    await renderWithI18n(<SandboxBanner />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'New sandbox' }))
    })

    expect(signOut).toHaveBeenCalledOnce()
    expect(useSandboxStore.getState().status).toBe('idle')
    expect(useSandboxStore.getState().tenant).toBeNull()
  })

  it('renders nothing without a tenant', async () => {
    useSandboxStore.setState({ tenant: null })
    const { container } = await renderWithI18n(<SandboxBanner />)
    expect(container.textContent).toBe('')
  })

  it('reads in French and in Arabic', async () => {
    const fr = await createTestI18n('fr')
    expect(fr.t('banner.remaining', { ns: 'sandbox', time: '3h 12m' })).toBe('Il reste 3h 12m')
    const ar = await createTestI18n('ar')
    expect(ar.t('banner.newSandbox', { ns: 'sandbox' })).toBeTruthy()
  })
})
