import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SandboxAgentGrantDto, SandboxLaunchData } from '@serafort/api-contracts'
import vectors from '../mcp/__fixtures__/signing-vectors.json'
import { sandboxService } from '../services/sandbox.service'
import { useSandboxStore } from './sandboxStore'

vi.mock('../services/sandbox.service', () => ({
  sandboxService: { launch: vi.fn(), establishSession: vi.fn(), renewAgent: vi.fn() },
}))

const HOUR = 3_600_000
const iso = (ms: number) => new Date(ms).toISOString()
const launch = vi.mocked(sandboxService.launch)
const establishSession = vi.mocked(sandboxService.establishSession)
const renewAgent = vi.mocked(sandboxService.renewAgent)

function launchData(agentExpiresInMs = HOUR, withAgent = true): SandboxLaunchData {
  return {
    accessToken: 'jwt',
    refreshToken: null,
    user: { id: 'u1', email: 'owner@sandbox.invalid', name: 'Sandbox Visitor' },
    organization: { id: 'o1', slug: 'sandbox-abcd1234', name: 'Sandbox ABCD1234' },
    expiresAt: iso(Date.now() + 4 * HOUR),
    sandboxAgent: withAgent
      ? {
          token: vectors.rawToken,
          tokenId: 't1',
          name: 'claude-code-sandbox',
          did: vectors.identity.did,
          privateKeyJwk: vectors.identity.privateJwk as never,
          tools: ['agent.introspect_token'],
          intents: ['agent:introspect'],
          expiresAt: iso(Date.now() + agentExpiresInMs),
        }
      : null,
  }
}

const grant = (over: Partial<SandboxAgentGrantDto> = {}): SandboxAgentGrantDto => ({
  token: 'sft_agt_' + 'b'.repeat(64),
  tokenId: 't2',
  name: 'claude-code-sandbox',
  did: vectors.identity.did,
  tools: ['agent.introspect_token'],
  intents: ['agent:introspect'],
  expiresAt: iso(Date.now() + HOUR),
  ...over,
})

beforeEach(() => {
  useSandboxStore.getState().reset()
  vi.clearAllMocks()
  establishSession.mockResolvedValue(undefined)
})

describe('start', () => {
  it('launches, signs the app in and keeps the agent with the key the launch returned', async () => {
    launch.mockResolvedValue(launchData())
    await useSandboxStore.getState().start()

    const state = useSandboxStore.getState()
    expect(state.status).toBe('ready')
    expect(establishSession).toHaveBeenCalledWith(expect.objectContaining({ accessToken: 'jwt' }))
    expect(state.session?.organization.slug).toBe('sandbox-abcd1234')
    expect(state.session).not.toHaveProperty('sandboxAgent')
    expect(state.agent?.token).toBe(vectors.rawToken)
    expect(state.agent?.identity.did).toBe(vectors.identity.did)
    expect(state.agent?.identity.publicJwk.x).toBe(vectors.identity.publicJwk.x)
    expect(state.canSignInBrowser).toBe(true)
  })

  it('is ready without an agent while the agent subsystem is dark', async () => {
    launch.mockResolvedValue(launchData(HOUR, false))
    await useSandboxStore.getState().start()
    expect(useSandboxStore.getState()).toMatchObject({ status: 'ready', agent: null })
  })

  it('launches once however many times it is asked at the same time', async () => {
    launch.mockResolvedValue(launchData())
    await Promise.all([useSandboxStore.getState().start(), useSandboxStore.getState().start()])
    expect(launch).toHaveBeenCalledTimes(1)
    await useSandboxStore.getState().start()
    expect(launch).toHaveBeenCalledTimes(1)
  })

  it.each([
    [{ response: { status: 404 } }, 'unavailable'],
    [{ response: { status: 429 } }, 'rate_limited'],
    [{ response: { status: 500 } }, 'failed'],
    [new Error('boom'), 'failed'],
  ])('reports a failed launch as %j → %s, and can be retried', async (error, failure) => {
    launch.mockRejectedValueOnce(error)
    await useSandboxStore.getState().start()
    expect(useSandboxStore.getState()).toMatchObject({ status: 'error', failure })

    launch.mockResolvedValueOnce(launchData())
    await useSandboxStore.getState().start()
    expect(useSandboxStore.getState()).toMatchObject({ status: 'ready', failure: null })
  })

  it('does not call the tenant ready when the session could not be established', async () => {
    launch.mockResolvedValue(launchData())
    establishSession.mockRejectedValueOnce(new Error('no session'))
    await useSandboxStore.getState().start()
    expect(useSandboxStore.getState()).toMatchObject({ status: 'error', failure: 'failed', agent: null })
  })
})

describe('ensureFreshAgent', () => {
  it('refuses before the sandbox is launched', async () => {
    await expect(useSandboxStore.getState().ensureFreshAgent()).rejects.toThrow(/not been launched/)
  })

  it('hands back the current agent while its token has more than two minutes left', async () => {
    launch.mockResolvedValue(launchData())
    await useSandboxStore.getState().start()
    const agent = await useSandboxStore.getState().ensureFreshAgent()
    expect(agent.token).toBe(vectors.rawToken)
    expect(renewAgent).not.toHaveBeenCalled()
  })

  it('renews inside the two-minute margin, keeping the same key and binding', async () => {
    launch.mockResolvedValue(launchData(90_000))
    await useSandboxStore.getState().start()
    renewAgent.mockResolvedValue(grant())

    const agent = await useSandboxStore.getState().ensureFreshAgent()
    expect(renewAgent).toHaveBeenCalledWith(vectors.identity.did)
    expect(agent.token).toBe('sft_agt_' + 'b'.repeat(64))
    expect(agent.identity.privateJwk.d).toBe(vectors.identity.privateJwk.d)
    expect(useSandboxStore.getState().agent?.tokenId).toBe('t2')
  })

  it('renews an expired token and when forced', async () => {
    launch.mockResolvedValue(launchData(-1000))
    await useSandboxStore.getState().start()
    renewAgent.mockResolvedValue(grant())
    await useSandboxStore.getState().ensureFreshAgent()
    expect(renewAgent).toHaveBeenCalledTimes(1)

    await useSandboxStore.getState().ensureFreshAgent()
    expect(renewAgent).toHaveBeenCalledTimes(1)
    await useSandboxStore.getState().ensureFreshAgent({ force: true })
    expect(renewAgent).toHaveBeenCalledTimes(2)
  })

  it('makes one renewal for calls made together', async () => {
    launch.mockResolvedValue(launchData(-1000))
    await useSandboxStore.getState().start()
    renewAgent.mockResolvedValue(grant())
    const [a, b] = await Promise.all([
      useSandboxStore.getState().ensureFreshAgent(),
      useSandboxStore.getState().ensureFreshAgent(),
    ])
    expect(renewAgent).toHaveBeenCalledTimes(1)
    expect(a).toBe(b)
  })

  it('makes its own key, and sends only its did, when the launch gave no agent', async () => {
    launch.mockResolvedValue(launchData(HOUR, false))
    await useSandboxStore.getState().start()
    renewAgent.mockImplementation(async (did) => grant({ did }))

    const agent = await useSandboxStore.getState().ensureFreshAgent()
    const did = renewAgent.mock.calls[0][0]
    expect(did).toMatch(/^did:key:z6Mk/)
    expect(agent.identity.did).toBe(did)
    expect(agent.identity.privateJwk.d).toBeTruthy()
    expect(JSON.stringify(renewAgent.mock.calls)).not.toContain(agent.identity.privateJwk.d)
  })

  it('can try again after a failed renewal', async () => {
    launch.mockResolvedValue(launchData(-1000))
    await useSandboxStore.getState().start()
    renewAgent.mockRejectedValueOnce(new Error('503'))
    await expect(useSandboxStore.getState().ensureFreshAgent()).rejects.toThrow('503')

    renewAgent.mockResolvedValueOnce(grant())
    await expect(useSandboxStore.getState().ensureFreshAgent()).resolves.toMatchObject({ tokenId: 't2' })
  })
})

describe('the countdown across a reload', () => {
  const memory = new Map<string, string>()

  beforeEach(() => {
    memory.clear()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => void memory.set(k, v),
      removeItem: (k: string) => void memory.delete(k),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('remembers when the tenant dies and what it is called, and never the tokens', async () => {
    launch.mockResolvedValue(launchData())
    await useSandboxStore.getState().start()

    const stored = [...memory.values()].join('')
    expect(useSandboxStore.getState().tenant).toMatchObject({ organizationName: 'Sandbox ABCD1234' })
    expect(stored).toContain('Sandbox ABCD1234')
    expect(stored).not.toContain('jwt')
    expect(stored).not.toContain(vectors.rawToken)
    expect(stored).not.toContain(vectors.identity.privateJwk.d)
  })

  it('resumes from the stored tenant without an agent, and makes a key of its own on first use', async () => {
    launch.mockResolvedValue(launchData())
    await useSandboxStore.getState().start()
    const { tenant } = useSandboxStore.getState()

    // A reload: the page's memory is gone, the storage is not.
    useSandboxStore.setState({ status: 'idle', session: null, agent: null, tenant: null, canSignInBrowser: null })
    await useSandboxStore.getState().resume()

    expect(useSandboxStore.getState()).toMatchObject({ status: 'ready', tenant, agent: null })

    renewAgent.mockImplementation(async (did) => grant({ did }))
    const agent = await useSandboxStore.getState().ensureFreshAgent()
    expect(agent.identity.did).toMatch(/^did:key:z6Mk/)
    expect(renewAgent).toHaveBeenCalledWith(agent.identity.did)
  })

  it('does nothing without a stored tenant, and forgets one that has expired', async () => {
    await useSandboxStore.getState().resume()
    expect(useSandboxStore.getState().status).toBe('idle')

    memory.set(
      'serafort.sandbox.tenant',
      JSON.stringify({ expiresAt: new Date(Date.now() - 1000).toISOString(), organizationName: 'Old' })
    )
    await useSandboxStore.getState().resume()
    expect(useSandboxStore.getState().status).toBe('idle')
    expect(memory.size).toBe(0)
  })

  it('forgets the tenant on reset, and survives storage being unavailable', async () => {
    launch.mockResolvedValue(launchData())
    await useSandboxStore.getState().start()
    useSandboxStore.getState().reset()
    expect(memory.size).toBe(0)

    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    })
    launch.mockResolvedValue(launchData())
    await expect(useSandboxStore.getState().start()).resolves.toBeUndefined()
    expect(useSandboxStore.getState().status).toBe('ready')
  })
})
