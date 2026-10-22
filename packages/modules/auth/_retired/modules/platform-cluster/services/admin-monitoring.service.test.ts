import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiClient } from '@serafort/platform-core'
import adminMonitoringService from './admin-monitoring.service'

vi.mock('@serafort/platform-core', async () => {
  const actual = await vi.importActual('@serafort/platform-core')
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  }
})

const createMockResponse = (data: any) => ({
  data,
  status: 200,
  statusText: 'OK',
  ok: true,
  headers: new Headers(),
  config: {} as any,
})

describe('adminMonitoringService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
})
