/**
 * Login proof-of-work challenge: the contract between the backend's 428 `CHALLENGE_REQUIRED`
 * (Authentication/packages/core-auth/app/services/auth/login_challenge_service.ts) and the client.
 *
 * While the backend sees a distributed password guess, a source it has not seen sign in to the
 * account is refused with a challenge. The client finds a `solution` for which
 * SHA-256(`${challenge}:${solution}`) starts with `difficulty` zero bits and repeats the same sign-in
 * with `X-Serafort-PoW: ${challenge}:${solution}`.
 *
 * No React dependencies - pure TypeScript only.
 */

export const LOGIN_CHALLENGE_HEADER = "X-Serafort-PoW";
export const LOGIN_CHALLENGE_CODE = "CHALLENGE_REQUIRED";
export const LOGIN_CHALLENGE_ALGORITHM = "sha256-leading-zero-bits";

export interface LoginChallenge {
  /** Opaque, signed by the backend. Sent back unchanged. */
  challenge: string;
  algorithm: typeof LOGIN_CHALLENGE_ALGORITHM;
  /** Leading zero bits the hash must have. */
  difficulty: number;
  /** ISO-8601 instant after which the backend refuses the challenge. */
  expiresAt: string;
}

/** The challenge becomes a header value, so only the characters the backend emits are accepted. */
const CHALLENGE_PATTERN = /^[0-9a-f.]{1,200}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Reads the challenge out of a 428 response body, or `null` if the body is not one. */
export function parseLoginChallenge(body: unknown): LoginChallenge | null {
  if (!isRecord(body) || body.code !== LOGIN_CHALLENGE_CODE) return null;

  const challenge = body.challenge;
  if (!isRecord(challenge)) return null;

  const { challenge: token, algorithm, difficulty, expiresAt } = challenge;
  if (typeof token !== "string" || !CHALLENGE_PATTERN.test(token)) return null;
  if (algorithm !== LOGIN_CHALLENGE_ALGORITHM) return null;
  if (typeof difficulty !== "number" || !Number.isInteger(difficulty)) return null;
  if (difficulty < 1 || difficulty > 64) return null;

  return {
    challenge: token,
    algorithm,
    difficulty,
    expiresAt: typeof expiresAt === "string" ? expiresAt : "",
  };
}

/**
 * The challenge carried by a failed request, if that is what failed it. Reads the shape of the platform
 * `HttpError` (`response.status`, `response.data`) without importing it, so this stays a tier 1 contract.
 */
export function readLoginChallenge(error: unknown): LoginChallenge | null {
  if (!isRecord(error) || !isRecord(error.response)) return null;
  if (error.response.status !== 428) return null;
  return parseLoginChallenge(error.response.data);
}

/** The `X-Serafort-PoW` header value for a solved challenge. */
export function formatLoginChallengeProof(challenge: LoginChallenge, solution: string): string {
  return `${challenge.challenge}:${solution}`;
}
