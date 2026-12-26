import { API_ENDPOINTS } from '@serafort/api-contracts'
import type { AgentIdentity } from './identity'
import { signRequest } from './signing'

export interface McpResult<T = unknown> {
  /** HTTP status of the gateway. 202 with `body.approval` means a tier 3 call was staged, not run. */
  status: number
  body: T
}

/** The gateway could not be reached at all (network, CORS, blocked): there is no status to report. */
export class McpNetworkError extends Error {
  constructor(message = 'Could not reach the agent gateway.') {
    super(message)
    this.name = 'McpNetworkError'
  }
}

export interface McpGatewayClientOptions {
  /** Origin of the API, no trailing slash needed. */
  baseUrl: string
  /** The `sft_agt_` token. */
  token: string
  /** Required for the tools that need a bound token; the gateway signs-checks every call of a bound token. */
  identity: AgentIdentity
  fetchImpl?: typeof fetch
}

/**
 * Calls the agent gateway (`/api/v1/mcp/*`) with an agent token, signing each request with the visitor's
 * in-browser key, the way the CLI bridge does (`mcp-server/src/gateway_client.mjs`). It does not use the
 * app's `apiClient`: that one carries the user's session token, and the gateway authenticates the agent
 * token instead.
 */
export class McpGatewayClient {
  private readonly baseUrl: string

  constructor(private readonly options: McpGatewayClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '')
  }

  listTools<T = { tools: unknown[] }>(): Promise<McpResult<T>> {
    return this.request('GET', API_ENDPOINTS.mcp.tools)
  }

  execute<T = unknown>(call: {
    tool: string
    params?: Record<string, unknown>
    reason?: string
  }): Promise<McpResult<T>> {
    const payload: Record<string, unknown> = {
      tool: call.tool,
      intent: call.tool,
      params: call.params ?? {},
    }
    if (call.reason !== undefined) payload.reason = call.reason
    return this.request('POST', API_ENDPOINTS.mcp.execute, payload)
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<McpResult<T>> {
    const { token, identity, fetchImpl = fetch } = this.options
    const headers: Record<string, string> = {
      authorization: `Bearer ${token}`,
      accept: 'application/json',
      ...(await signRequest({
        privateJwk: identity.privateJwk,
        did: identity.did,
        rawToken: token,
        method,
        path,
        body,
      })),
    }
    if (body !== undefined) headers['content-type'] = 'application/json'

    let response: Response
    try {
      response = await fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        // The agent token is the credential here; never send the user's cookies with it.
        credentials: 'omit',
        redirect: 'error',
      })
    } catch {
      throw new McpNetworkError()
    }

    let parsed: unknown = null
    try {
      parsed = await response.json()
    } catch {
      /* not JSON: the status carries the news */
    }
    return { status: response.status, body: parsed as T }
  }
}
