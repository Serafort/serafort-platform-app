import { createHash } from 'node:crypto'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import authService from './auth.service'
import { eventBus } from '../../../domain-kernel/src/events/event-bus'
import { apiClient } from '@serafort/platform-core'

vi.mock('@serafort/platform-core', async (importOriginal) => {
  const actual: any = await importOriginal()
  return {
    ...actual,
    apiClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
    TenantService: { verifyTenantAuthFeature: vi.fn(() => true) },
  }
})

const LOGIN_URL = '/api/v1/auth/login'
const credentials = { email: 'owner@example.com', password: 'correct horse' }

const challengeFor = (difficulty: number) => ({
  challenge: `1893456000.${'ab'.repeat(12)}.${difficulty}.${'cd'.repeat(32)}`,
  algorithm: 'sha256-leading-zero-bits',
  difficulty,
  expiresAt: '2030-01-01T00:00:00.000Z',
})

/** What FetchClient throws for a non-2xx answer: an error whose `response` carries status and body. */
const httpError = (status: number, data: unknown) =>
  Object.assign(new Error(`Request failed with status ${status}`), {
    status,
    response: { status, data },
  })

const challengeError = (difficulty = 6) =>
  httpError(428, {
    success: false,
    code: 'CHALLENGE_REQUIRED',
    message: 'Additional verification is required to sign in right now.',
    challenge: challengeFor(difficulty),
  })

const okResponse = { status: 200, data: { user: { id: 'usr-1', email: credentials.email } } }

/** The backend's check for the proof header: `${challenge}:${solution}` with enough leading zero bits. */
function proofIsValid(header: string, difficulty: number): boolean {
  const solution = header.slice(header.lastIndexOf(':') + 1)
  if (!/^[0-9a-z]{1,32}$/i.test(solution)) return false
  const digest = createHash('sha256').update(header).digest()
  let bits = 0
  for (const byte of digest) {
    if (byte === 0) {
      bits += 8
      continue
    }
    bits += Math.clz32(byte) - 24
    break
  }
  return bits >= difficulty
}

describe('authService.signin and the login proof of work', () => {
  const post = vi.mocked(apiClient.post)

  beforeEach(() => {
    vi.clearAllMocks()
    eventBus.clear()
  })

  it('solves a 428 challenge and repeats the same sign-in once, with the proof in the header', async () => {
    post.mockRejectedValueOnce(challengeError(6)).mockResolvedValueOnce(okResponse as any)
    const onVerifying = vi.fn()

    const response = await authService.signin(credentials, { onVerifying })

    expect(response).toBe(okResponse)
    expect(post).toHaveBeenCalledTimes(2)

    const [firstUrl, firstBody, firstConfig] = post.mock.calls[0]
    expect(firstUrl).toBe(LOGIN_URL)
    expect(firstBody).toEqual(credentials)
    expect(firstConfig).toBeUndefined()

    const [secondUrl, secondBody, secondConfig] = post.mock.calls[1]
    expect(secondUrl).toBe(LOGIN_URL)
    expect(secondBody).toEqual(credentials)
    const header = (secondConfig?.headers as Record<string, string>)['X-Serafort-PoW']
    expect(header.startsWith(challengeFor(6).challenge + ':')).toBe(true)
    expect(proofIsValid(header, 6)).toBe(true)

    expect(onVerifying.mock.calls).toEqual([[true], [false]])
  })

  it('does not publish an authentication failure for the handshake, only for a real failure', async () => {
    const failures = vi.fn()
    eventBus.subscribe('AuthenticationFailed', failures)

    post.mockRejectedValueOnce(challengeError()).mockResolvedValueOnce(okResponse as any)
    await authService.signin(credentials)
    expect(failures).not.toHaveBeenCalled()

    post.mockRejectedValueOnce(challengeError()).mockRejectedValueOnce(httpError(401, { message: 'Invalid email or password' }))
    await expect(authService.signin(credentials)).rejects.toMatchObject({ status: 401 })
    expect(failures).toHaveBeenCalledTimes(1)
  })

  it('never retries more than once, even if the answer to the proof is another challenge', async () => {
    post.mockRejectedValue(challengeError())

    await expect(authService.signin(credentials)).rejects.toMatchObject({ status: 428 })

    expect(post).toHaveBeenCalledTimes(2)
  })

  it('passes other errors straight through without solving anything', async () => {
    const onVerifying = vi.fn()
    for (const error of [
      httpError(401, { message: 'Invalid email or password' }),
      httpError(429, { code: 'AUTH_CONCURRENCY_SATURATED' }),
      httpError(428, { message: 'If-Match required' }),
      new Error('Network Error'),
    ]) {
      post.mockReset()
      post.mockRejectedValueOnce(error)

      await expect(authService.signin(credentials, { onVerifying })).rejects.toBe(error)
      expect(post).toHaveBeenCalledTimes(1)
    }
    expect(onVerifying).not.toHaveBeenCalled()
  })

  it('refuses a challenge demanding unreasonable work, and still clears the verifying state', async () => {
    post.mockRejectedValueOnce(challengeError(40))
    const onVerifying = vi.fn()

    await expect(authService.signin(credentials, { onVerifying })).rejects.toMatchObject({
      name: 'ProofOfWorkError',
      reason: 'DIFFICULTY_TOO_HIGH',
    })

    expect(post).toHaveBeenCalledTimes(1)
    expect(onVerifying.mock.calls).toEqual([[true], [false]])
  })

  it('works without an onVerifying callback', async () => {
    post.mockRejectedValueOnce(challengeError()).mockResolvedValueOnce(okResponse as any)
    await expect(authService.signin(credentials)).resolves.toBe(okResponse)
  })
})
