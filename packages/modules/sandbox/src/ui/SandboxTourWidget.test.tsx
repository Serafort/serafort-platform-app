// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import vectors from '../mcp/__fixtures__/signing-vectors.json'
import { sandboxService } from '../services/sandbox.service'
import { useSandboxStore } from '../store/sandboxStore'
import type { MissionDeps } from '../tour/missions'
import { SandboxTourWidget } from './SandboxTourWidget'
import { renderWithI18n } from './testUtils'

vi.mock('@serafort/platform-store', () => ({
  API_CONTRACTS: {},
  apiClient: { baseURL: 'https://api.example.test' },
  secureTokenManager: {},
  useAppStore: Object.assign(vi.fn(), { getState: () => ({}) }),
}))
vi.mock('../services/sandbox.service', () => ({
  sandboxService: { launch: vi.fn(), establishSession: vi.fn(), renewAgent: vi.fn() },
}))

const TOKEN = 'sft_agt_' + 'c'.repeat(64)

interface ToolCall {
  tool: string
  params?: Record<string, unknown>
  reason?: string
}

function makeDeps(overrides: Partial<MissionDeps> = {}) {
  const calls: ToolCall[] = []
  const deps: MissionDeps = {
    callTool: vi.fn(async (tool: string, params?: Record<string, unknown>, options?: { reason?: string }) => {
      calls.push({ tool, params, reason: options?.reason })
      switch (tool) {
        case 'tenant.inspect_access':
          return { status: 200, body: { result: { roles: [{}, {}, {}], policies: [{ id: 'policy-1' }] } } }
        case 'policy.simulate_blast_radius':
          return { status: 200, body: { result: { membersAffected: 3, membersTotal: 5, severity: 'medium' } } }
        case 'policy.apply_prod':
          return {
            status: 202,
            body: { approval: { approvalId: 'approval-7', expiresAt: '2030-01-01T00:00:00.000Z' } },
          }
        case 'agent.introspect_token':
          return {
            status: 200,
            // The gateway returns the token's stored `intents` object, not a list.
            body: {
              result: {
                name: 'claude-code-sandbox',
                remainingSeconds: 3000,
                intents: { allowedTools: ['t1', 't2', 't3'], allowedIntents: ['a', 'b'] },
              },
            },
          }
        default:
          return { status: 404, body: { error: 'unknown tool' } }
      }
    }) as MissionDeps['callTool'],
    listIspmApps: vi.fn(async () => ({
      totalCount: 3,
      highRiskCount: 1,
      aiAppsCount: 2,
      apps: [
        { id: 'a1', name: 'Notes AI', domain: null, category: null, riskScore: 40, riskTier: 'medium', status: 'discovered' as const },
        { id: 'a2', name: 'Shadow GPT', domain: null, category: null, riskScore: 90, riskTier: 'high', status: 'discovered' as const },
        { id: 'a3', name: 'Done App', domain: null, category: null, riskScore: 99, riskTier: 'high', status: 'quarantined' as const },
      ],
    })),
    quarantineApp: vi.fn(async (id: string) => ({
      message: 'ok',
      app: { id, name: 'Shadow GPT', domain: null, category: null, riskScore: 90, riskTier: 'high', status: 'quarantined' as const },
    })),
    newId: () => 'changeset-1',
    ...overrides,
  }
  return { deps, calls }
}

const runButtons = () => screen.getAllByRole('button', { name: 'Run' }) as HTMLButtonElement[]

beforeEach(() => {
  useSandboxStore.getState().reset()
  useSandboxStore.setState({ status: 'ready', canSignInBrowser: true })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('<SandboxTourWidget/> missions', () => {
  it('simulates, then asks to apply the same rules, and shows the 202 as pending approval', async () => {
    const { deps, calls } = makeDeps()
    await renderWithI18n(<SandboxTourWidget deps={deps} />)

    fireEvent.click(runButtons()[0])

    await screen.findByText(/Pending approval\. Nothing changed in production\./)
    expect(calls.map((c) => c.tool)).toEqual([
      'tenant.inspect_access',
      'policy.simulate_blast_radius',
      'policy.apply_prod',
    ])

    const [, simulate, apply] = calls
    expect(simulate.params?.policyId).toBe('policy-1')
    // The gateway only accepts an apply for rules it has just seen simulated: they must be identical.
    expect(apply.params?.rules).toEqual(simulate.params?.rules)
    expect(apply.params?.policyId).toBe('policy-1')
    expect(apply.params?.changesetId).toBe('changeset-1')
    expect(apply.reason).toBeTruthy()

    expect(screen.getByText(/3 of 5 members affected · severity medium/)).toBeTruthy()
    expect(screen.getByText(/Staged: waiting for an administrator’s approval \(HTTP 202\)/)).toBeTruthy()
    expect(screen.getByText(/Approval approval-7/)).toBeTruthy()
  })

  it('stops at a rejected simulation and shows the server’s reason, without asking to apply', async () => {
    const { deps, calls } = makeDeps({
      callTool: vi.fn(async (tool: string) => {
        if (tool === 'tenant.inspect_access') {
          return { status: 200, body: { result: { roles: [], policies: [{ id: 'policy-1' }] } } }
        }
        return { status: 422, body: { error: 'rules[0].effect is not valid' } }
      }) as MissionDeps['callTool'],
    })
    await renderWithI18n(<SandboxTourWidget deps={deps} />)

    fireEvent.click(runButtons()[0])

    await screen.findByText('rules[0].effect is not valid')
    expect(screen.getByText('The request was rejected.')).toBeTruthy()
    expect(screen.queryByText(/Pending approval/)).toBeNull()
    expect(deps.callTool).toHaveBeenCalledTimes(2)
    expect(calls.some((c) => c.tool === 'policy.apply_prod')).toBe(false)
    // A failed mission can be run again.
    expect(screen.getAllByRole('button', { name: 'Run' }).length).toBeGreaterThan(0)
  })

  it('quarantines the riskiest app that is not already quarantined', async () => {
    const { deps } = makeDeps()
    await renderWithI18n(<SandboxTourWidget deps={deps} />)

    fireEvent.click(runButtons()[1])

    await screen.findByText('Shadow GPT is quarantined')
    expect(deps.quarantineApp).toHaveBeenCalledWith('a2')
    expect(deps.callTool).not.toHaveBeenCalled()
  })

  it('reads the agent back and counts the intents its token allows', async () => {
    const { deps } = makeDeps()
    await renderWithI18n(<SandboxTourWidget deps={deps} />)

    fireEvent.click(runButtons()[2])

    await screen.findByText('claude-code-sandbox · 50 min left · 2 intents')
  })

  it('runs one mission at a time', async () => {
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => (release = resolve))
    const { deps } = makeDeps({
      listIspmApps: vi.fn(async () => {
        await gate
        return { totalCount: 0, highRiskCount: 0, aiAppsCount: 0, apps: [] }
      }),
    })
    await renderWithI18n(<SandboxTourWidget deps={deps} />)

    fireEvent.click(runButtons()[1])

    await waitFor(() => expect(screen.getByRole('button', { name: 'Running…' })).toBeTruthy())
    for (const button of screen.getAllByRole('button').filter((b) => /^(Run|Running…)$/.test(b.textContent ?? ''))) {
      expect((button as HTMLButtonElement).disabled).toBe(true)
    }
    release()
    await screen.findByText('Every discovered app is already quarantined.')
  })
})

describe('<SandboxTourWidget/> terminal tab', () => {
  const openTerminal = async () => {
    fireEvent.click(screen.getByRole('tab', { name: 'From your terminal' }))
    await screen.findByText('npx -y @serafort/mcp-server init')
  }

  it('shows the init command, validates the pasted did:key, and prints the claude mcp add snippet with the token', async () => {
    vi.mocked(sandboxService.renewAgent).mockResolvedValue({
      token: TOKEN,
      tokenId: 't1',
      name: 'claude-code-sandbox',
      did: vectors.identity.did,
      tools: [],
      intents: [],
      expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    })
    await renderWithI18n(<SandboxTourWidget deps={makeDeps().deps} />)
    await openTerminal()

    const input = screen.getByLabelText('2. Paste the did:key it prints') as HTMLInputElement
    const submit = screen.getByRole('button', { name: 'Get my token' }) as HTMLButtonElement
    expect(submit.disabled).toBe(true)

    fireEvent.change(input, { target: { value: 'not-a-did' } })
    fireEvent.blur(input)
    expect(screen.getByText('That does not look like a did:key.')).toBeTruthy()
    expect(submit.disabled).toBe(true)

    fireEvent.change(input, { target: { value: vectors.identity.did } })
    expect(submit.disabled).toBe(false)
    fireEvent.click(submit)

    await screen.findByText(/claude mcp add serafort/)
    expect(sandboxService.renewAgent).toHaveBeenCalledWith(vectors.identity.did)
    const snippet = screen.getByLabelText('3. Register the server with Claude Code').textContent ?? ''
    expect(snippet).toContain('--env SERAFORT_URL=https://api.example.test')
    expect(snippet).toContain(`--env SERAFORT_AGENT_TOKEN=${TOKEN}`)
    expect(snippet).toContain('-- npx -y @serafort/mcp-server')
  })

  it('says so when the token cannot be issued', async () => {
    vi.mocked(sandboxService.renewAgent).mockRejectedValue(new Error('422'))
    await renderWithI18n(<SandboxTourWidget deps={makeDeps().deps} />)
    await openTerminal()

    fireEvent.change(screen.getByLabelText('2. Paste the did:key it prints'), {
      target: { value: vectors.identity.did },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get my token' }))

    await screen.findByText('The token could not be issued. Check the did:key and try again.')
    expect(screen.queryByText(/claude mcp add serafort/)).toBeNull()
  })
})

describe('<SandboxTourWidget/> when the browser cannot sign with Ed25519', () => {
  beforeEach(() => {
    useSandboxStore.setState({ canSignInBrowser: false })
  })

  it('keeps the missions that need the in-browser key off and points to the terminal, leaving the ISPM one usable', async () => {
    await renderWithI18n(<SandboxTourWidget deps={makeDeps().deps} />)

    expect(screen.getByText(/Your browser cannot sign agent requests/)).toBeTruthy()
    const [blastRadius, shadowAi, identity] = runButtons()
    expect(blastRadius.disabled).toBe(true)
    expect(identity.disabled).toBe(true)
    // Quarantine goes through the visitor's own session, not the agent key.
    expect(shadowAi.disabled).toBe(false)
  })

  it('explains on the terminal tab that this is the way to try the agent', async () => {
    await renderWithI18n(<SandboxTourWidget deps={makeDeps().deps} />)
    fireEvent.click(screen.getByRole('tab', { name: 'From your terminal' }))
    await screen.findByText(/This browser cannot sign requests itself/)
    expect(screen.getByText('npx -y @serafort/mcp-server init')).toBeTruthy()
  })
})

describe('<SandboxTourWidget/> collapse', () => {
  it('collapses to a button and opens again', async () => {
    await renderWithI18n(<SandboxTourWidget deps={makeDeps().deps} />)
    fireEvent.click(screen.getByRole('button', { name: 'Collapse the guided tour' }))
    expect(screen.queryByRole('tab', { name: 'Missions' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Open the guided tour' }))
    expect(screen.getByRole('tab', { name: 'Missions' })).toBeTruthy()
  })
})
