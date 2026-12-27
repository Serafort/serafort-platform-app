import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import vectors from './__fixtures__/signing-vectors.json'
import { canonicalJson } from './canonical'
import { didKeyFromPublicJwk } from './didKey'
import { generateAgentIdentity, isEd25519Supported } from './identity'
import { SIGNATURE_HEADERS, signRequest, signingMessage, type Ed25519PrivateJwk } from './signing'

/**
 * The browser must reproduce the CLI bridge's signature byte for byte, or the gateway rejects every call.
 * Ed25519 is deterministic, so `signing-vectors.json` (made by the real bridge with a fixed key, timestamp
 * and nonce; `pnpm --filter @serafort/module-sandbox vectors`) pins the whole path: canonical JSON, the
 * signed message, and the signature.
 */
const { identity, rawToken, cases } = vectors
const privateJwk = identity.privateJwk as Ed25519PrivateJwk

describe('canonicalJson', () => {
  for (const c of cases) {
    it(`matches the bridge: ${c.name}`, () => {
      expect(canonicalJson((c.hasBody ? c.body : undefined) ?? {})).toBe(c.canonical)
    })
  }

  it('drops undefined keys and turns undefined array items into null, like JSON', () => {
    expect(canonicalJson({ b: undefined, a: [undefined, 1, { z: undefined, y: 2 }] })).toBe(
      '{"a":[null,1,{"y":2}]}'
    )
  })

  it('sorts keys at every depth by code unit', () => {
    expect(canonicalJson({ b: { d: 1, c: 2 }, B: 3, a: 4 })).toBe('{"B":3,"a":4,"b":{"c":2,"d":1}}')
  })
})

describe('did:key', () => {
  it('derives the identity the bridge derives', () => {
    expect(didKeyFromPublicJwk({ kty: 'OKP', crv: 'Ed25519', x: identity.publicJwk.x })).toBe(identity.did)
  })

  it('refuses a key that is not 32 bytes of Ed25519', () => {
    expect(() => didKeyFromPublicJwk({ kty: 'OKP', crv: 'Ed25519', x: 'AAAA' })).toThrow()
    expect(() => didKeyFromPublicJwk({ kty: 'EC' } as never)).toThrow()
  })
})

describe('signRequest', () => {
  for (const c of cases) {
    it(`reproduces the bridge's message and signature: ${c.name}`, async () => {
      const body = c.hasBody ? c.body : undefined

      const message = await signingMessage({
        did: identity.did,
        tokenHash: c.message.split('\n')[2],
        timestamp: String(c.now),
        nonce: c.nonce,
        method: c.method,
        path: c.path,
        body,
      })
      expect(message).toBe(c.message)

      const headers = await signRequest({
        privateJwk,
        did: identity.did,
        rawToken,
        method: c.method,
        path: c.path,
        body,
        now: c.now,
        nonce: c.nonce,
      })
      expect(headers).toEqual(c.headers)
    })
  }

  it('signs a different request differently', async () => {
    const base = { privateJwk, did: identity.did, rawToken, method: 'POST', path: '/api/v1/mcp/execute', now: 1, nonce: 'n' }
    const a = await signRequest({ ...base, body: { tool: 'a' } })
    const b = await signRequest({ ...base, body: { tool: 'b' } })
    expect(a[SIGNATURE_HEADERS.signature]).not.toBe(b[SIGNATURE_HEADERS.signature])
  })

  it('makes a fresh single-use nonce and a current timestamp when not given one', async () => {
    const base = { privateJwk, did: identity.did, rawToken, method: 'GET', path: '/api/v1/mcp/tools', body: undefined }
    const before = Date.now()
    const a = await signRequest(base)
    const b = await signRequest(base)
    expect(a[SIGNATURE_HEADERS.nonce]).not.toBe(b[SIGNATURE_HEADERS.nonce])
    expect(a[SIGNATURE_HEADERS.nonce]).toMatch(/^[A-Za-z0-9_-]{32}$/)
    expect(Number(a[SIGNATURE_HEADERS.timestamp])).toBeGreaterThanOrEqual(before)
  })
})

describe('generateAgentIdentity', () => {
  it('makes a key whose did:key matches its public half and which signs', async () => {
    expect(await isEd25519Supported()).toBe(true)
    const made = await generateAgentIdentity()
    expect(made.did).toBe(didKeyFromPublicJwk(made.publicJwk))
    expect(made.did).toMatch(/^did:key:z6Mk/)
    expect(made.privateJwk.x).toBe(made.publicJwk.x)

    const headers = await signRequest({
      privateJwk: made.privateJwk,
      did: made.did,
      rawToken,
      method: 'GET',
      path: '/api/v1/mcp/tools',
      body: undefined,
    })
    expect(headers[SIGNATURE_HEADERS.signature]).toMatch(/^[A-Za-z0-9_-]{86}$/)
  })

  it('makes a different key every time', async () => {
    expect((await generateAgentIdentity()).did).not.toBe((await generateAgentIdentity()).did)
  })
})

/**
 * Opt-in live check against the bridge sources, when the two repositories sit side by side. It guards the
 * day the bridge's format changes and the fixture has not been regenerated yet.
 */
const bridgeSrc = resolve(__dirname, '../../../../../../Authentication/packages/mcp-server/src')
describe.skipIf(!existsSync(join(bridgeSrc, 'signing.mjs')))('against the live bridge sources', () => {
  it('signs a random request exactly as the bridge does', async () => {
    const bridge = await import(/* @vite-ignore */ pathToFileURL(join(bridgeSrc, 'signing.mjs')).href)
    const canonical = await import(/* @vite-ignore */ pathToFileURL(join(bridgeSrc, 'canonical.mjs')).href)

    const body = { tool: 'policy.apply_prod', params: { n: [3, { b: 1, a: undefined }], s: 'é✓' }, reason: null }
    const input = { method: 'POST', path: '/api/v1/mcp/execute', body, now: 1_800_000_000_000, nonce: 'live-check' }

    expect(canonicalJson(body)).toBe(canonical.canonical(body))
    expect(await signRequest({ privateJwk, did: identity.did, rawToken, ...input })).toEqual(
      bridge.signRequest({ privateJwk, did: identity.did, rawToken, ...input })
    )
  })
})
