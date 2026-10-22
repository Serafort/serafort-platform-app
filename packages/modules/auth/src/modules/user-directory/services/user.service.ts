// src/Modules/Auth/services/user.service.ts
// ============================================================================
// User Service - User Profile & Account Management
// ============================================================================

import { apiClient, FetchResponse } from '@serafort/platform-core'

import {
  UpdateEmailRequest,
  UpdatePhotoRequest,
  ChangePasswordRequest,
  UpdatePreferencesRequest,
  UpdateMeRequest,
  SecurityStatusResponse,
  AuditLog,
} from '@idaas/authentication-core/types/api.types'
import { ENDPOINTS } from '@serafort/platform-core'
import type { ApiRecord } from '../types/api.types'

const userService = {
  getMe: (): Promise<FetchResponse> => {
    return apiClient.get(ENDPOINTS.user.me)
  },
  getProfileSettings: (): Promise<FetchResponse> => {
    return apiClient.get(ENDPOINTS.user.me)
  },

  getProfile: (): Promise<FetchResponse> => {
    return apiClient.get(ENDPOINTS.user.me)
  },

  resendVerification: (data?: { email?: string }): Promise<FetchResponse> => {
    return apiClient
      .post('/api/user/resend-verification', data || {})
      .catch(() => apiClient.post(ENDPOINTS.auth.resendVerification, data || {}))
  },

  mfa: {
  },

  passkeys: {
  },

  tokens: {
  },

  compliance: {
  },
}

export default userService
