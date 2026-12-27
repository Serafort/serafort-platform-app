import { apiClient, API_CONTRACTS } from '@serafort/platform-store'
import { UserDto } from '@serafort/shared-types'

export const userService = {
  getMe: async () => {
    const response = await apiClient.execute(API_CONTRACTS.user.me, [])
    return response.data.data
  },
}
