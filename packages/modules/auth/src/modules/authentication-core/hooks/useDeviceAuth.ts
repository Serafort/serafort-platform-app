import { useMutation } from '@tanstack/react-query'
import authService from '@auth/modules/authentication-core/services/auth.service'
import { FetchResponse, HttpError } from '@serafort/platform-core'

export interface VerifyDeviceCodeResponse {
  success: boolean
  redirectUrl: string
}

export const useVerifyDeviceCode = () => {
  return useMutation<FetchResponse<VerifyDeviceCodeResponse>, HttpError, string>({
    mutationFn: (userCode: string) => authService.deviceCode.verify(userCode),
  })
}
