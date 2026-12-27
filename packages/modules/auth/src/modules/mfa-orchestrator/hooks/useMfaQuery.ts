import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mfaService, MfaMethodSummary, PasskeyItem } from '../services/mfa.service'

export const MFA_QUERY_KEYS = {
  methods: ['user', 'mfa-methods'] as const,
  passkeys: ['user', 'passkeys'] as const,
  recoveryCodes: ['user', 'mfa', 'recovery-codes'] as const,
  securityStatus: ['user', 'security-status'] as const,
}

export function useTotpSetupMutation() {
  return useMutation({
    mutationFn: async () => {
      const response = await mfaService.setupTotp()
      return response.data
    },
  })
}

export function useTotpConfirmMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (code: string) => {
      const response = await mfaService.confirmTotp(code)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MFA_QUERY_KEYS.methods })
      queryClient.invalidateQueries({ queryKey: MFA_QUERY_KEYS.securityStatus })
      queryClient.invalidateQueries({ queryKey: MFA_QUERY_KEYS.recoveryCodes })
    },
  })
}
