import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query'
import { FetchResponse, HttpError, useAppStore, secureTokenManager } from '@serafort/platform-core'
import sessionService from '../services/session.service'
import type {
  SessionsResponse,
  SecurityStatusResponse,
  AuditLogItem,
  ChangePasswordRequest,
  ChangePasswordResponse,
  DeactivateAccountRequest,
  DeactivateAccountResponse,
} from '../types/session.types'

export const SESSION_QUERY_KEYS = {
  sessions: ['auth', 'sessions'] as const,
  securityStatus: ['user', 'security-status'] as const,
  activityTimeline: ['user', 'activity-timeline'] as const,
}
