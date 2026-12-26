import { describe, expect, it, vi } from "vitest";
import { CODE_0, increment } from "./counter";
import { formatLoginChallengeProof, parseLoginChallenge, readLoginChallenge } from "./challenge";
import { hasLeadingZeroBits, PrefixHasher, sha256 } from "./sha256";
import { DEFAULT_MAX_DIFFICULTY_BITS, ProofOfWorkError, solveLoginChallenge } from "./solver";

const encode = (text: string) => new TextEncoder().encode(text);
// Web Crypto as the reference: independent of the implementation under test, and no Node typings needed.
const referenceSha256 = async (text: string) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", encode(text)));

/** The backend's check, written independently of the client: login_challenge_service.ts#verify. */
async function backendAccepts(challenge: string, solution: string, difficulty: number): Promise<boolean> {
  if (!/^[0-9a-z]{1,32}$/i.test(solution)) return false;
  const digest = await referenceSha256(`${challenge}:${solution}`);
  let bits = 0;
  for (const byte of digest) {
    if (byte === 0) {
      bits += 8;
      continue;
    }
    bits += Math.clz32(byte) - 24;
    break;
  }
  return bits >= difficulty;
}

// What the backend issues: `${expiresAt}.${24 hex}.${bits}.${64 hex mac}`.
const sampleChallenge = (bits: number) =>
  `1893456000.${"ab".repeat(12)}.${bits}.${"cd".repeat(32)}`;

describe("sha256", () => {
  it("matches Web Crypto for every length around the block boundaries", async () => {
    for (let length = 0; length <= 300; length++) {
      const text = "x".repeat(length);
      expect(sha256(encode(text))).toEqual(await referenceSha256(text));
    }
  });

  it("matches the known digest of 'abc'", () => {
    const hex = Array.from(sha256(encode("abc")), (b) => b.toString(16).padStart(2, "0")).join("");
    expect(hex).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("resumes from a prefix to the same digest as hashing the whole message", async () => {
    for (const prefixLength of [0, 1, 54, 55, 56, 63, 64, 65, 103, 105, 127, 128, 129, 200]) {
      const prefix = "p".repeat(prefixLength);
      const hasher = new PrefixHasher(encode(prefix));
      for (const suffix of ["", "0", "zz", "0123456789abcdef", "q".repeat(40)]) {
        const words = hasher.hash(encode(suffix), suffix.length);
        const digest = new Uint8Array(32);
        words.forEach((w, i) => {
          digest[i * 4] = w >>> 24;
          digest[i * 4 + 1] = (w >>> 16) & 0xff;
          digest[i * 4 + 2] = (w >>> 8) & 0xff;
          digest[i * 4 + 3] = w & 0xff;
        });
        expect(digest).toEqual(await referenceSha256(prefix + suffix));
      }
    }
  });

  it("counts leading zero bits across words", () => {
    expect(hasLeadingZeroBits(new Uint32Array([0x00ffffff, 1]), 8)).toBe(true);
    expect(hasLeadingZeroBits(new Uint32Array([0x00ffffff, 1]), 9)).toBe(false);
    expect(hasLeadingZeroBits(new Uint32Array([0, 0x0000ffff]), 48)).toBe(true);
    expect(hasLeadingZeroBits(new Uint32Array([0, 0x0000ffff]), 49)).toBe(false);
    expect(hasLeadingZeroBits(new Uint32Array([0xffffffff]), 0)).toBe(true);
  });
});

describe("counter", () => {
  const read = (digits: Uint8Array, length: number) => String.fromCharCode(...digits.subarray(0, length));

  it("counts 0-9 then a-z, and grows by a digit rather than repeating", () => {
    const digits = new Uint8Array(8);
    digits[0] = CODE_0;
    let length = 1;
    const seen = new Set<string>([read(digits, length)]);

    for (let i = 0; i < 36 * 36 + 40; i++) {
      length = increment(digits, length);
      const value = read(digits, length);
      expect(value).toMatch(/^[0-9a-z]+$/);
      expect(seen.has(value)).toBe(false);
      seen.add(value);
    }
    expect(seen.has("9")).toBe(true);
    expect(seen.has("a")).toBe(true);
    expect(seen.has("z")).toBe(true);
    expect(seen.has("00")).toBe(true);
    expect(seen.has("zz")).toBe(true);
    expect(seen.has("000")).toBe(true);
  });
});

describe("solveLoginChallenge", () => {
  it("returns a solution the backend's own check accepts", async () => {
    for (const difficulty of [1, 8, 12, 16]) {
      const challenge = sampleChallenge(difficulty);
      const solution = await solveLoginChallenge({ challenge, difficulty });
      expect(await backendAccepts(challenge, solution, difficulty)).toBe(true);
    }
  });

  it("solves at the default backend difficulty of 18 bits", async () => {
    const challenge = sampleChallenge(18);
    const solution = await solveLoginChallenge({ challenge, difficulty: 18 });
    expect(await backendAccepts(challenge, solution, 18)).toBe(true);
  });

  it("is correct for challenges of every length around the block boundaries", async () => {
    for (let extra = 0; extra < 70; extra += 3) {
      const challenge = `${sampleChallenge(10)}${"a".repeat(extra)}`;
      const solution = await solveLoginChallenge({ challenge, difficulty: 10 });
      expect(await backendAccepts(challenge, solution, 10)).toBe(true);
    }
  });

  it("works in chunks, yielding to the event loop between them", async () => {
    const yieldToEventLoop = vi.fn(async () => {});
    const challenge = sampleChallenge(12);
    const solution = await solveLoginChallenge(
      { challenge, difficulty: 12 },
      { chunkSize: 100, yieldToEventLoop },
    );
    expect(yieldToEventLoop.mock.calls.length).toBeGreaterThan(1);
    expect(await backendAccepts(challenge, solution, 12)).toBe(true);
  });

  it("refuses a difficulty above the accepted maximum before doing any work", async () => {
    const yieldToEventLoop = vi.fn(async () => {});
    const attempt = solveLoginChallenge(
      { challenge: sampleChallenge(40), difficulty: 40 },
      { yieldToEventLoop },
    );
    await expect(attempt).rejects.toMatchObject({ name: "ProofOfWorkError", reason: "DIFFICULTY_TOO_HIGH" });
    expect(yieldToEventLoop).not.toHaveBeenCalled();
    expect(DEFAULT_MAX_DIFFICULTY_BITS).toBeGreaterThanOrEqual(18);
  });

  it("stops when aborted", async () => {
    const controller = new AbortController();
    const attempt = solveLoginChallenge(
      { challenge: sampleChallenge(22), difficulty: 22 },
      {
        signal: controller.signal,
        chunkSize: 50,
        yieldToEventLoop: async () => controller.abort(),
      },
    );
    await expect(attempt).rejects.toBeInstanceOf(ProofOfWorkError);
    await expect(attempt).rejects.toMatchObject({ reason: "ABORTED" });
  });
});

describe("login challenge contract", () => {
  const body = (overrides: Record<string, unknown> = {}) => ({
    success: false,
    message: "Additional verification is required to sign in right now.",
    code: "CHALLENGE_REQUIRED",
    challenge: {
      challenge: sampleChallenge(18),
      algorithm: "sha256-leading-zero-bits",
      difficulty: 18,
      expiresAt: "2030-01-01T00:00:00.000Z",
      header: "x-serafort-pow",
      ...overrides,
    },
  });

  it("reads the challenge the backend sends", () => {
    expect(parseLoginChallenge(body())).toEqual({
      challenge: sampleChallenge(18),
      algorithm: "sha256-leading-zero-bits",
      difficulty: 18,
      expiresAt: "2030-01-01T00:00:00.000Z",
    });
  });

  it("rejects bodies that are not a challenge, or carry one that could be abused", () => {
    expect(parseLoginChallenge(null)).toBeNull();
    expect(parseLoginChallenge({ code: "OTHER" })).toBeNull();
    expect(parseLoginChallenge({ code: "CHALLENGE_REQUIRED" })).toBeNull();
    expect(parseLoginChallenge(body({ algorithm: "md5" }))).toBeNull();
    expect(parseLoginChallenge(body({ difficulty: 0 }))).toBeNull();
    expect(parseLoginChallenge(body({ difficulty: 18.5 }))).toBeNull();
    expect(parseLoginChallenge(body({ difficulty: "18" }))).toBeNull();
    // A header value must not be able to carry anything but what the backend emits.
    expect(parseLoginChallenge(body({ challenge: "abc\r\nX-Evil: 1" }))).toBeNull();
    expect(parseLoginChallenge(body({ challenge: "a".repeat(201) }))).toBeNull();
  });

  it("finds the challenge on a 428 error only", () => {
    expect(readLoginChallenge({ response: { status: 428, data: body() } })?.difficulty).toBe(18);
    expect(readLoginChallenge({ response: { status: 401, data: body() } })).toBeNull();
    expect(readLoginChallenge({ response: { status: 428, data: { code: "X" } } })).toBeNull();
    expect(readLoginChallenge(new Error("network"))).toBeNull();
    expect(readLoginChallenge(undefined)).toBeNull();
  });

  it("formats the header value the backend splits on its last colon", async () => {
    const parsed = parseLoginChallenge(body({ difficulty: 6 }));
    const challenge = parsed!.challenge;
    const solution = await solveLoginChallenge({ challenge, difficulty: 6 });
    const header = formatLoginChallengeProof(parsed!, solution);
    const split = header.lastIndexOf(":");
    expect(header.slice(0, split)).toBe(challenge);
    expect(header.slice(split + 1)).toBe(solution);
  });
});
