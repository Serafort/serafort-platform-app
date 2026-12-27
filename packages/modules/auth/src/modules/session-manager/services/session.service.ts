import { apiClient, FetchResponse, ENDPOINTS } from '@serafort/platform-core'
import { eventBus } from '../../../domain-kernel/src/events/event-bus'
import { createSessionRevokedEvent } from '../../../domain-kernel/src/events/event-factory'
import type {
  UserSession,
  SessionsResponse,
  SecurityStatusResponse,
  AuditLogItem,
  ChangePasswordRequest,
  ChangePasswordResponse,
  DeactivateAccountRequest,
  DeactivateAccountResponse,
} from '../types/session.types'

/**
 * Helper to normalize session object from various API structures (Lucid models, camelCase, snake_case)
 */
export function normalizeUserSession(raw: any): UserSession {
  const userAgent = raw.userAgent || raw.user_agent || ''
  let deviceType: 'desktop' | 'mobile' | 'tablet' | 'laptop' = 'desktop'
  if (raw.deviceType || raw.device_type) {
    deviceType = raw.deviceType || raw.device_type
  } else if (/mobile|iphone|android.*mobile/i.test(userAgent)) {
    deviceType = 'mobile'
  } else if (/tablet|ipad/i.test(userAgent)) {
    deviceType = 'tablet'
  } else if (/macbook|laptop/i.test(userAgent)) {
    deviceType = 'laptop'
  }

  let browser = raw.browser || ''
  if (!browser && userAgent) {
    if (/chrome|crios/i.test(userAgent) && !/edg|opr/i.test(userAgent)) browser = 'Chrome'
    else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = 'Safari'
    else if (/firefox|fxios/i.test(userAgent)) browser = 'Firefox'
    else if (/edg/i.test(userAgent)) browser = 'Edge'
    else if (/opr|opera/i.test(userAgent)) browser = 'Opera'
    else browser = 'Browser'
  }

  const ipAddress = raw.ipAddress || raw.ip_address || '127.0.0.1'
  const location =
    raw.location ||
    (raw.city && raw.country ? `${raw.city}, ${raw.country}` : raw.city || raw.country || 'Unknown')

  const lastActivity =
    raw.lastActivity ||
    raw.last_activity ||
    raw.lastTouchedAt ||
    raw.last_touched_at ||
    raw.loginAt ||
    raw.login_at ||
    raw.createdAt ||
    raw.created_at ||
    new Date().toISOString()

  const isCurrent = Boolean(raw.current || raw.isCurrentSession || raw.is_current)

  return {
    id: raw.id ? String(raw.id) : String(raw.token || crypto.randomUUID()),
    userId: raw.userId || raw.user_id,
    deviceName:
      raw.deviceName || raw.device_name || raw.deviceInfo || `${browser} on ${deviceType}`,
    device_name:
      raw.device_name || raw.deviceName || raw.deviceInfo || `${browser} on ${deviceType}`,
    deviceType,
    device_type: deviceType,
    browser: browser || 'Unknown',
    ipAddress,
    ip_address: ipAddress,
    location,
    city: raw.city,
    country: raw.country,
    countryCode: raw.countryCode || raw.country_code,
    lastActivity,
    last_activity: lastActivity,
    lastTouchedAt: raw.lastTouchedAt || raw.last_touched_at,
    current: isCurrent,
    isCurrentSession: isCurrent,
    status: raw.status || (raw.forceLogout || raw.logoutAt ? 'terminated' : 'active'),
    createdAt: raw.createdAt || raw.created_at || raw.loginAt,
    created_at: raw.created_at || raw.createdAt || raw.loginAt,
  }
}

export const sessionService = {
}

export default sessionService
