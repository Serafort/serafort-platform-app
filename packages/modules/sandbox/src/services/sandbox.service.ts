import { API_CONTRACTS, apiClient, secureTokenManager, useAppStore } from '@serafort/platform-store'
import type { SandboxAgentGrantDto, SandboxLaunchData } from '@serafort/api-contracts'

/**
 * How long the app treats the launch's access token as good. The response does not say; the real lifetime
 * is the tenant's session policy. Too short only costs a silent refresh through the HttpOnly cookie.
 */
export const LAUNCH_ACCESS_TOKEN_MS = 10 * 60 * 1000

/**
 * Both `launch` and `sandbox/agent` emit their payload inside the `successResponse` envelope and spread
 * across the top level. Prefer the envelope; the flat copy is the half that will be dropped.
 */
function unwrap<T>(body: { data?: T } & Partial<T>): T {
  return (body.data ?? body) as T
}

export const sandboxService = {
  /** Creates a throwaway tenant and returns the visitor's credentials. 404 off the sandbox deployment. */
  async launch(): Promise<SandboxLaunchData> {
    const response = await apiClient.execute(API_CONTRACTS.sandbox.launch, [])
    return unwrap<SandboxLaunchData>(response.data)
  },

  /**
   * Signs the app in as the launched visitor: the access token goes to the token manager, then
   * `refreshAuth` reads `/auth/me` and fills the user, memberships and active tenant exactly as after a
   * password login. The refresh token already sits in an HttpOnly cookie set by the launch response.
   */
  async establishSession(data: Pick<SandboxLaunchData, 'accessToken'>): Promise<void> {
    await secureTokenManager.setTokens({
      accessToken: data.accessToken,
      expiresAt: Date.now() + LAUNCH_ACCESS_TOKEN_MS,
    })
    await useAppStore.getState().refreshAuth()
    if (!useAppStore.getState().isAuthenticated) {
      throw new Error('The sandbox session could not be established.')
    }
  },

  /**
   * Renews the demo agent token for a key the browser made (or the visitor's CLI made). Only the public
   * `did:key` is sent.
   */
  async renewAgent(did: string): Promise<SandboxAgentGrantDto> {
    const response = await apiClient.execute(API_CONTRACTS.sandbox.agent, [], { did })
    return unwrap<SandboxAgentGrantDto>(response.data)
  },
}
