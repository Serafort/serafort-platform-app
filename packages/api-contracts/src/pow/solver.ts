import { CODE_0, increment } from "./counter";
import { hasLeadingZeroBits, PrefixHasher } from "./sha256";
import type { LoginChallenge } from "./challenge";

/** Hashes between two yields to the event loop: a few milliseconds, so the page keeps painting. */
const DEFAULT_CHUNK_SIZE = 4096;

/**
 * The most zero bits a client will work for. The backend asks for 18 (about 260k hashes, a fraction of a
 * second); a response demanding far more is a fault or an attack on the visitor's CPU, not a sign-in.
 */
export const DEFAULT_MAX_DIFFICULTY_BITS = 22;

/** Gives up after this many times the expected work. Reaching it by chance is astronomically unlikely. */
const GIVE_UP_FACTOR = 64;

export type ProofOfWorkFailure = "ABORTED" | "DIFFICULTY_TOO_HIGH" | "EXHAUSTED";

export class ProofOfWorkError extends Error {
  constructor(
    readonly reason: ProofOfWorkFailure,
    message: string,
  ) {
    super(message);
    this.name = "ProofOfWorkError";
  }
}

export interface SolveOptions {
  /** Stops the search at the next yield and rejects with `ABORTED`. */
  signal?: AbortSignal;
  /** Raise only together with the backend's configured difficulty. */
  maxDifficultyBits?: number;
  /** Hashes between yields. */
  chunkSize?: number;
  /** How to give the event loop a turn. Defaults to `setTimeout(0)`. */
  yieldToEventLoop?: () => Promise<void>;
}

const defaultYield = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Finds a solution for a login challenge: a short base-36 string for which
 * SHA-256(`${challenge}:${solution}`) has `difficulty` leading zero bits.
 *
 * Runs on the calling thread in chunks, yielding between them. A Web Worker would be smoother still but
 * needs `worker-src blob:` in the page's CSP; at the backend's default difficulty this takes a fraction
 * of a second, and chunking keeps the sign-in button responsive meanwhile.
 */
export async function solveLoginChallenge(
  challenge: Pick<LoginChallenge, "challenge" | "difficulty">,
  options: SolveOptions = {},
): Promise<string> {
  const {
    signal,
    maxDifficultyBits = DEFAULT_MAX_DIFFICULTY_BITS,
    chunkSize = DEFAULT_CHUNK_SIZE,
    yieldToEventLoop = defaultYield,
  } = options;
  const { difficulty } = challenge;

  if (difficulty > maxDifficultyBits) {
    throw new ProofOfWorkError(
      "DIFFICULTY_TOO_HIGH",
      `Challenge difficulty ${difficulty} exceeds the accepted maximum of ${maxDifficultyBits}`,
    );
  }

  const prefix = new TextEncoder().encode(`${challenge.challenge}:`);
  const hasher = new PrefixHasher(prefix);
  const digits = new Uint8Array(64);
  digits[0] = CODE_0;
  let length = 1;

  const budget = Math.pow(2, difficulty) * GIVE_UP_FACTOR;
  for (let tried = 0; tried < budget; ) {
    if (signal?.aborted) throw new ProofOfWorkError("ABORTED", "Proof of work was cancelled");

    const stop = Math.min(tried + chunkSize, budget);
    for (; tried < stop; tried++) {
      if (hasLeadingZeroBits(hasher.hash(digits, length), difficulty)) {
        return String.fromCharCode(...digits.subarray(0, length));
      }
      length = increment(digits, length);
    }
    await yieldToEventLoop();
  }

  throw new ProofOfWorkError("EXHAUSTED", "No proof of work found within the search budget");
}
