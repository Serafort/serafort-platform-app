import { test, expect } from '@playwright/test'
import { API_V1, STANDARD_USER, apiHeaders, bearer, loginAsStandardUser } from './test-config'

// The old suite also covered /api/auth/session, /sessions, /login-history, /security-logs and
// /api/user/change-password. Those routes were removed with the legacy API tree and have no /api/v1
// equivalent yet, so their tests are gone rather than rewritten. Add them back with the routes.

test.describe('API: Session Endpoints', () => {
  let authToken: string | undefined

  test.beforeAll(async ({ request }) => {
    authToken = await loginAsStandardUser(request)
  })

  test('GET /api/v1/auth/me - should require authentication', async ({ request }) => {
    const response = await request.get(`${API_V1}/auth/me`)

    expect(response.status()).toBe(401)
  })

  test('GET /api/v1/auth/me - should return the current user when authenticated', async ({
    request,
  }) => {
    test.skip(!authToken, 'the seeded standard user could not sign in; is the database seeded?')

    const response = await request.get(`${API_V1}/auth/me`, { headers: bearer(authToken!) })

    expect(response.ok()).toBeTruthy()
    const body = await response.json()
    expect(body.data.email).toBe(STANDARD_USER.email)
  })

  test('POST /api/v1/auth/logout - should end the session', async ({ request }) => {
    const token = await loginAsStandardUser(request)
    test.skip(!token, 'the seeded standard user could not sign in; is the database seeded?')

    const response = await request.post(`${API_V1}/auth/logout`, { headers: bearer(token!) })

    expect(response.ok()).toBeTruthy()
  })

  test('a token is refused after logout', async ({ request }) => {
    const token = await loginAsStandardUser(request)
    test.skip(!token, 'the seeded standard user could not sign in; is the database seeded?')

    await request.post(`${API_V1}/auth/logout`, { headers: bearer(token!) })
    const response = await request.get(`${API_V1}/auth/me`, { headers: bearer(token!) })

    expect(response.status()).toBe(401)
  })
})

test.describe('API: Token refresh', () => {
  // A request "without a refresh token" has to be one: the `request` fixture otherwise carries the saved sign-in
  // state's refresh cookie, so this passed only when an earlier spec happened to have used that token up, and
  // failed right after a fresh sign-in.
  test.use({ storageState: { cookies: [], origins: [] } })

  test('POST /api/v1/auth/refresh - should reject a request without a refresh token', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/refresh`, { headers: apiHeaders() })

    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBeLessThan(500)
  })
})
