import { describe, expect, it } from 'vitest'
import { AGENT_RENEW_MARGIN_MS, formatRemaining, isAgentTokenStale, remainingMs } from './time'

const at = (ms: number) => new Date(ms).toISOString()

describe('remainingMs', () => {
  it('counts down to the instant and stops at zero', () => {
    expect(remainingMs(at(10_000), 4_000)).toBe(6_000)
    expect(remainingMs(at(10_000), 10_000)).toBe(0)
    expect(remainingMs(at(10_000), 99_000)).toBe(0)
  })

  it('treats an unparseable date as already over', () => {
    expect(remainingMs('not a date', 0)).toBe(0)
  })
})

describe('formatRemaining', () => {
  it.each([
    [0, '0s'],
    [-5_000, '0s'],
    [45_999, '45s'],
    [65_000, '1m 05s'],
    [3_599_000, '59m 59s'],
    [3_600_000, '1h 00m'],
    [3 * 3_600_000 + 12 * 60_000 + 59_000, '3h 12m'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatRemaining(ms)).toBe(text)
  })
})

describe('isAgentTokenStale', () => {
  const expiresAt = at(1_000_000)

  it('is fresh until two minutes before expiry', () => {
    expect(isAgentTokenStale(expiresAt, 1_000_000 - AGENT_RENEW_MARGIN_MS - 1)).toBe(false)
    expect(isAgentTokenStale(expiresAt, 1_000_000 - AGENT_RENEW_MARGIN_MS)).toBe(true)
  })

  it('is stale once expired or unparseable', () => {
    expect(isAgentTokenStale(expiresAt, 2_000_000)).toBe(true)
    expect(isAgentTokenStale('garbage', 0)).toBe(true)
  })
})
