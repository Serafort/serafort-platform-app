import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { normalizeAuditLogRow } from '../utils/normalizeAuditLog'
import adminMonitoringService, {
  AdminOverviewStats,
  SessionStatistics,
  TrendDataPoint,
  MfaAnalyticsData,
  AuditLogItem,
  AlertItem,
  EmailTemplate,
  EmailPreviewResult,
  SendTestEmailPayload,
  AuditLogExportRequest,
} from '../services/admin-monitoring.service'

export const ADMIN_MONITORING_KEYS = {
  all: ['admin', 'monitoring'] as const,
  overview: () => [...ADMIN_MONITORING_KEYS.all, 'overview'] as const,
  sessionStats: () => [...ADMIN_MONITORING_KEYS.all, 'session-stats'] as const,
  trends: (range?: string) => [...ADMIN_MONITORING_KEYS.all, 'trends', range] as const,
  mfaStats: () => [...ADMIN_MONITORING_KEYS.all, 'mfa-stats'] as const,
  auditLogs: (params?: Record<string, unknown>) =>
    [...ADMIN_MONITORING_KEYS.all, 'audit-logs', params] as const,
  alerts: (params?: Record<string, unknown>) =>
    [...ADMIN_MONITORING_KEYS.all, 'alerts', params] as const,
  emailTemplates: () => [...ADMIN_MONITORING_KEYS.all, 'email-templates'] as const,
  emailTemplateById: (id: string) => [...ADMIN_MONITORING_KEYS.all, 'email-template', id] as const,
}

export function useAdminAuditLogsQuery(params?: {
  page?: number
  limit?: number
  action?: string
  userId?: string | number
  startDate?: string
  endDate?: string
}) {
  return useQuery({
    queryKey: ADMIN_MONITORING_KEYS.auditLogs(params),
    queryFn: async () => {
      const response = await adminMonitoringService.getAuditLogs(params)
      const data = response.data
      if (Array.isArray(data)) {
        return {
          logs: data.map(normalizeAuditLogRow),
          total: data.length,
          page: params?.page ?? 1,
          limit: params?.limit ?? 50,
        }
      }
      // Real shape from AuditLog.query().paginate(): { data, meta: { total,
      // currentPage, perPage, ... } } — the meta is nested, not flat.
      if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) {
        const meta = 'meta' in data ? (data as { meta?: Partial<import('../services/admin-monitoring.service').PaginationMeta> }).meta : undefined
        return {
          // Rows arrive with the model's own column names; map them onto the
          // AuditLogItem shape every consumer here reads.
          logs: data.data.map(normalizeAuditLogRow),
          total: meta?.total ?? data.data.length,
          page: meta?.currentPage ?? params?.page ?? 1,
          limit: meta?.perPage ?? params?.limit ?? 50,
        }
      }
      return {
        logs: [],
        total: 0,
        page: params?.page ?? 1,
        limit: params?.limit ?? 50,
      }
    },
    staleTime: 15000,
  })
}

export function useAdminAlertsQuery(params?: {
  status?: string
  severity?: string
  limit?: number
}) {
  return useQuery({
    queryKey: ADMIN_MONITORING_KEYS.alerts(params),
    queryFn: async () => {
      const response = await adminMonitoringService.getAlerts(params)
      const data = response.data
      if (Array.isArray(data)) {
        return data
      }
      if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) {
        return data.data
      }
      return []
    },
    staleTime: 30000,
    refetchInterval: 30000,
  })
}
