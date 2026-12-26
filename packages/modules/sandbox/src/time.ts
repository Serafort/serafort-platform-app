/** Milliseconds left until an ISO-8601 instant; never negative. An unparseable date counts as already over. */
export function remainingMs(expiresAt: string, now: number = Date.now()): number {
  const end = Date.parse(expiresAt)
  return Number.isNaN(end) ? 0 : Math.max(0, end - now)
}

/** `3h 12m`, `12m 05s`, `45s`: what the countdown banner shows. Rounds down; `0s` when over. */
export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, '0')}s`
  return `${seconds}s`
}

/** Renew an agent token this long before the gateway would refuse it. */
export const AGENT_RENEW_MARGIN_MS = 2 * 60 * 1000

/** Whether a token that expires at `expiresAt` should be renewed before the next call. */
export function isAgentTokenStale(
  expiresAt: string,
  now: number = Date.now(),
  marginMs: number = AGENT_RENEW_MARGIN_MS
): boolean {
  return remainingMs(expiresAt, now) <= marginMs
}
