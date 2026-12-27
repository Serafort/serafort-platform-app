import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiClient } from '@serafort/platform-core'
import auditChainService, { isPlatformScopeError } from './audit-chain.service'

vi.mock('@serafort/platform-core', async () => {
  const actual = await vi.importActual('@serafort/platform-core')
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  }
})

const createMockResponse = (data: any) => ({
  data,
  status: 200,
  statusText: 'OK',
  ok: true,
  headers: new Headers(),
  config: {} as any,
})

describe('isPlatformScopeError', () => {
  it('recognises the backend refusal on the response body', () => {
    expect(isPlatformScopeError({ data: { code: 'E_PLATFORM_SCOPE_REQUIRED' } })).toBe(true)
  })

  it('recognises the refusal on a flattened error', () => {
    expect(isPlatformScopeError({ code: 'E_PLATFORM_SCOPE_REQUIRED' })).toBe(true)
  })

  it('does not treat an ordinary failure as a scope refusal', () => {
    // A 500 must keep rendering as an error. Mistaking it for a scope refusal
    // would tell an operator the chain is "not for them" while it is actually
    // broken — the one message that must never be wrong here.
    expect(isPlatformScopeError({ status: 500, data: { code: 'E_INTERNAL' } })).toBe(false)
    expect(isPlatformScopeError(null)).toBe(false)
    expect(isPlatformScopeError(undefined)).toBe(false)
  })
})
