/**
 * Synchronous SHA-256 with a reusable prefix.
 *
 * The login proof of work hashes `${challenge}:${solution}` hundreds of thousands of times, and only
 * the last few characters change. `crypto.subtle.digest` is asynchronous, so each hash costs a promise
 * round trip that dwarfs the hash itself; this runs the compression function directly and resumes from
 * the state reached after the full 64-byte blocks of the constant prefix.
 *
 * No React, no DOM, no Node built-ins: it runs wherever the contracts do.
 */

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

const INITIAL_STATE = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]

const BLOCK_BYTES = 64
/** A tail holds at most 63 bytes of prefix plus the suffix, padding and length within three blocks. */
const MAX_SUFFIX_BYTES = 64

function compress(state: Uint32Array, bytes: Uint8Array, offset: number, w: Uint32Array): void {
  for (let i = 0; i < 16; i++) {
    const o = offset + i * 4
    w[i] = (bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]
  }
  for (let i = 16; i < 64; i++) {
    const w15 = w[i - 15]
    const w2 = w[i - 2]
    const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3)
    const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10)
    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
  }

  let a = state[0]
  let b = state[1]
  let c = state[2]
  let d = state[3]
  let e = state[4]
  let f = state[5]
  let g = state[6]
  let h = state[7]

  for (let i = 0; i < 64; i++) {
    const s1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))
    const ch = (e & f) ^ (~e & g)
    const t1 = (h + s1 + ch + K[i] + w[i]) | 0
    const s0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))
    const maj = (a & b) ^ (a & c) ^ (b & c)
    const t2 = (s0 + maj) | 0
    h = g
    g = f
    f = e
    e = (d + t1) | 0
    d = c
    c = b
    b = a
    a = (t1 + t2) | 0
  }

  state[0] += a
  state[1] += b
  state[2] += c
  state[3] += d
  state[4] += e
  state[5] += f
  state[6] += g
  state[7] += h
}

/** Hashes `prefix || suffix` for many suffixes, compressing the prefix's full blocks once. */
export class PrefixHasher {
  private readonly midstate = new Uint32Array(INITIAL_STATE)
  private readonly tailPrefix: Uint8Array
  private readonly prefixLength: number
  private readonly state = new Uint32Array(8)
  private readonly w = new Uint32Array(64)
  private readonly tail = new Uint8Array(BLOCK_BYTES * 3)

  constructor(prefix: Uint8Array) {
    this.prefixLength = prefix.length
    const fullBlocks = Math.floor(prefix.length / BLOCK_BYTES)
    for (let i = 0; i < fullBlocks; i++) {
      compress(this.midstate, prefix, i * BLOCK_BYTES, this.w)
    }
    this.tailPrefix = prefix.slice(fullBlocks * BLOCK_BYTES)
  }

  /**
   * The eight state words of SHA-256(prefix || suffix[0..suffixLength)), big-endian as in the digest.
   * The returned array is reused by the next call.
   */
  hash(suffix: Uint8Array, suffixLength: number): Uint32Array {
    if (suffixLength > MAX_SUFFIX_BYTES) throw new RangeError("suffix too long for the scratch buffer");
    const tail = this.tail
    const tailPrefixLength = this.tailPrefix.length
    const messageLength = tailPrefixLength + suffixLength
    const blocks = messageLength + 9 <= BLOCK_BYTES ? 1 : messageLength + 9 <= BLOCK_BYTES * 2 ? 2 : 3
    const end = blocks * BLOCK_BYTES

    tail.set(this.tailPrefix, 0)
    for (let i = 0; i < suffixLength; i++) tail[tailPrefixLength + i] = suffix[i]
    tail[messageLength] = 0x80
    tail.fill(0, messageLength + 1, end)

    // Message length in bits, big-endian, in the last eight bytes. 2^32 bytes is far beyond any challenge.
    const bitLength = (this.prefixLength + suffixLength) * 8
    tail[end - 4] = (bitLength >>> 24) & 0xff
    tail[end - 3] = (bitLength >>> 16) & 0xff
    tail[end - 2] = (bitLength >>> 8) & 0xff
    tail[end - 1] = bitLength & 0xff

    this.state.set(this.midstate)
    for (let block = 0; block < blocks; block++) {
      compress(this.state, tail, block * BLOCK_BYTES, this.w)
    }
    return this.state
  }
}

/** SHA-256 of a whole message. Only the tests and callers without a prefix need this. */
export function sha256(message: Uint8Array): Uint8Array {
  const words = new PrefixHasher(message).hash(new Uint8Array(0), 0)
  const digest = new Uint8Array(32)
  for (let i = 0; i < 8; i++) {
    digest[i * 4] = words[i] >>> 24
    digest[i * 4 + 1] = (words[i] >>> 16) & 0xff
    digest[i * 4 + 2] = (words[i] >>> 8) & 0xff
    digest[i * 4 + 3] = words[i] & 0xff
  }
  return digest
}

/** Whether the first `bits` bits of the digest held in `words` are zero. */
export function hasLeadingZeroBits(words: Uint32Array, bits: number): boolean {
  let remaining = bits
  for (let i = 0; remaining > 0 && i < words.length; i++) {
    const word = words[i] >>> 0
    if (remaining >= 32) {
      if (word !== 0) return false
      remaining -= 32
    } else {
      return word >>> (32 - remaining) === 0
    }
  }
  return true
}
