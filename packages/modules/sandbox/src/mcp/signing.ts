import { canonicalJson } from './canonical'
import { toBase64Url, toHex } from './encoding'

/** Version tag of the signed message. The gateway verifies this exact format. */
export const SIGNATURE_SCHEME = 'serafort-mcp-sig-v1'

export const SIGNATURE_HEADERS = {
  timestamp: 'x-serafort-timestamp',
  nonce: 'x-serafort-nonce',
  signature: 'x-serafort-signature',
} as const

export interface Ed25519PrivateJwk {
  kty: 'OKP'
  crv: 'Ed25519'
  x: string
  d: string
}

const encoder = new TextEncoder()

async function sha256Hex(text: string): Promise<string> {
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text))))
}

export interface SigningMessageInput {
  did: string
  /** SHA-256 hex of the raw agent token: the message names the token, never contains it. */
  tokenHash: string
  timestamp: string
  nonce: string
  method: string
  path: string
  body: unknown
}

/**
 * What is signed: one field per line, so nothing can slide from one into the next. It names the key, the
 * token (by hash), the moment, a single-use nonce, the method, the path, and the canonical form of the
 * body. A signature for one request is useless for any other.
 */
export async function signingMessage(input: SigningMessageInput): Promise<string> {
  return [
    SIGNATURE_SCHEME,
    input.did,
    input.tokenHash,
    input.timestamp,
    input.nonce,
    input.method.toUpperCase(),
    input.path,
    await sha256Hex(canonicalJson(input.body ?? {})),
  ].join('\n')
}

export interface SignRequestInput {
  privateJwk: Ed25519PrivateJwk
  did: string
  rawToken: string
  method: string
  /** Path exactly as requested, including any query string the server sees. */
  path: string
  body: unknown
  now?: number
  nonce?: string
}

const keyCache = new WeakMap<Ed25519PrivateJwk, Promise<CryptoKey>>()

function importSigningKey(privateJwk: Ed25519PrivateJwk): Promise<CryptoKey> {
  let key = keyCache.get(privateJwk)
  if (!key) {
    key = crypto.subtle.importKey(
      'jwk',
      { kty: privateJwk.kty, crv: privateJwk.crv, x: privateJwk.x, d: privateJwk.d },
      { name: 'Ed25519' },
      false,
      ['sign']
    )
    keyCache.set(privateJwk, key)
  }
  return key
}

/** The headers that sign one request, byte-for-byte what `mcp-server/src/signing.mjs` produces. */
export async function signRequest(input: SignRequestInput): Promise<Record<string, string>> {
  const timestamp = String(input.now ?? Date.now())
  const nonce = input.nonce ?? toBase64Url(crypto.getRandomValues(new Uint8Array(24)))
  const message = await signingMessage({
    did: input.did,
    tokenHash: await sha256Hex(input.rawToken),
    timestamp,
    nonce,
    method: input.method,
    path: input.path,
    body: input.body,
  })
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: 'Ed25519' },
      await importSigningKey(input.privateJwk),
      encoder.encode(message)
    )
  )
  return {
    [SIGNATURE_HEADERS.timestamp]: timestamp,
    [SIGNATURE_HEADERS.nonce]: nonce,
    [SIGNATURE_HEADERS.signature]: toBase64Url(signature),
  }
}
