import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import adminMonitoringService from '../services/admin-monitoring.service'
import { ADMIN_MONITORING_KEYS } from './useAdminMonitoringQuery'
import type { Anomaly } from '../types/securityIntel.types'

export const SECURITY_INTEL_KEYS = {
  all: ['admin', 'security-intel'] as const,
  anomalies: (params?: Record<string, unknown>) =>
    [...SECURITY_INTEL_KEYS.all, 'anomalies', params] as const,
  sessions: (params?: Record<string, unknown>) =>
    [...SECURITY_INTEL_KEYS.all, 'sessions', params] as const,
}

function invalidateSecurityIntel(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: SECURITY_INTEL_KEYS.all })
  queryClient.invalidateQueries({ queryKey: [...ADMIN_MONITORING_KEYS.all, 'alerts'] })
}

/** The meta a Lucid paginator serialises, in the snake_case the backend sends it. */
interface PageMeta {
  total?: number
  per_page?: number
  current_page?: number
  last_page?: number
  perPage?: number
  currentPage?: number
  lastPage?: number
}

const readMeta = (meta: PageMeta | undefined, fallbackRows: number) => ({
  total: meta?.total ?? fallbackRows,
  page: meta?.current_page ?? meta?.currentPage ?? 1,
  lastPage: meta?.last_page ?? meta?.lastPage ?? 1,
})

/** `GET /api/v1/admin/security/anomalies`, filtered by status and/or detector type. */
export function useAnomaliesQuery(params?: {
  status?: string
  type?: string
  page?: number
  limit?: number
}) {
  return useQuery({
    queryKey: SECURITY_INTEL_KEYS.anomalies(params),
    queryFn: async () => {
      const response = await adminMonitoringService.getAnomalies(params)
      const rows = Array.isArray(response.data?.data) ? response.data.data : []
      return { rows, ...readMeta(response.data?.meta as PageMeta | undefined, rows.length) }
    },
    placeholderData: keepPreviousData,
    staleTime: 15000,
  })
}

/** `PATCH /api/v1/admin/security/anomalies/:id/resolve`: close an anomaly as handled. */
export function useResolveAnomalyMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string | number) => adminMonitoringService.resolveAnomaly(id),
    onSuccess: () => invalidateSecurityIntel(queryClient),
  })
}

/**
 * `PATCH /api/v1/admin/security/alerts/:id/dismiss`: suppress one alert (real signal, no action warranted).
 * It is the only alert action the API offers; acknowledging and resolving are not on `/api/v1`.
 */
export function useDismissAlertMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string | number) => adminMonitoringService.dismissAlert(id),
    onSuccess: () => invalidateSecurityIntel(queryClient),
  })
}

/** `GET /api/v1/admin/sessions`: every sign-in session in the caller's tenant, newest first. */
export function useAdminSessionsQuery(params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: SECURITY_INTEL_KEYS.sessions(params),
    queryFn: async () => {
      const response = await adminMonitoringService.getAdminSessions(params)
      const rows = Array.isArray(response.data?.data) ? response.data.data : []
      return { rows, ...readMeta(response.data?.meta as PageMeta | undefined, rows.length) }
    },
    placeholderData: keepPreviousData,
    staleTime: 15000,
  })
}

/**
 * `DELETE /api/v1/admin/sessions/:id`: end a session. The list is refreshed on success; on failure it is left
 * alone, because nothing changed.
 */
export function useRevokeAdminSessionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminMonitoringService.revokeAdminSession(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SECURITY_INTEL_KEYS.all }),
  })
}

export type { Anomaly }
