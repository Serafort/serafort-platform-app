import { describe, it, expect, vi, beforeEach } from 'vitest'
import sessionService, { normalizeUserSession } from './session.service'
import { eventBus } from '../../../domain-kernel/src/events/event-bus'
import { apiClient } from '@serafort/platform-core'

vi.mock('@serafort/platform-core', async (importOriginal) => {
  const actual: any = await importOriginal()
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      patch: vi.fn(),
    },
    ENDPOINTS: {
      auth: {
        sessions: '/api/auth/sessions',
        revokeSession: (id: string) => `/api/auth/sessions/${id}`,
        revokeAllSessions: '/api/auth/sessions/revoke-all',
      },
      user: {
        activityTimeline: '/api/user/activity-timeline',
        securityStatus: '/api/user/security-status',
        changePassword: '/api/user/change-password',
        deactivateSelf: '/api/user/deactivate',
      },
    },
  }
})

describe('sessionService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    eventBus.clear()
  })

  describe('normalizeUserSession', () => {
    it('normalizes mobile User-Agent properly', () => {
      const raw = {
        id: 101,
        ipAddress: '192.168.1.50',
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
        city: 'San Francisco',
        country: 'United States',
        loginAt: '2026-08-28T12:00:00Z',
        isCurrentSession: true,
      }

      const normalized = normalizeUserSession(raw)
      expect(normalized.id).toBe('101')
      expect(normalized.deviceType).toBe('mobile')
      expect(normalized.browser).toBe('Safari')
      expect(normalized.ipAddress).toBe('192.168.1.50')
      expect(normalized.location).toBe('San Francisco, United States')
      expect(normalized.current).toBe(true)
    })

    it('normalizes desktop Chrome properly', () => {
      const raw = {
        id: 'sess-abc',
        ip_address: '10.0.0.1',
        user_agent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        city: 'New York',
        country: 'USA',
        current: false,
      }

      const normalized = normalizeUserSession(raw)
      expect(normalized.id).toBe('sess-abc')
      expect(normalized.deviceType).toBe('desktop')
      expect(normalized.browser).toBe('Chrome')
      expect(normalized.ipAddress).toBe('10.0.0.1')
      expect(normalized.current).toBe(false)
    })
  })
})
