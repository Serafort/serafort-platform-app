// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { useAppStore } from '@serafort/platform-store'
import { sandboxService } from '../services/sandbox.service'
import { useSandboxStore } from '../store/sandboxStore'
import { saveTenantInfo } from '../store/storedTenant'
import { SandboxExperience } from './SandboxExperience'
import { memoryStorage, renderWithI18n } from './testUtils'

vi.mock('@serafort/platform-store', async () => {
  const { create } = await import('zustand')
  const useAppStore = create(() => ({ isAuthenticated: false, isLoading: false, signOut: async () => {} }))
  return { API_CONTRACTS: {}, apiClient: { baseURL: '' }, secureTokenManager: {}, useAppStore }
})
// The real probe awaits WebCrypto's native thread, which fake timers cannot advance.
vi.mock('../mcp/identity', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../mcp/identity')>()),
  isEd25519Supported: async () => true,
}))
vi.mock('../services/sandbox.service', () => ({
  sandboxService: { launch: vi.fn(), establishSession: vi.fn(), renewAgent: vi.fn() },
}))

const settle = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(700)
  })

const signedIn = (isAuthenticated: boolean, isLoading = false) =>
  act(() => {
    ;(useAppStore as unknown as { setState: (s: object) => void }).setState({ isAuthenticated, isLoading })
  })

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date'] })
  vi.stubGlobal('localStorage', memoryStorage())
  useSandboxStore.getState().reset()
  void signedIn(false)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('<SandboxExperience/>', () => {
  it('offers the launch card to an anonymous visitor only after sign-in has had time to settle', async () => {
    await renderWithI18n(<SandboxExperience />)
    expect(screen.queryByRole('button', { name: 'Start the demo' })).toBeNull()

    await settle()
    expect(screen.getByRole('button', { name: 'Start the demo' })).toBeTruthy()
  })

  it('does not flash the card at a returning visitor who is signed back in from the cookie', async () => {
    await renderWithI18n(<SandboxExperience />)
    await signedIn(false, true)
    await settle()
    expect(screen.queryByRole('button', { name: 'Start the demo' })).toBeNull()
  })

  it('starts a sandbox on click, never on its own', async () => {
    vi.mocked(sandboxService.launch).mockRejectedValue({ status: 429 })
    await renderWithI18n(<SandboxExperience />)
    await settle()
    expect(sandboxService.launch).not.toHaveBeenCalled()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Start the demo' }))
    })

    expect(sandboxService.launch).toHaveBeenCalledOnce()
    expect(screen.getByText(/Too many sandboxes were started from your network/)).toBeTruthy()
  })

  it('brings the banner and the tour back after a reload, from the stored expiry', async () => {
    saveTenantInfo({ expiresAt: new Date(Date.now() + 2 * 3600_000).toISOString(), organizationName: 'Sandbox RELOAD01' })
    await renderWithI18n(<SandboxExperience />)
    await signedIn(true)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(screen.getByText('Sandbox RELOAD01')).toBeTruthy()
    expect(screen.getByTestId('sandbox-countdown').textContent).toBe('2h 00m left')
    expect(screen.getByRole('tab', { name: 'Missions' })).toBeTruthy()
  })

  it('shows nothing to a signed-in user who has no sandbox', async () => {
    const { container } = await renderWithI18n(<SandboxExperience />)
    await signedIn(true)
    await settle()
    expect(container.textContent).toBe('')
  })

  it('forgets the sandbox and offers a new one when the session ends', async () => {
    saveTenantInfo({ expiresAt: new Date(Date.now() + 3600_000).toISOString(), organizationName: 'Sandbox GONE0001' })
    await renderWithI18n(<SandboxExperience />)
    await signedIn(true)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(screen.getByText('Sandbox GONE0001')).toBeTruthy()

    await signedIn(false)
    await settle()

    expect(useSandboxStore.getState().status).toBe('idle')
    expect(screen.queryByText('Sandbox GONE0001')).toBeNull()
    expect(screen.getByRole('button', { name: 'Start the demo' })).toBeTruthy()
  })
})
