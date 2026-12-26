import { fromBase64Url } from './encoding'

/**
 * `did:key` for Ed25519: multicodec `ed25519-pub` (0xed 0x01) + the 32 public key bytes, base58btc, prefix
 * `z`. The DID is the public key itself, so the gateway needs nothing else to verify a signature.
 * Same encoding as `mcp-server/src/did_key.mjs` and `agent-service/src/services/auth/did_key.ts`.
 */
const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

export function base58btcEncode(bytes: Uint8Array): string {
  let zeros = 0
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++
  let n = 0n
  for (const b of bytes) n = (n << 8n) | BigInt(b)
  let out = ''
  while (n > 0n) {
    out = ALPHABET[Number(n % 58n)] + out
    n /= 58n
  }
  return '1'.repeat(zeros) + out
}

export interface Ed25519PublicJwk {
  kty: 'OKP'
  crv: 'Ed25519'
  x: string
}

/** The `did:key` of an Ed25519 public JWK. Throws if it is not one. */
export function didKeyFromPublicJwk(jwk: Ed25519PublicJwk): string {
  if (jwk?.kty !== 'OKP' || jwk?.crv !== 'Ed25519' || typeof jwk.x !== 'string') {
    throw new Error('Not an Ed25519 public key.')
  }
  const raw = fromBase64Url(jwk.x)
  if (raw.length !== 32) throw new Error('Not an Ed25519 public key.')
  const prefixed = new Uint8Array(34)
  prefixed.set([0xed, 0x01])
  prefixed.set(raw, 2)
  return `did:key:z${base58btcEncode(prefixed)}`
}
