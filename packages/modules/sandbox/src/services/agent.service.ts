import { apiClient } from '@serafort/platform-store'
import { McpGatewayClient, type McpResult } from '../mcp/gatewayClient'
import { useSandboxStore } from '../store/sandboxStore'

/**
 * Runs one tool of the demo agent from the page: makes sure the token is fresh, signs the call with the
 * in-browser key and sends it. A 401 means the token lapsed between the freshness check and the gateway
 * (clock skew, a slow tab): it is renewed once and the call is retried, never more.
 */
export async function callAgentTool<T = unknown>(
  tool: string,
  params?: Record<string, unknown>,
  options: { reason?: string; fetchImpl?: typeof fetch } = {}
): Promise<McpResult<T>> {
  const send = async (force: boolean) => {
    const agent = await useSandboxStore.getState().ensureFreshAgent({ force })
    return new McpGatewayClient({
      baseUrl: apiClient.baseURL,
      token: agent.token,
      identity: agent.identity,
      fetchImpl: options.fetchImpl,
    }).execute<T>({ tool, params, reason: options.reason })
  }

  const first = await send(false)
  return first.status === 401 ? send(true) : first
}
