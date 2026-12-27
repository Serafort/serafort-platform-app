import {
  apiClient,
  FetchResponse,
  formatLoginChallengeProof,
  IForgetPassword,
  ILogin,
  IResetPassword,
  ISignup,
  LOGIN_CHALLENGE_HEADER,
  readLoginChallenge,
  solveLoginChallenge,
} from '@serafort/platform-core'

import type {
  RegisterRequest,
  SecurityLogParams,
  MessageResponse,
  TokenResponse,
  PasswordResetVerifyResponse,
  PasswordResetResponse,
  EmailVerificationResult,
  ValidateUserResponse,
  SessionResponse,
  SessionsResponse,
  LoginHistoryResponse,
  SsoDiscoveryResponse,
} from '../types/api.types'
import { ENDPOINTS } from '@serafort/platform-core'
import { TenantService } from '@serafort/platform-core'

import { eventBus } from '../../../domain-kernel/src/events/event-bus'
import { UserAuthenticated } from '../../../domain-kernel/src/events/auth-events'
import { secureTokenManager } from '@serafort/platform-store'
import {
  createUserAuthenticatedEvent,
  createAuthenticationFailedEvent,
  createSessionCreatedEvent,
  createSessionRevokedEvent,
  createTokenIssuedEvent,
  createTokenRefreshedEvent,
} from '../../../domain-kernel/src/events/event-factory'

export const handleLoginSuccess = async (userPayload: any) => {
  if (userPayload?.accessToken) {
    // Refresh tokens are exclusively handled via HttpOnly cookies set by the backend —
    // never read from or stored in client-side memory/payloads.
    await secureTokenManager.setTokens(userPayload.accessToken)
  }

  await eventBus.publish(
    new UserAuthenticated({
      userId: userPayload?.user?.id || userPayload?.userId || 'unknown',
      role: userPayload?.user?.role || userPayload?.role,
      tenantId: userPayload?.tenantId,
      timestamp: new Date().toISOString(),
      correlationId: crypto.randomUUID(),
    }),
  )
}

/**
 * Posts the sign-in. While the backend sees a distributed password guess it answers a source it has not
 * seen sign in to the account with 428 CHALLENGE_REQUIRED and a proof-of-work challenge; this solves it
 * and repeats the same request once with the proof in LOGIN_CHALLENGE_HEADER. The repeat is not itself
 * retried: a second refusal, or any other error, reaches the caller as it would have without a challenge.
 */
async function postLogin(
  body: ILogin,
  onVerifying?: (verifying: boolean) => void,
): Promise<FetchResponse<TokenResponse>> {
  try {
    return await apiClient.post<TokenResponse>(ENDPOINTS.auth.login, body)
  } catch (error) {
    const challenge = readLoginChallenge(error)
    if (!challenge) throw error

    let solution: string
    onVerifying?.(true)
    try {
      solution = await solveLoginChallenge(challenge)
    } finally {
      onVerifying?.(false)
    }

    return apiClient.post<TokenResponse>(ENDPOINTS.auth.login, body, {
      headers: { [LOGIN_CHALLENGE_HEADER]: formatLoginChallengeProof(challenge, solution) },
    })
  }
}

const authService = {
  handleLoginSuccess,
  /**
   * Backend tenant feature verification guard.
   * Independently verifies that a tenant has a specific auth feature/plugin enabled.
   */
  verifyTenantAuthFeature: (pluginId: string, domain?: string): boolean => {
    return TenantService.verifyTenantAuthFeature(domain, pluginId)
  },

  assertTenantAuthFeatureEnabled: (pluginId: string, domain?: string): void => {
    if (!TenantService.verifyTenantAuthFeature(domain, pluginId)) {
      throw new Error(
        `[TenantAuthGating] Authentication plugin "${pluginId}" is not enabled for this tenant.`,
      )
    }
  },
  signup: async (body: ISignup | RegisterRequest): Promise<FetchResponse<MessageResponse>> => {
    const response = await apiClient.post<MessageResponse>(ENDPOINTS.auth.signup, body)
    const data: any = response?.data
    if (data?.user || data?.userId) {
      const userId = String(data?.user?.id || data?.userId || 'unknown')
      const sessionId = String(data?.session?.id || data?.sessionId || 'default-session')
      await eventBus.publish(
        createUserAuthenticatedEvent({
          userId,
          email: body.email || data?.user?.email || '',
          factors: ['password'],
          method: 'password',
          sessionId,
        }),
      )
      await eventBus.publish(
        createSessionCreatedEvent({
          sessionId,
          userId,
          createdAt: new Date().toISOString(),
          expiresAt: data?.session?.expiresAt || new Date(Date.now() + 86400000).toISOString(),
        }),
      )
    }
    return response
  },

  signin: async (
    body: ILogin,
    options: { onVerifying?: (verifying: boolean) => void } = {},
  ): Promise<FetchResponse<TokenResponse>> => {
    try {
      const response = await postLogin(body, options.onVerifying)
      const data: any = response?.data
      if (data) {
        const userId = String(data?.user?.id || data?.user?.userId || data?.userId || 'unknown')
        const sessionId = String(data?.session?.id || data?.sessionId || 'default-session')
        const email = body.email || data?.user?.email || ''

        await eventBus.publish(
          createUserAuthenticatedEvent({
            userId,
            email,
            factors: ['password'],
            method: 'password',
            sessionId,
          }),
        )

        await eventBus.publish(
          createSessionCreatedEvent({
            sessionId,
            userId,
            createdAt: new Date().toISOString(),
            expiresAt: data?.session?.expiresAt || new Date(Date.now() + 86400000).toISOString(),
          }),
        )

        if (data?.token || data?.tokens?.accessToken) {
          await eventBus.publish(
            createTokenIssuedEvent({
              tokenId: data?.tokenId || data?.tokens?.accessToken?.id || 'access-token',
              userId,
              tokenType: 'access',
              expiresAt: data?.expiresAt || new Date(Date.now() + 3600000).toISOString(),
              scopes: data?.scopes || ['read', 'write'],
            }),
          )
        }
      }
      return response
    } catch (error) {
      await eventBus.publish(
        createAuthenticationFailedEvent({
          email: body.email,
          reason: 'invalid_credentials',
        }),
      )
      throw error
    }
  },

  signout: async (): Promise<FetchResponse<MessageResponse>> => {
    const response = await apiClient.post<MessageResponse>(ENDPOINTS.auth.logout)
    await eventBus.publish(
      createSessionRevokedEvent({
        sessionId: 'current-session',
        userId: 'current-user',
        reason: 'user_logout',
        revokedAt: new Date().toISOString(),
      }),
    )
    return response
  },

  refreshToken: async (): Promise<FetchResponse<TokenResponse>> => {
    const response = await apiClient.post<TokenResponse>(ENDPOINTS.auth.refresh)
    const data: any = response?.data
    if (data) {
      await eventBus.publish(
        createTokenRefreshedEvent({
          oldTokenId: data?.oldTokenId || 'old-token',
          newTokenId: data?.token || data?.newTokenId || 'new-token',
          userId: String(data?.user?.id || data?.userId || 'current-user'),
          refreshedAt: new Date().toISOString(),
        }),
      )
    }
    return response
  },

  forgotPassword: (body: IForgetPassword): Promise<FetchResponse<MessageResponse>> => {
    return apiClient.post<MessageResponse>(ENDPOINTS.auth.forgotPassword, body)
  },

  resetPassword: (body: IResetPassword): Promise<FetchResponse<PasswordResetResponse>> => {
    return apiClient.post<PasswordResetResponse>(ENDPOINTS.auth.resetPassword, body)
  },

  discoverSso: (identifier: string): Promise<FetchResponse<SsoDiscoveryResponse>> => {
    const isEmail = identifier.includes('@')
    const params = isEmail ? { email: identifier } : { domain: identifier }
    return apiClient.get<SsoDiscoveryResponse>(ENDPOINTS.auth.sso.discover, { params })
  },

  verifyResetPassword: (email: string, signature: string): Promise<FetchResponse<PasswordResetVerifyResponse>> => {
    return apiClient.get<PasswordResetVerifyResponse>(ENDPOINTS.auth.verifyResetPassword(email, signature))
  },

  /**
   * Check a reset token. The token alone identifies the account; `email` is
   * sent only for links mailed before the token-only format, which still carry
   * it in the path.
   */
  verifyResetToken: (
    email: string | null | undefined,
    token: string,
  ): Promise<FetchResponse<PasswordResetVerifyResponse>> => {
    return apiClient.post<PasswordResetVerifyResponse>(
      ENDPOINTS.auth.verifyResetToken,
      email ? { email, token } : { token },
    )
  },

  appealBan: (email: string, reason: string): Promise<FetchResponse<MessageResponse>> => {
    return apiClient.post<MessageResponse>(ENDPOINTS.auth.appealBan, { email, reason })
  },

  /**
   * Verify an email address from a mailed link.
   *
   * Takes the link's query string verbatim — `location.search`, signature and
   * all. The backend signs that query including the address and validates it
   * against the request URL, so it is what says which address is being verified;
   * passing the address separately in the body would not be covered by the
   * signature and is ignored.
   */
  verifyEmail: (search: string): Promise<FetchResponse<EmailVerificationResult>> => {
    return apiClient.post<EmailVerificationResult>(ENDPOINTS.auth.verifyEmail(search))
  },

  /**
   * Verify an email address from a token-only mailed link (`?token=`).
   *
   * The opaque token travels in the POST body, never in the request URL, and
   * identifies the account by itself: the address is not sent and is not in
   * the link. Links mailed before that change use `verifyEmail(search)` above.
   */
  verifyEmailToken: (token: string): Promise<FetchResponse<EmailVerificationResult>> => {
    return apiClient.post<EmailVerificationResult>(ENDPOINTS.auth.verifyEmail(), { token })
  },

  /**
   * Verify an email address with a code the user typed in, rather than by
   * following a signed link.
   *
   * Deliberately fails closed instead of calling the API, because no
   * code-verification path exists on the backend. The endpoint requires a valid
   * signature over the whole request URL, which only a mailed link carries, and
   * although its validator accepts a `token` field the handler never reads it.
   * A typed code therefore cannot verify anything: posting one would simply be
   * rejected as an invalid link.
   *
   * Restore the call once the backend validates a code; until then this path
   * rejects, and the sign-up screen shows its existing invalid-code message.
   */
  verifyEmailCode: (_email: string, _token: string): Promise<FetchResponse<EmailVerificationResult>> => {
    return Promise.reject(
      new Error('Email verification by typed code is not supported by the API yet.'),
    )
  },

  resendVerification: (email: string): Promise<FetchResponse<MessageResponse>> => {
    return apiClient.post<MessageResponse>(ENDPOINTS.auth.resendVerification, { email })
  },

  /**
   * Request a fresh verification link from an OUTDATED mailed link (the verify call answered
   * `VERIFICATION_LINK_OUTDATED`). The old opaque token, still held only in memory by the screen,
   * goes in the POST body and the server resolves the account from it, so the address is never
   * typed, stored, logged or put in a URL. Answers the same generic success whatever the account's
   * state; only an outdated-shape token causes a mail.
   */
  resendVerificationByToken: (token: string): Promise<FetchResponse<MessageResponse>> => {
    return apiClient.post<MessageResponse>(ENDPOINTS.auth.resendVerification, { token })
  },

  /**
   * The authenticated user, with role permissions, organization memberships and
   * profile loaded. `getSession` answers a bare serialization of the user and
   * says whether the session is live; this is the one to read a user from.
   */
  getMe: (): Promise<FetchResponse<unknown>> => {
    return apiClient.get<SessionResponse>(ENDPOINTS.auth.me)
  },

  // MFA and Passkey logic is handled by plugins in packages/modules/auth/src/plugins/

  // ========================================================================
  // Passwordless (Magic Link)
  // ========================================================================
  passwordless: {
    /** Send a magic link to the user's email */
    send: (
      payload: string | { email: string; redirectUrl?: string },
    ): Promise<FetchResponse<unknown>> => {
      const body = typeof payload === 'string' ? { email: payload } : payload
      return apiClient.post(ENDPOINTS.auth.passwordless.send, body)
    },

    /** Verify a magic link token and hydrate session */
    verify: async (
      tokenOrParams: string | { token: string; email?: string },
    ): Promise<FetchResponse<unknown>> => {
      const params = typeof tokenOrParams === 'string' ? { token: tokenOrParams } : tokenOrParams
      const response = await apiClient.get(ENDPOINTS.auth.passwordless.verify, { params })
      const data: any = response?.data
      if (data) {
        if (data.token) {
          try {
            await secureTokenManager.setTokens(data.token)
          } catch {
            // Token manager storage fallback
          }
        }
        if (data.user) {
          const userId = String(data.user.id || data.user.userId || 'unknown')
          const sessionId = String(
            data.session?.id || data.sessionId || `session-${crypto.randomUUID().slice(0, 8)}`,
          )
          const email = data.user.email || (typeof params === 'object' ? params.email : '') || ''

          await eventBus.publish(
            createUserAuthenticatedEvent({
              userId,
              email,
              factors: ['magic_link'],
              method: 'magic_link',
              sessionId,
            }),
          )

          await eventBus.publish(
            createSessionCreatedEvent({
              sessionId,
              userId,
              createdAt: new Date().toISOString(),
              expiresAt:
                data.expiresAt ||
                new Date(Date.now() + (data.expiresIn || 3600) * 1000).toISOString(),
            }),
          )

          if (data.token) {
            await eventBus.publish(
              createTokenIssuedEvent({
                tokenId: data.tokenId || 'magic-link-token',
                userId,
                tokenType: 'access',
                expiresAt:
                  data.expiresAt ||
                  new Date(Date.now() + (data.expiresIn || 3600) * 1000).toISOString(),
                scopes: data.scopes || ['read', 'write'],
              }),
            )
          }
        }
      }
      return response
    },
  },

  // ========================================================================
  // OIDC Device Code
  // ========================================================================
  deviceCode: {
    /** Request a device code */
    authorize: (clientId: string): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.oidcDevice.authorize, { client_id: clientId })
    },
    /** Verify a device code entered by the user */
    verify: (
      userCode: string,
    ): Promise<FetchResponse<{ success: boolean; redirectUrl: string }>> => {
      return apiClient.post(ENDPOINTS.auth.oidcDevice.verifyAction, { userCode })
    },
  },

  // ========================================================================
  // Social Auth
  // ========================================================================
  social: {
    exchange: (code: string): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.social.exchange, { code })
    },
    /**
     * Account Linking & Identity Consolidation (Tier-2 plan item 3).
     * Exchanges the short-lived `linkToken` from the OAuth callback plus the
     * existing local account's password for a completed account link. v1
     * envelope — the caller reads `response.data.data`.
     */
    confirmLink: (
      token: string,
      password: string,
    ): Promise<FetchResponse<{ success: boolean; data?: { linked: boolean; provider: string } }>> => {
      return apiClient.post(ENDPOINTS.auth.social.confirmLink, { token, password })
    },
  },

  // ========================================================================
  // OIDC Compliance & SAML SSO
  // ========================================================================
  oidc: {
    userinfo: (): Promise<FetchResponse<unknown>> => {
      return apiClient.get(ENDPOINTS.auth.oidc.userinfo)
    },
    introspect: (token: string): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.oidc.introspect, { token })
    },
    revoke: (token: string): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.oidc.revoke, { token })
    },
    endSession: (): Promise<FetchResponse<unknown>> => {
      return apiClient.get(ENDPOINTS.auth.oidc.endSession)
    },
  },

  saml: {
    sso: (data: any): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.saml.sso, data)
    },
  },

  oidcInteraction: {
    get: (uid: string): Promise<FetchResponse<unknown>> => {
      return apiClient.get(ENDPOINTS.auth.oidcInteraction.get(uid))
    },
    login: (uid: string, credentials: any): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.oidcInteraction.login(uid), credentials)
    },
    mfa: (uid: string, data: any): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.oidcInteraction.mfa(uid), data)
    },
    consent: (uid: string): Promise<FetchResponse<unknown>> => {
      return apiClient.get(ENDPOINTS.auth.oidcInteraction.consent(uid))
    },
    confirm: (uid: string, data?: any): Promise<FetchResponse<unknown>> => {
      return apiClient.post(ENDPOINTS.auth.oidcInteraction.confirm(uid), data || {})
    },
    abort: (uid: string): Promise<FetchResponse<unknown>> => {
      return apiClient.get(ENDPOINTS.auth.oidcInteraction.abort(uid))
    },
  },
}

export default authService
