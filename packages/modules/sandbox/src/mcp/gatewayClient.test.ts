import { describe, expect, it, vi } from 'vitest'
import vectors from './__fixtures__/signing-vectors.json'
import { fromBase64Url } from './encoding'
import { McpGatewayClient, McpNetworkError } from './gatewayClient'
import { generateAgentIdentity } from './identity'
import { SIGNATURE_HEADERS, signingMessage } from './signing'
import { toHex } from './encoding'

vi.mock('@serafort/api-contracts', () => ({
  API_ENDPOINTS: { mcp: { tools: '/api/v1/mcp/tools', execute: '/api/v1/mcp/execute' } },
}))

const TOKEN = vectors.rawToken

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

describe('McpGatewayClient', () => {
  it('sends a bearer token and a signature the gateway can verify against the did:key', async () => {
    const identity = await generateAgentIdentity()
    const fetchImpl = vi.fn(async () => reply(200, { ok: true }))
    const client = new McpGatewayClient({ baseUrl: 'https://sandbox.example.com/', token: TOKEN, identity, fetchImpl })

    const result = await client.execute({
      tool: 'policy.simulate_blast_radius',
      params: { rules: [], policyId: 'p1' },
    })
    expect(result).toEqual({ status: 200, body: { ok: true } })

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://sandbox.example.com/api/v1/mcp/execute')
    expect(init.method).toBe('POST')
    expect(init.credentials).toBe('omit')
    const headers = init.headers as Record<string, string>
    expect(headers.authorization).toBe(`Bearer ${TOKEN}`)
    expect(headers['content-type']).toBe('application/json')

    const sent = JSON.parse(init.body as string)
    expect(sent).toEqual({
      tool: 'policy.simulate_blast_radius',
      intent: 'policy.simulate_blast_radius',
      params: { rules: [], policyId: 'p1' },
    })

    // Verify the way the gateway does: rebuild the message from what was sent and check the signature with
    // the public key the did:key carries.
    const tokenHash = toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(TOKEN))))
    const message = await signingMessage({
      did: identity.did,
      tokenHash,
      timestamp: headers[SIGNATURE_HEADERS.timestamp],
      nonce: headers[SIGNATURE_HEADERS.nonce],
      method: 'POST',
      path: '/api/v1/mcp/execute',
      body: sent,
    })
    const publicKey = await crypto.subtle.importKey('jwk', identity.publicJwk, { name: 'Ed25519' }, false, ['verify'])
    const valid = await crypto.subtle.verify(
      { name: 'Ed25519' },
      publicKey,
      fromBase64Url(headers[SIGNATURE_HEADERS.signature]),
      new TextEncoder().encode(message)
    )
    expect(valid).toBe(true)
  })

  it('signs reads too, over GET and an empty body', async () => {
    const identity = await generateAgentIdentity()
    const fetchImpl = vi.fn(async () => reply(200, { tools: [] }))
    await new McpGatewayClient({ baseUrl: 'https://x.test', token: TOKEN, identity, fetchImpl }).listTools()

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://x.test/api/v1/mcp/tools')
    expect(init.method).toBe('GET')
    expect(init.body).toBeUndefined()
    const headers = init.headers as Record<string, string>
    expect(headers[SIGNATURE_HEADERS.signature]).toBeTruthy()
    expect(headers['content-type']).toBeUndefined()
  })

  it('reports a staged call as a 202 with its body, not as an error', async () => {
    const identity = await generateAgentIdentity()
    const approval = { id: 'a1', status: 'pending' }
    const fetchImpl = vi.fn(async () => reply(202, { approval }))
    const result = await new McpGatewayClient({ baseUrl: 'https://x.test', token: TOKEN, identity, fetchImpl }).execute({
      tool: 'policy.apply_prod',
      reason: 'because',
    })
    expect(result.status).toBe(202)
    expect(result.body).toEqual({ approval })
    expect(JSON.parse((fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).reason).toBe('because')
  })

  it('returns the status of a non-JSON answer and raises a typed error when unreachable', async () => {
    const identity = await generateAgentIdentity()
    const html = vi.fn(async () => new Response('<html>', { status: 502 }))
    expect(await new McpGatewayClient({ baseUrl: 'https://x.test', token: TOKEN, identity, fetchImpl: html }).listTools()).toEqual({
      status: 502,
      body: null,
    })

    const down = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(
      new McpGatewayClient({ baseUrl: 'https://x.test', token: TOKEN, identity, fetchImpl: down }).listTools()
    ).rejects.toBeInstanceOf(McpNetworkError)
  })
})
