// src/Modules/Auth/hooks/useUserQuery.ts
// ============================================================================
// React Query Hooks for User Service
// ============================================================================

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query'
import { FetchResponse, HttpError } from '@serafort/platform-core'

import {
  UpdateEmailRequest,
  UpdatePhotoRequest,
  ChangePasswordRequest,
  UpdatePreferencesRequest,
  UpdateMeRequest,
  SecurityStatusResponse,
  AuditLog,
  UserDTO,
  LinkedAccountDTO,
  PersonalAccessTokenDTO,
  CreateTokenResponse,
} from '@idaas/authentication-core/types/api.types'

import userService from '../services/user.service'
import type { ApiRecord } from '../types/api.types'

import { useAppStore } from '@serafort/platform-store'

type StoreUserPatch = Parameters<ReturnType<typeof useAppStore.getState>['updateUser']>[0]

// ============================================================================
// Query Keys
// ============================================================================

export const USER_KEYS = {
  profile: ['user', 'profile'] as const,
  me: ['user', 'me'] as const,
  linkedAccounts: ['user', 'linked-accounts'] as const,
  emailPreferences: ['user', 'email-preferences'] as const,
  tokens: ['user', 'tokens'] as const,
  passkeys: ['user', 'passkeys'] as const,
  mfaMethods: ['user', 'mfa-methods'] as const,
  complianceExport: ['user', 'compliance-export'] as const,
  securityStatus: ['user', 'security-status'] as const,
  activityTimeline: ['user', 'activity-timeline'] as const,
  emailChanges: ['user', 'email-changes'] as const,
}

/**
 * Get user profile
 */
export function useGetUser(options?: UseQueryOptions<FetchResponse<UserDTO>, HttpError>) {
  return useQuery({
    queryKey: USER_KEYS.profile,
    queryFn: () => userService.getProfile() as Promise<FetchResponse<UserDTO>>,
    staleTime: 1000 * 60 * 5,
    ...options,
  })
}

/**
 * Resend email verification
 */
export function useResendVerification(
  options?: UseMutationOptions<FetchResponse, HttpError, { email?: string } | void, unknown>,
) {
  const { onSuccess: customOnSuccess, ...restOptions } = options || {}

  return useMutation({
    mutationFn: (data?: { email?: string } | void) =>
      userService.resendVerification(data || undefined),
    onSuccess: (response, variables, context) => {
      if (customOnSuccess) {
        ;(customOnSuccess as (...args: unknown[]) => unknown)(response, variables, context)
      }
    },
    ...restOptions,
  })
}

/**
 * Get user profile
 */
export function useUserProfile(
  options?: Omit<UseQueryOptions<FetchResponse<UserDTO>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: USER_KEYS.profile,
    queryFn: () => userService.getProfile() as Promise<FetchResponse<UserDTO>>,
    staleTime: 1000 * 60 * 5,
    ...options,
  })
}

export const useCurrentUserQuery = useUserProfile
