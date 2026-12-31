import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiClient, ENDPOINTS } from '@serafort/platform-core'
import { mfaService } from './mfa.service'

vi.mock('@serafort/platform-core', async () => {
  const actual = await vi.importActual<typeof import('@serafort/platform-core')>(
    '@serafort/platform-core',
  )
  return {
    ...actual,
    apiClient: {
      post: vi.fn(),
      get: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  }
})

const mockedPost = vi.mocked(apiClient.post)

describe('mfaService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('verifyMfaCode posts mfa_token and code (never bare userId)', async () => {
    mockedPost.mockResolvedValue({
      data: { verified: true, token: 'access-123' },
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      config: {},
      ok: true,
    })

    await mfaService.verifyMfaCode('mfa-challenge-tok', '123456')

    expect(mockedPost).toHaveBeenCalledTimes(1)
    expect(mockedPost).toHaveBeenCalledWith(ENDPOINTS.auth.mfa.verifyLogin, {
      mfa_token: 'mfa-challenge-tok',
      code: '123456',
    })
  })

  it('stepUp.getChallenge posts to F-028 passkey step-up options endpoint', async () => {
    mockedPost.mockResolvedValue({
      data: { challenge: 'chal-abc', rpId: 'localhost', userVerification: 'required' },
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      config: {},
      ok: true,
    })

    const res = await mfaService.stepUp.getChallenge('revoke_session')

    expect(mockedPost).toHaveBeenCalledTimes(1)
    expect(mockedPost).toHaveBeenCalledWith(ENDPOINTS.auth.mfa.stepUp.passkeyOptions, {})
    expect(res.data.challenge).toBe('chal-abc')
    expect(res.data.action).toBe('revoke_session')
  })

  it('stepUp.verifyBiometric posts to F-029 passkey step-up verify endpoint and normalizes response', async () => {
    mockedPost.mockResolvedValue({
      data: {
        verified: true,
        user: { id: 'usr-uuid-1', email: 'admin@example.com' },
      },
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      config: {},
      ok: true,
    })

    const assertion = {
      id: 'cred-1',
      rawId: 'cred-1',
      type: 'public-key' as const,
      response: {
        clientDataJSON: 'cdj',
        authenticatorData: 'ad',
        signature: 'sig',
      },
      clientExtensionResults: {},
    }

    const res = await mfaService.stepUp.verifyBiometric(assertion)

    expect(mockedPost).toHaveBeenCalledTimes(1)
    expect(mockedPost).toHaveBeenCalledWith(ENDPOINTS.auth.mfa.stepUp.passkeyVerify, assertion)
    expect(res.data.success).toBe(true)
    expect(res.data.userId).toBe('usr-uuid-1')
    expect(res.data.elevationToken).toMatch(/^elevated-passkey-/)
    expect(res.data.expiresAt).toBeGreaterThan(Date.now())
  })
})
