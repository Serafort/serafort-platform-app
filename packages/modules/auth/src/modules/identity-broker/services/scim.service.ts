import { apiClient, ENDPOINTS, type FetchResponse } from '@serafort/platform-core'
import type {
  SCIMConfig,
  UpdateSCIMConfigDTO,
  SCIMToken,
  CreateSCIMTokenDTO,
  CreateSCIMTokenResponse,
  SCIMConnectionTestResponse,
} from '../types/scim.types'

export const scimService = {

  /** `ScimTokensController.index` wraps the list in `{ data }`. */
  listTokens: async (): Promise<FetchResponse<SCIMToken[]>> => {
    const res = await apiClient.get<{ data: SCIMToken[] }>(ENDPOINTS.admin.scim.tokens.index)
    return { ...res, data: res.data?.data ?? [] }
  },

  /**
   * `store` reads `request.only(['label', 'expiresAt'])` and wraps its
   * response in `{ data }` too.
   */
  createToken: async (
    data: CreateSCIMTokenDTO,
  ): Promise<FetchResponse<CreateSCIMTokenResponse>> => {
    const res = await apiClient.post<{ data: CreateSCIMTokenResponse }>(
      ENDPOINTS.admin.scim.tokens.store,
      data,
    )
    return { ...res, data: res.data?.data ?? (res.data as unknown as CreateSCIMTokenResponse) }
  },

  revokeToken: async (id: string | number): Promise<FetchResponse<{ message?: string }>> => {
    return apiClient.delete(ENDPOINTS.admin.scim.tokens.destroy(id))
  },
}

export default scimService
