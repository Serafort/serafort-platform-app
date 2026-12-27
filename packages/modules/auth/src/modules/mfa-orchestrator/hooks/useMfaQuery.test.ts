import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import {
  useTotpSetupMutation,
  useTotpConfirmMutation,
} from './useMfaQuery'
import { mfaService } from '../services/mfa.service'

vi.mock('../services/mfa.service', () => ({
  mfaService: {
    getMethods: vi.fn(),
    getRecoveryCodes: vi.fn(),
    setupTotp: vi.fn(),
    confirmTotp: vi.fn(),
    disableMfa: vi.fn(),
    regenerateBackupCodes: vi.fn(),
    sms: {
      sendCode: vi.fn(),
      confirm: vi.fn(),
      disable: vi.fn(),
    },
    passkeys: {
      list: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children)
}

describe('useMfaQuery Hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('runs TOTP setup and confirm mutations', async () => {
    vi.mocked(mfaService.setupTotp).mockResolvedValue({
      data: { qrDataUrl: 'data:image/png;base64,...', manualEntry: 'JBSWY3DPEHPK3PXP' },
    } as any)
    vi.mocked(mfaService.confirmTotp).mockResolvedValue({
      data: { enrolled: true, recoveryCodes: ['RC1'], message: 'Enrolled' },
    } as any)

    const wrapper = createWrapper()
    const { result: setupResult } = renderHook(() => useTotpSetupMutation(), { wrapper })
    const { result: confirmResult } = renderHook(() => useTotpConfirmMutation(), { wrapper })

    let setupData: any
    await act(async () => {
      setupData = await setupResult.current.mutateAsync()
    })
    expect(setupData.manualEntry).toBe('JBSWY3DPEHPK3PXP')

    let confirmData: any
    await act(async () => {
      confirmData = await confirmResult.current.mutateAsync('123456')
    })
    expect(confirmData.enrolled).toBe(true)
    expect(mfaService.confirmTotp).toHaveBeenCalledWith('123456')
  })
})
