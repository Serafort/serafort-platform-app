import { API_CONTRACTS, apiClient } from '@serafort/platform-store'
import { API_ENDPOINTS, type IspmAppListResponse, type IspmAppStatusResponse } from '@serafort/api-contracts'
import { callAgentTool } from '../services/agent.service'
import { McpNetworkError, type McpResult } from '../mcp/gatewayClient'

export type MissionId = 'blastRadius' | 'shadowAi' | 'agentIdentity'

export const MISSION_IDS: readonly MissionId[] = ['blastRadius', 'shadowAi', 'agentIdentity']

export type StepKey =
  | 'inspect'
  | 'simulate'
  | 'apply'
  | 'listApps'
  | 'quarantine'
  | 'introspect'
  | 'roles'

/** Which steps a mission walks through, in order. The UI lists them before the first click. */
export const MISSION_STEPS: Record<MissionId, readonly StepKey[]> = {
  blastRadius: ['inspect', 'simulate', 'apply'],
  shadowAi: ['listApps', 'quarantine'],
  agentIdentity: ['introspect', 'roles'],
}

export type FailureCode = 'network' | 'unauthorized' | 'forbidden' | 'rate_limited' | 'rejected' | 'unexpected'

export interface StepFailure {
  code: FailureCode
  /** The server's own words for a rejection; shown as detail, never as the headline. */
  message?: string
}

export interface StepReport {
  key: StepKey
  status: 'running' | 'done' | 'failed'
  /** Numbers and names the step's label interpolates. Never a secret. */
  values?: Record<string, string | number>
  failure?: StepFailure
}

export interface MissionResult {
  id: MissionId
  ok: boolean
  /** A tier 3 call was staged for an administrator instead of run: the point of the first mission. */
  pendingApproval?: { approvalId: string; expiresAt: string | null }
}

export interface MissionDeps {
  callTool: <T = unknown>(
    tool: string,
    params?: Record<string, unknown>,
    options?: { reason?: string }
  ) => Promise<McpResult<T>>
  listIspmApps: () => Promise<IspmAppListResponse>
  quarantineApp: (id: string) => Promise<IspmAppStatusResponse>
  newId: () => string
}

export const defaultMissionDeps: MissionDeps = {
  callTool: (tool, params, options) => callAgentTool(tool, params, options),
  listIspmApps: async () => (await apiClient.execute(API_CONTRACTS.ispm.apps, [])).data,
  // A parameterised path: `execute` takes only argument-less contracts, so the path comes from the endpoint map.
  quarantineApp: async (id) =>
    (await apiClient.patch<IspmAppStatusResponse>(API_ENDPOINTS.ispm.app(id), { status: 'quarantined' })).data,
  newId: () => crypto.randomUUID(),
}

/**
 * The change the first mission proposes: stop plain members reading customer data. It is the same object
 * for the simulation and for the apply, because `policy.apply_prod` is only accepted for rules this token
 * has just simulated, compared by digest.
 */
export const DEMO_POLICY_RULES = [
  { effect: 'deny', roles: ['user'], actions: ['read'], resources: ['customer_data'] },
] as const

const APPLY_REASON = 'Demo: tighten production access to customer data'

interface ToolBody<T> {
  result?: T
  approval?: { approvalId?: string; expiresAt?: string | null }
  error?: string
  message?: string
}

function failureFromStatus(status: number, body: { error?: string; message?: string } | null): StepFailure {
  if (status === 401) return { code: 'unauthorized' }
  if (status === 403) return { code: 'forbidden', message: body?.error ?? body?.message }
  if (status === 429) return { code: 'rate_limited' }
  return { code: 'rejected', message: body?.error ?? body?.message }
}

function failureFromError(error: unknown): StepFailure {
  if (error instanceof McpNetworkError) return { code: 'network' }
  const status = (error as { response?: { status?: number }; status?: number })?.response?.status ??
    (error as { status?: number })?.status
  if (typeof status === 'number') return failureFromStatus(status, null)
  return { code: 'unexpected', message: error instanceof Error ? error.message : undefined }
}

class StepError extends Error {
  constructor(readonly failure: StepFailure) {
    super(failure.message ?? failure.code)
  }
}

export type StepListener = (report: StepReport) => void

async function step<T>(
  key: StepKey,
  onStep: StepListener,
  run: () => Promise<{ value: T; values?: StepReport['values'] }>
): Promise<T> {
  onStep({ key, status: 'running' })
  try {
    const { value, values } = await run()
    onStep({ key, status: 'done', values })
    return value
  } catch (error) {
    const failure = error instanceof StepError ? error.failure : failureFromError(error)
    onStep({ key, status: 'failed', failure })
    throw new StepError(failure)
  }
}

/** A gateway call that must come back with one of `accepted`; anything else is a failed step. */
async function tool<T>(
  deps: MissionDeps,
  name: string,
  params: Record<string, unknown> | undefined,
  accepted: number[],
  options?: { reason?: string }
): Promise<McpResult<ToolBody<T>>> {
  const response = await deps.callTool<ToolBody<T>>(name, params, options)
  if (!accepted.includes(response.status)) throw new StepError(failureFromStatus(response.status, response.body))
  return response
}

const count = (value: unknown): number => (Array.isArray(value) ? value.length : 0)

async function blastRadius(deps: MissionDeps, onStep: StepListener): Promise<MissionResult> {
  const access = await step('inspect', onStep, async () => {
    const { body } = await tool<{ roles?: unknown[]; policies?: Array<{ id: string }> }>(
      deps,
      'tenant.inspect_access',
      undefined,
      [200]
    )
    const policyId = body.result?.policies?.[0]?.id
    if (!policyId) throw new StepError({ code: 'rejected', message: 'The demo tenant has no access policy.' })
    return {
      value: policyId,
      values: { roles: count(body.result?.roles), policies: count(body.result?.policies) },
    }
  })

  const proposal = { policyId: access, rules: DEMO_POLICY_RULES }

  await step('simulate', onStep, async () => {
    const { body } = await tool<{ membersAffected?: number; membersTotal?: number; severity?: string }>(
      deps,
      'policy.simulate_blast_radius',
      proposal,
      [200]
    )
    return {
      value: null,
      values: {
        affected: body.result?.membersAffected ?? 0,
        total: body.result?.membersTotal ?? 0,
        severity: body.result?.severity ?? 'none',
      },
    }
  })

  const approval = await step('apply', onStep, async () => {
    const response = await tool(
      deps,
      'policy.apply_prod',
      { ...proposal, changesetId: deps.newId() },
      [200, 202],
      { reason: APPLY_REASON }
    )
    const staged = response.status === 202 ? response.body.approval : undefined
    return {
      value: staged,
      values: { staged: staged ? 1 : 0, approvalId: staged?.approvalId ?? '' },
    }
  })

  return {
    id: 'blastRadius',
    ok: true,
    pendingApproval: approval?.approvalId
      ? { approvalId: approval.approvalId, expiresAt: approval.expiresAt ?? null }
      : undefined,
  }
}

async function shadowAi(deps: MissionDeps, onStep: StepListener): Promise<MissionResult> {
  const target = await step('listApps', onStep, async () => {
    const { apps = [], aiAppsCount = 0 } = await deps.listIspmApps()
    // The riskiest app not yet quarantined: the one a security team would act on first.
    const candidate = apps
      .filter((app) => app.status !== 'quarantined')
      .sort((a, b) => (b.riskScore ?? 0) - (a.riskScore ?? 0))[0]
    if (!candidate) throw new StepError({ code: 'rejected', message: 'Every discovered app is already quarantined.' })
    return { value: candidate, values: { apps: apps.length, ai: aiAppsCount, name: candidate.name } }
  })

  await step('quarantine', onStep, async () => {
    const { app } = await deps.quarantineApp(target.id)
    return { value: null, values: { name: app?.name ?? target.name } }
  })

  return { id: 'shadowAi', ok: true }
}

async function agentIdentity(deps: MissionDeps, onStep: StepListener): Promise<MissionResult> {
  await step('introspect', onStep, async () => {
    const { body } = await tool<{
      name?: string
      remainingSeconds?: number
      intents?: unknown[] | { allowedIntents?: unknown[] }
    }>(deps, 'agent.introspect_token', undefined, [200])
    const intents = body.result?.intents
    return {
      value: null,
      values: {
        name: body.result?.name ?? '',
        minutes: Math.floor((body.result?.remainingSeconds ?? 0) / 60),
        // The gateway returns the token's stored `intents` object ({ allowedTools, allowedIntents, … }).
        intents: count(Array.isArray(intents) ? intents : intents?.allowedIntents),
      },
    }
  })

  await step('roles', onStep, async () => {
    const { body } = await tool<{ roles?: unknown[]; policies?: unknown[] }>(
      deps,
      'tenant.inspect_access',
      undefined,
      [200]
    )
    return { value: null, values: { roles: count(body.result?.roles), policies: count(body.result?.policies) } }
  })

  return { id: 'agentIdentity', ok: true }
}

const MISSIONS: Record<MissionId, (deps: MissionDeps, onStep: StepListener) => Promise<MissionResult>> = {
  blastRadius,
  shadowAi,
  agentIdentity,
}

/**
 * Runs one mission, reporting each step as it starts and ends. Never throws: a failed step has already been
 * reported and the result says `ok: false`, so the widget needs one code path for both outcomes.
 */
export async function runMission(
  id: MissionId,
  onStep: StepListener,
  deps: MissionDeps = defaultMissionDeps
): Promise<MissionResult> {
  try {
    return await MISSIONS[id](deps, onStep)
  } catch {
    return { id, ok: false }
  }
}
