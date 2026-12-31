import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import MySecurity from '../widgets/MySecurity'
import { useDashboardStats, useTenantOverview, usePlatformOverview } from '../hooks/useDashboardData'
import { renderHook } from '@testing-library/react'

const mockGetStats = vi.fn()
const mockGetTenantOverview = vi.fn()
const mockGetPlatformOverview = vi.fn()

vi.mock('@serafort/auth-contracts', () => ({
  dashboardService: {
    getStats: (...args: unknown[]) => mockGetStats(...args),
    getTenantOverview: (...args: unknown[]) => mockGetTenantOverview(...args),
    getPlatformOverview: (...args: unknown[]) => mockGetPlatformOverview(...args),
  },
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    i18n: { language: 'en-US' },
  }),
}))

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(
      QueryClientProvider,
      { client },
      React.createElement(MemoryRouter, null, children),
    )
}

describe('Dashboard widgets & data hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('MySecurity renders loading state initially and shows CTA when MFA is disabled', async () => {
    mockGetStats.mockResolvedValueOnce({
      mfaEnabled: false,
      activeSessions: 2,
      passkeyCount: 1,
      lastLogin: '2026-12-30T12:00:00.000Z',
    })

    render(<MySecurity />, { wrapper: createWrapper() })

    expect(screen.getByText('My security')).toBeTruthy()
    await waitFor(() => {
      expect(screen.getByText('Not set up')).toBeTruthy()
    })
    expect(screen.getByText('2')).toBeTruthy()
    expect(screen.getByText('1')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Set up two-step verification' })).toBeTruthy()
  })

  it('MySecurity renders Enabled chip and hides setup CTA when MFA is enabled', async () => {
    mockGetStats.mockResolvedValueOnce({
      mfaEnabled: true,
      activeSessions: 3,
      passkeyCount: 2,
      lastLogin: null,
    })

    render(<MySecurity />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText('Enabled')).toBeTruthy()
    })
    expect(screen.getByText('Never')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Set up two-step verification' })).toBeNull()
  })

  it('MySecurity renders inline error and retries on click', async () => {
    mockGetStats.mockRejectedValueOnce(new Error('network error')).mockResolvedValueOnce({
      mfaEnabled: true,
      activeSessions: 1,
      passkeyCount: 0,
      lastLogin: null,
    })

    render(<MySecurity />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText('Could not load your security status.')).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    await waitFor(() => {
      expect(screen.getByText('Enabled')).toBeTruthy()
    })
    expect(mockGetStats).toHaveBeenCalledTimes(2)
  })

  it('dashboard data hooks wire directly to dashboardService methods', async () => {
    mockGetStats.mockResolvedValueOnce({ mfaEnabled: true, activeSessions: 1, passkeyCount: 0 })
    mockGetTenantOverview.mockResolvedValueOnce({ memberCount: 42 })
    mockGetPlatformOverview.mockResolvedValueOnce({ tenantCount: 7 })

    const wrapper = createWrapper()
    const stats = renderHook(() => useDashboardStats(), { wrapper })
    const tenant = renderHook(() => useTenantOverview(), { wrapper })
    const platform = renderHook(() => usePlatformOverview(), { wrapper })

    await waitFor(() => {
      expect(stats.result.current.isSuccess).toBe(true)
      expect(tenant.result.current.isSuccess).toBe(true)
      expect(platform.result.current.isSuccess).toBe(true)
    })

    expect(mockGetStats).toHaveBeenCalledTimes(1)
    expect(mockGetTenantOverview).toHaveBeenCalledTimes(1)
    expect(mockGetPlatformOverview).toHaveBeenCalledTimes(1)
  })
})
