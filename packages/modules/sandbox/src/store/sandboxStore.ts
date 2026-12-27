import { create } from 'zustand'
import type { SandboxAgentGrantDto, SandboxLaunchData } from '@serafort/api-contracts'
import { generateAgentIdentity, isEd25519Supported, type AgentIdentity } from '../mcp/identity'
import { sandboxService } from '../services/sandbox.service'
import { isAgentTokenStale } from '../time'
import { clearTenantInfo, loadTenantInfo, saveTenantInfo, type SandboxTenantInfo } from './storedTenant'

/** The demo agent as this page holds it: the grant plus the key that signs for it. Memory only. */
export interface SandboxAgentCredentials extends SandboxAgentGrantDto {
  identity: AgentIdentity
}

export type SandboxStatus = 'idle' | 'launching' | 'ready' | 'error'

export type SandboxFailure = 'unavailable' | 'rate_limited' | 'failed'

export interface SandboxState {
  status: SandboxStatus
  failure: SandboxFailure | null
  /** The launch response without the agent: who the visitor is and when the tenant dies. */
  session: Omit<SandboxLaunchData, 'sandboxAgent'> | null
  agent: SandboxAgentCredentials | null
  /** What the countdown banner shows; also restored after a reload, when `session` is gone. */
  tenant: SandboxTenantInfo | null
  /** Null until probed. False sends the tour down the CLI path. */
  canSignInBrowser: boolean | null

  start: () => Promise<void>
  /**
   * Picks a visit back up after a reload: the cookie signed the app in again, this restores the countdown.
   * The agent key is not restored (it was memory-only); `ensureFreshAgent` makes a new one on first use.
   * Does nothing without a stored, unexpired tenant.
   */
  resume: () => Promise<void>
  /**
   * A usable agent token, renewing it first when it is missing or within two minutes of expiring.
   * `force` renews even a token that looks fresh (the gateway said 401).
   */
  ensureFreshAgent: (options?: { now?: number; force?: boolean }) => Promise<SandboxAgentCredentials>
  reset: () => void
}

function classify(error: unknown): SandboxFailure {
  const status = (error as { response?: { status?: number }; status?: number })?.response?.status ??
    (error as { status?: number })?.status
  if (status === 404) return 'unavailable'
  if (status === 429) return 'rate_limited'
  return 'failed'
}

// A renewal in flight, shared: two tour steps clicked together mint one token, not two.
let renewing: Promise<SandboxAgentCredentials> | null = null
// A launch in flight: a double click must not create two tenants.
let launching: Promise<void> | null = null

export const useSandboxStore = create<SandboxState>()((set, get) => ({
  status: 'idle',
  failure: null,
  session: null,
  agent: null,
  tenant: null,
  canSignInBrowser: null,

  resume: async () => {
    if (get().status !== 'idle') return
    const tenant = loadTenantInfo()
    if (!tenant) return
    const canSignInBrowser = await isEd25519Supported()
    // A launch may have started while the probe ran; it owns the state then.
    if (get().status !== 'idle') return
    set({ status: 'ready', tenant, canSignInBrowser })
  },

  start: () => {
    if (get().status === 'ready') return Promise.resolve()
    if (launching) return launching
    launching = (async () => {
      set({ status: 'launching', failure: null })
      try {
        const { sandboxAgent, ...session } = await sandboxService.launch()
        await sandboxService.establishSession(session)
        const canSignInBrowser = await isEd25519Supported()
        const tenant = { expiresAt: session.expiresAt, organizationName: session.organization.name }
        saveTenantInfo(tenant)
        set({
          status: 'ready',
          session,
          tenant,
          canSignInBrowser,
          // The launch returned the key with the token, once: this page is the only holder.
          agent: sandboxAgent
            ? {
                token: sandboxAgent.token,
                tokenId: sandboxAgent.tokenId,
                name: sandboxAgent.name,
                did: sandboxAgent.did,
                tools: sandboxAgent.tools,
                intents: sandboxAgent.intents,
                expiresAt: sandboxAgent.expiresAt,
                identity: {
                  privateJwk: sandboxAgent.privateKeyJwk,
                  publicJwk: {
                    kty: 'OKP',
                    crv: 'Ed25519',
                    x: sandboxAgent.privateKeyJwk.x,
                  },
                  did: sandboxAgent.did,
                },
              }
            : null,
        })
      } catch (error) {
        set({ status: 'error', failure: classify(error) })
      } finally {
        launching = null
      }
    })()
    return launching
  },

  ensureFreshAgent: ({ now = Date.now(), force = false } = {}) => {
    const { status, agent, canSignInBrowser } = get()
    if (status !== 'ready') {
      return Promise.reject(new Error('The sandbox has not been launched.'))
    }
    if (agent && !force && !isAgentTokenStale(agent.expiresAt, now)) return Promise.resolve(agent)
    if (renewing) return renewing

    renewing = (async () => {
      try {
        // Keep the key we have: the token is what expires, and the same did:key needs no new binding.
        let identity = agent?.identity
        if (!identity) {
          // After a reload the page lost the launch's one-off key. Make our own; only its did goes out.
          if (canSignInBrowser === false) {
            throw new Error('This browser cannot sign agent requests; use the CLI path.')
          }
          identity = await generateAgentIdentity()
        }
        const grant = await sandboxService.renewAgent(identity.did)
        const renewed: SandboxAgentCredentials = { ...grant, identity }
        set({ agent: renewed })
        return renewed
      } finally {
        renewing = null
      }
    })()
    return renewing
  },

  reset: () => {
    renewing = null
    launching = null
    clearTenantInfo()
    set({ status: 'idle', failure: null, session: null, agent: null, tenant: null, canSignInBrowser: null })
  },
}))
