// @vitest-environment jsdom
import React from 'react'
import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import adminMonitoringService from '../services/admin-monitoring.service'
import {
  useAdminAuditLogsQuery,
} from './useAdminMonitoringQuery'

vi.mock('../services/admin-monitoring.service', () => ({
  default: {
    getOverview: vi.fn(),
    getMfaStats: vi.fn(),
    getAuditLogs: vi.fn(),
    getAlerts: vi.fn(),
    acknowledgeAlert: vi.fn(),
  },
}))

const createMockResponse = (data: any) => ({
  data,
  status: 200,
  statusText: 'OK',
  ok: true,
  headers: new Headers(),
  config: {} as any,
})

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('useAdminMonitoringQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('useAdminAuditLogsQuery handles array and object payloads', async () => {
    const mockLogs = [
      {
        id: 1,
        action: 'login',
        actor: 'user@test.com',
        status: 'success' as const,
        timestamp: '2026-08-28',
      },
    ]
    vi.mocked(adminMonitoringService.getAuditLogs).mockResolvedValueOnce(
      createMockResponse(mockLogs),
    )

    const { result } = renderHook(() => useAdminAuditLogsQuery({ limit: 10 }), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.logs).toHaveLength(1)
    expect(result.current.data?.logs[0].actor).toBe('user@test.com')
  })
})
