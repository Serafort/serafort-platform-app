import { beforeEach, describe, expect, it, vi } from 'vitest'
import vectors from '../mcp/__fixtures__/signing-vectors.json'
import { sandboxService } from './sandbox.service'
import { useSandboxStore } from '../store/sandboxStore'
import { callAgentTool } from './agent.service'

vi.mock('@serafort/platform-store', () => ({ apiClient: { baseURL: 'https://sandbox.example.com' } }))
vi.mock('@serafort/api-contracts', () => ({
  API_ENDPOINTS: { mcp: { tools: '/api/v1/mcp/tools', execute: '/api/v1/mcp/execute' } },
}))
vi.mock('./sandbox.service', () => ({
  sandboxService: { launch: vi.fn(), establishSession: vi.fn(), renewAgent: vi.fn() },
}))

const HOUR = 3_600_000
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const tokenOf = (init: RequestInit) => (init.headers as Record<string, string>).authorization

async function launched() {
  vi.mocked(sandboxService.launch).mockResolvedValue({
    accessToken: 'jwt',
    refreshToken: null,
    user: { id: 'u1', email: 'owner@sandbox.invalid', name: 'V' },
    organization: { id: 'o1', slug: 'sandbox-x', name: 'Sandbox X' },
    expiresAt: new Date(Date.now() + 4 * HOUR).toISOString(),
    sandboxAgent: {
      token: vectors.rawToken,
      tokenId: 't1',
      name: 'claude-code-sandbox',
      did: vectors.identity.did,
      privateKeyJwk: vectors.identity.privateJwk as never,
      tools: [],
      intents: [],
      expiresAt: new Date(Date.now() + HOUR).toISOString(),
    },
  })
  vi.mocked(sandboxService.establishSession).mockResolvedValue(undefined)
  await useSandboxStore.getState().start()
}

beforeEach(() => {
  useSandboxStore.getState().reset()
  vi.clearAllMocks()
})

describe('callAgentTool', () => {
  it('signs a call with the launch agent against the API origin', async () => {
    await launched()
    const fetchImpl = vi.fn(async () => reply(200, { result: 1 }))
    const result = await callAgentTool('tenant.inspect_access', {}, { fetchImpl })

    expect(result).toEqual({ status: 200, body: { result: 1 } })
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://sandbox.example.com/api/v1/mcp/execute')
    expect(tokenOf(init)).toBe(`Bearer ${vectors.rawToken}`)
    expect(sandboxService.renewAgent).not.toHaveBeenCalled()
  })

  it('renews once and retries when the gateway says the token lapsed', async () => {
    await launched()
    const fresh = 'sft_agt_' + 'c'.repeat(64)
    vi.mocked(sandboxService.renewAgent).mockResolvedValue({
      token: fresh,
      tokenId: 't2',
      name: 'claude-code-sandbox',
      did: vectors.identity.did,
      tools: [],
      intents: [],
      expiresAt: new Date(Date.now() + HOUR).toISOString(),
    })
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(reply(401, { error: 'expired' }))
      .mockResolvedValueOnce(reply(200, { ok: true }))

    const result = await callAgentTool('tenant.inspect_access', {}, { fetchImpl })
    expect(result.status).toBe(200)
    expect(fetchImpl).toHaveBeenCalledTimes(2)
    expect(tokenOf(fetchImpl.mock.calls[0][1])).toBe(`Bearer ${vectors.rawToken}`)
    expect(tokenOf(fetchImpl.mock.calls[1][1])).toBe(`Bearer ${fresh}`)
    expect(sandboxService.renewAgent).toHaveBeenCalledTimes(1)
  })

  it('does not loop: a second 401 is returned as it is', async () => {
    await launched()
    vi.mocked(sandboxService.renewAgent).mockResolvedValue({
      token: 'sft_agt_' + 'd'.repeat(64),
      tokenId: 't3',
      name: 'claude-code-sandbox',
      did: vectors.identity.did,
      tools: [],
      intents: [],
      expiresAt: new Date(Date.now() + HOUR).toISOString(),
    })
    const fetchImpl = vi.fn(async () => reply(401, { error: 'no' }))
    const result = await callAgentTool('x', {}, { fetchImpl })
    expect(result.status).toBe(401)
    expect(fetchImpl).toHaveBeenCalledTimes(2)
  })

  it('passes a staged tier 3 call through as a 202', async () => {
    await launched()
    const fetchImpl = vi.fn(async () => reply(202, { approval: { id: 'a1' } }))
    const result = await callAgentTool('policy.apply_prod', { policyId: 'p' }, { fetchImpl, reason: 'tighten' })
    expect(result.status).toBe(202)
  })
})
