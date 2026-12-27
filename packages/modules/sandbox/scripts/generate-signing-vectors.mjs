#!/usr/bin/env node
/**
 * Regenerates src/mcp/__fixtures__/signing-vectors.json from the real bridge (`@serafort/mcp-server`,
 * Authentication/packages/mcp-server). Ed25519 is deterministic (RFC 8032), so a fixed key, timestamp and
 * nonce give one signature; the browser implementation must reproduce these bytes exactly.
 *
 *   node scripts/generate-signing-vectors.mjs [path-to-mcp-server/src]
 *
 * The default path assumes the two repositories sit side by side in the workspace. Rerun it only when the
 * bridge's signing format changes (a new `serafort-mcp-sig-vN`), and review the diff: a changed signature
 * for an unchanged input means the wire format moved.
 */
import { createPrivateKey } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const bridgeSrc = resolve(process.argv[2] ?? join(here, '../../../../../Authentication/packages/mcp-server/src'))
const load = (name) => import(pathToFileURL(join(bridgeSrc, name)).href)
const { canonical } = await load('canonical.mjs')
const { signingMessage, signRequest } = await load('signing.mjs')
const { didKeyFromPublicJwk } = await load('did_key.mjs')
const { createHash } = await import('node:crypto')

// A fixed, publicly known test seed. It signs nothing real.
const seed = Buffer.from(Array.from({ length: 32 }, (_, i) => i + 1))
const pkcs8 = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed])
const privateJwk = createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' }).export({ format: 'jwk' })
const publicJwk = { kty: 'OKP', crv: 'Ed25519', x: privateJwk.x }
const did = didKeyFromPublicJwk(publicJwk)
const rawToken = 'sft_agt_' + '0123456789abcdef'.repeat(4)

const cases = [
  { name: 'execute a read tool', method: 'POST', path: '/api/v1/mcp/execute', body: { tool: 'agent.introspect_token', intent: 'agent:introspect', params: {} } },
  {
    name: 'nested objects with unsorted keys, unicode, numbers and booleans',
    method: 'POST',
    path: '/api/v1/mcp/execute',
    body: { z: 1, a: { y: [3, 2, 1], b: null, c: 'héllo ✓ 日本', d: 1.5, e: -0, f: true }, m: [{ q: 1, p: 2 }] },
  },
  { name: 'staged production change', method: 'POST', path: '/api/v1/mcp/execute', body: { tool: 'policy.apply_prod', intent: 'policy:apply', reason: 'Tighten "production" access', params: { policyId: 'p1', rules: [{ effect: 'deny', roles: ['user'], actions: ['read'], resources: ['customer_data'] }], changesetId: '00000000-0000-4000-8000-000000000000' } } },
  { name: 'GET without a body', method: 'GET', path: '/api/v1/mcp/tools', body: undefined },
  { name: 'empty object body', method: 'POST', path: '/api/v1/mcp/execute', body: {} },
  { name: 'lowercase method is upper-cased in the message', method: 'post', path: '/api/v1/mcp/execute', body: { tool: 'x' } },
].map((c, i) => {
  const now = 1_790_000_000_000 + i * 1000
  const nonce = `nonce-${i}`
  const tokenHash = createHash('sha256').update(rawToken).digest('hex')
  return {
    name: c.name,
    method: c.method,
    path: c.path,
    body: c.body === undefined ? null : c.body,
    hasBody: c.body !== undefined,
    now,
    nonce,
    canonical: canonical(c.body ?? {}),
    message: signingMessage({ did, tokenHash, timestamp: String(now), nonce, method: c.method, path: c.path, body: c.body }),
    headers: signRequest({ privateJwk, did, rawToken, method: c.method, path: c.path, body: c.body, now, nonce }),
  }
})

const out = join(here, '../src/mcp/__fixtures__/signing-vectors.json')
writeFileSync(out, JSON.stringify({ identity: { privateJwk, publicJwk, did }, rawToken, cases }, null, 2) + '\n')
console.log(`wrote ${cases.length} vectors to ${out}`)
