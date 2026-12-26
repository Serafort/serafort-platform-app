import { apiClient, FetchResponse, ENDPOINTS } from '@serafort/platform-core'
import type { Anomaly, AnomalyPage, AnomalyStats, SecurityScore } from '../types/securityIntel.types'

export interface AdminOverviewStats {
  totalUsers: number
  activeSessions: number
  mfaAdoptionRate: number
  healthScore: number
  totalAlerts: number
  unresolvedAlerts: number
  signIns24h: number
  failedSignIns24h: number
  syncStatus?: string
  systemStatus?: 'healthy' | 'degraded' | 'critical'
}

export interface SessionStatistics {
  activeCount: number
  rememberedCount: number
  deviceBreakdown: Record<string, number>
  browserBreakdown: Record<string, number>
  osBreakdown: Record<string, number>
  geographicBreakdown: Array<{ country: string; count: number; code?: string }>
}

export interface TrendDataPoint {
  timestamp: string
  signIns: number
  failedSignIns: number
  mfaChallenges: number
  newUsers: number
}

/**
 * `GET /api/admin/statistics/mfa`, in the shape the controller really returns.
 *
 * This interface used to declare camelCase fields (`totpCount`,
 * `adoptionRatePercentage`, plus `enforcedUsersCount`/`voluntaryUsersCount`
 * that no query ever produced). Nothing failed loudly: every read came back
 * `undefined`, and the analytics screen quietly substituted its placeholder
 * literals, so the page reported 142,893 TOTP authentications against a
 * database holding one enrolled account.
 */
export interface MfaAnalyticsData {
  /** Accounts in total, so an adoption rate can be shown as "8 of 10". */
  total_users: number
  /** Accounts with at least one second factor enrolled. */
  total_enabled: number
  totp_count: number
  passkey_count: number
  sms_count: number
  recovery_codes_used: number
  /** Percentage, 0–100. */
  adoption_rate: number
  /** MFA challenges per day over the last 30 days. */
  daily_challenges: Array<{ date: string; count: number }>
}

export interface AuditLogItem {
  id: string | number
  action: string
  actor: string
  ipAddress?: string
  userAgent?: string
  status: 'success' | 'failure' | 'warning' | string
  severity?: 'info' | 'low' | 'medium' | 'high' | 'critical'
  timestamp: string
  metadata?: Record<string, unknown>
  city?: string
  country?: string
  /** ISO 3166-1 alpha-2, used to place the event on the events map. */
  countryCode?: string
  latitude?: number
  longitude?: number
}

export interface AlertItem {
  id: string | number
  title: string
  description?: string
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical'
  status: 'open' | 'acknowledged' | 'resolved'
  createdAt: string
  acknowledgedAt?: string
  resolvedAt?: string
  actor?: string
  metadata?: Record<string, unknown>
}

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  description?: string
  variables: string[]
  updatedAt: string
}

export interface EmailPreviewResult {
  subject: string
  html: string
  text?: string
}

export interface SendTestEmailPayload {
  templateId: string
  recipientEmail: string
  variables?: Record<string, unknown>
}

export interface AuditLogExportRequest {
  format?: 'csv' | 'json'
  startDate?: string
  endDate?: string
  /** 'security' (default) or 'iam' — the only two categories the backend's
   *  `AuditLogsController.export` whitelists. */
  type?: 'security' | 'iam'
}

/** Real shape of AdonisJS Lucid's `.paginate()` meta, camelCased because the
 *  models it's called against (AuditLog, Alert) extend AppBaseModel's
 *  CamelCaseNamingStrategy. */
export interface PaginationMeta {
  total: number
  perPage: number
  currentPage: number
  lastPage: number
  firstPage: number
  firstPageUrl: string
  lastPageUrl: string
  nextPageUrl: string | null
  previousPageUrl: string | null
}

export const adminMonitoringService = {

  // AdminAuditLogsController.index reads request.input() with these literal,
  // snake_case names (page/limit/action stay single-word so casing does not
  // matter for them) and has no `actor`/`severity` filter at all — those two
  // were aspirational and silently ignored server-side. The result is a
  // Lucid `.paginate()` call on `AuditLog`, which extends AppBaseModel's
  // CamelCaseNamingStrategy, so the real shape is
  // `{ data: AuditLogItem[], meta: { total, perPage, currentPage, lastPage, ... } }`
  // (camelCase meta keys), never the flat `{ data, total, page, limit }` this
  // used to assume.
  getAuditLogs: (params?: {
    page?: number
    limit?: number
    action?: string
    userId?: string | number
    startDate?: string
    endDate?: string
  }): Promise<FetchResponse<{ data: AuditLogItem[]; meta: PaginationMeta } | AuditLogItem[]>> => {
    const searchParams = new URLSearchParams()
    if (params?.page !== undefined) searchParams.append('page', String(params.page))
    if (params?.limit !== undefined) searchParams.append('limit', String(params.limit))
    if (params?.action) searchParams.append('action', params.action)
    if (params?.userId !== undefined) searchParams.append('user_id', String(params.userId))
    if (params?.startDate) searchParams.append('start_date', params.startDate)
    if (params?.endDate) searchParams.append('end_date', params.endDate)
    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    return apiClient.get(`${ENDPOINTS.admin.auditLogs.index}${query}`)
  },

  getAlerts: (params?: {
    status?: string
    severity?: string
    limit?: number
  }): Promise<FetchResponse<{ data: AlertItem[]; count?: number } | AlertItem[]>> => {
    const searchParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) searchParams.append(key, String(value))
      })
    }
    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    return apiClient.get(`${ENDPOINTS.admin.security.alerts}${query}`)
  },

  dismissAlert: (id: string | number): Promise<FetchResponse<{ message: string }>> => {
    return apiClient.patch<{ message: string }>(ENDPOINTS.admin.security.dismissAlert(id))
  },

  /** `GET /api/v1/admin/security/anomalies`: a Lucid paginator, `{ data, meta }`. */
  getAnomalies: (params?: {
    status?: string
    type?: string
    page?: number
    limit?: number
  }): Promise<FetchResponse<AnomalyPage>> => {
    const searchParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.append(key, String(value))
        }
      })
    }
    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    return apiClient.get<AnomalyPage>(`${ENDPOINTS.admin.security.anomalies}${query}`)
  },

  /** `PATCH /api/v1/admin/security/anomalies/:id/resolve`. */
  resolveAnomaly: (id: string | number): Promise<FetchResponse<Anomaly>> => {
    return apiClient.patch<Anomaly>(ENDPOINTS.admin.security.resolveAnomaly(id))
  },

  /** `GET /api/v1/admin/sessions`: every user's sessions in the caller's tenant, newest first. */
  getAdminSessions: (params?: {
    page?: number
    limit?: number
  }): Promise<FetchResponse<{ data: AdminSessionRow[]; meta?: Record<string, unknown> }>> => {
    const searchParams = new URLSearchParams()
    if (params?.page !== undefined) searchParams.append('page', String(params.page))
    if (params?.limit !== undefined) searchParams.append('limit', String(params.limit))
    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    return apiClient.get(`${ENDPOINTS.admin.sessions.index}${query}`)
  },

  /**
   * `DELETE /api/v1/admin/sessions/:id`: end one session. A mutating admin request: without a fresh TOTP
   * step-up the backend answers `403 MFA_REQUIRED` (or `MFA_ENROLLMENT_REQUIRED` for an admin with no second
   * factor), which the caller answers by prompting; see `stepUpChallengeOf`.
   */
  revokeAdminSession: (id: string): Promise<FetchResponse<{ success: boolean; message: string }>> => {
    return apiClient.delete<{ success: boolean; message: string }>(
      ENDPOINTS.admin.sessions.revoke(id),
    )
  },
}

/** One row of `GET /api/v1/admin/sessions`. */
export interface AdminSessionRow {
  id: string
  userId: string
  ipAddress: string | null
  userAgent: string | null
  city: string | null
  country: string | null
  loginAt: string
  loginSuccessful: boolean
  logoutAt: string | null
  forceLogout: boolean
  lastTouchedAt: string | null
  isRememberSession: boolean
  user?: { id: string; email: string; name?: string } | null
}

export default adminMonitoringService
