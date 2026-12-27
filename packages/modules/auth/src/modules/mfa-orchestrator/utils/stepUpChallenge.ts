/**
 * What the backend says when an administrative change needs a second factor (`app/helpers/admin_step_up.ts`):
 * a 403 whose body carries one of two codes. They are questions the caller can answer, unlike a refusal.
 *
 * - `MFA_REQUIRED`: verify an authenticator code now (the last verification is missing or older than 15 minutes,
 *   or belongs to another session). Prompt, then repeat the request.
 * - `MFA_ENROLLMENT_REQUIRED`: this admin has no second factor yet. There is nothing to prompt for; they must
 *   set one up first.
 */
export type StepUpChallenge = 'MFA_REQUIRED' | 'MFA_ENROLLMENT_REQUIRED'

export function stepUpChallengeOf(error: unknown): StepUpChallenge | null {
  const response = (error as { response?: { status?: number; data?: unknown } } | null)?.response
  if (response?.status !== 403) return null
  const code = (response.data as { code?: unknown } | null | undefined)?.code
  return code === 'MFA_REQUIRED' || code === 'MFA_ENROLLMENT_REQUIRED' ? code : null
}
