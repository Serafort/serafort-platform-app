import { test, expect } from '@playwright/test'
import { API_BASE_URL, API_V1, apiHeaders, bearer, loginAsStandardUser } from './test-config'

const INVALID_CREDENTIAL = {
  id: 'test-id',
  rawId: 'test-raw-id',
  response: {},
  type: 'public-key',
}

test.describe('Passkey Registration Page', () => {
  test('should display passkey registration page', async ({ page }) => {
    await page.goto('/auth/passkey-register')
    await expect(page).toHaveURL(/passkey-register/)
  })
})

test.describe('API: Passkey Endpoints', () => {
  let authToken: string | undefined

  test.beforeAll(async ({ request }) => {
    authToken = await loginAsStandardUser(request)
  })

  test('POST /api/v1/auth/passkey/register/options - should require authentication', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/passkey/register/options`, {
      headers: apiHeaders(),
    })

    expect(response.status()).toBe(401)
  })

  test('POST /api/v1/auth/passkey/register/options - should return WebAuthn options', async ({
    request,
  }) => {
    test.skip(!authToken, 'the seeded standard user could not sign in; is the database seeded?')

    const response = await request.post(`${API_V1}/auth/passkey/register/options`, {
      headers: bearer(authToken!),
    })

    expect(response.ok()).toBeTruthy()
    const options = await response.json()
    expect(typeof options.challenge).toBe('string')
    expect(options.rp).toBeTruthy()
  })

  test('POST /api/v1/auth/passkey/register/verify - should reject an invalid attestation', async ({
    request,
  }) => {
    test.skip(!authToken, 'the seeded standard user could not sign in; is the database seeded?')

    const response = await request.post(`${API_V1}/auth/passkey/register/verify`, {
      headers: bearer(authToken!),
      data: INVALID_CREDENTIAL,
    })

    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBeLessThan(500)
  })

  test('POST /api/v1/auth/passkey/authenticate/options - should return WebAuthn options', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/passkey/authenticate/options`, {
      headers: apiHeaders(),
      data: {},
    })

    expect(response.ok()).toBeTruthy()
    expect(typeof (await response.json()).challenge).toBe('string')
  })

  test('POST /api/v1/auth/passkey/authenticate/verify - should reject an unknown assertion', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/passkey/authenticate/verify`, {
      headers: apiHeaders(),
      data: INVALID_CREDENTIAL,
    })

    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBeLessThan(500)
  })
})

test.describe('API: OIDC Endpoints', () => {
  test('GET /.well-known/openid-configuration - should describe the provider', async ({
    request,
  }) => {
    const response = await request.get('http://localhost:3333/.well-known/openid-configuration')

    expect(response.ok()).toBeTruthy()
    const discovery = await response.json()
    expect(discovery.issuer).toContain('/api/auth/oidc')
    for (const key of ['authorization_endpoint', 'token_endpoint', 'jwks_uri']) {
      expect(typeof discovery[key]).toBe('string')
    }
  })

  test('the endpoints the discovery document advertises must exist', async ({ request }) => {
    const discovery = await (
      await request.get('http://localhost:3333/.well-known/openid-configuration')
    ).json()

    // jwks_uri must serve a key set; the authorization and token endpoints must answer with an OIDC
    // error rather than 404 (a 404 means the advertised URL is not routed to the provider at all).
    const jwks = await request.get(discovery.jwks_uri)
    expect(jwks.status(), `GET ${discovery.jwks_uri}`).toBe(200)
    expect(Array.isArray((await jwks.json()).keys)).toBe(true)

    const authorize = await request.get(discovery.authorization_endpoint, {
      headers: apiHeaders(),
      maxRedirects: 0,
    })
    expect(authorize.status(), `GET ${discovery.authorization_endpoint}`).not.toBe(404)
    expect(authorize.status()).toBeLessThan(500)

    const token = await request.post(discovery.token_endpoint, {
      headers: apiHeaders(),
      form: { grant_type: 'authorization_code', code: 'invalid-code' },
    })
    expect(token.status(), `POST ${discovery.token_endpoint}`).not.toBe(404)
    expect(token.ok()).toBeFalsy()
    expect(token.status()).toBeLessThan(500)
  })
})

// Kept for the protocol routes that still live under /api/auth.
test.describe('API: Passwordless Endpoints', () => {
  test('POST /api/auth/passwordless/send - should require an email', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/passwordless/send`, {
      headers: apiHeaders(),
      data: {},
    })

    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBeLessThan(500)
  })
})
