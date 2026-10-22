import { didKeyFromPublicJwk, type Ed25519PublicJwk } from './didKey'
import type { Ed25519PrivateJwk } from './signing'

/** An agent's signing identity: the private key never leaves the browser it was made in. */
export interface AgentIdentity {
  privateJwk: Ed25519PrivateJwk
  publicJwk: Ed25519PublicJwk
  did: string
}

/**
 * Whether this browser can sign with Ed25519 (WebCrypto: Chrome 137+, Firefox 129+, Safari 17+). When it
 * cannot, the tour falls back to the CLI path, where the bridge makes the key on the visitor's machine.
 */
export async function isEd25519Supported(): Promise<boolean> {
  try {
    await crypto.subtle.generateKey({ name: 'Ed25519' }, false, ['sign', 'verify'])
    return true
  } catch {
    return false
  }
}

/** A fresh Ed25519 key pair and the `did:key` that names its public half. */
export async function generateAgentIdentity(): Promise<AgentIdentity> {
  const pair = (await crypto.subtle.generateKey({ name: 'Ed25519' }, true, [
    'sign',
    'verify',
  ])) as CryptoKeyPair
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey)
  if (jwk.kty !== 'OKP' || jwk.crv !== 'Ed25519' || !jwk.x || !jwk.d) {
    throw new Error('The browser exported an unexpected key.')
  }
  const publicJwk: Ed25519PublicJwk = { kty: 'OKP', crv: 'Ed25519', x: jwk.x }
  return {
    privateJwk: { kty: 'OKP', crv: 'Ed25519', x: jwk.x, d: jwk.d },
    publicJwk,
    did: didKeyFromPublicJwk(publicJwk),
  }
}
