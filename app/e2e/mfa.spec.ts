import { test, expect } from '@playwright/test'
import { API_V1, apiHeaders, bearer, loginAsStandardUser } from './test-config'

test.describe('OTP Verification Page', () => {
  test('should display OTP verification page', async ({ page }) => {
    await page.goto('/auth/verification/otp')
    await expect(page).toHaveURL(/verification\/otp/)
  })

  test('should have OTP input fields', async ({ page }) => {
    await page.goto('/auth/verification/otp')

    // Look for OTP input (could be multiple single-digit inputs or one field)
    const otpInput = page.locator('input[type="text"], input[type="number"]').first()
    await expect(otpInput).toBeVisible()
  })
})

test.describe('Account Verification Page', () => {
  test('should display account verification page', async ({ page }) => {
    await page.goto('/auth/verification/account')
    await expect(page).toHaveURL(/verification\/account/)
  })
})

test.describe('API: MFA Endpoints', () => {
  test('POST /api/v1/auth/mfa/totp/setup - should require authentication', async ({ request }) => {
    const response = await request.post(`${API_V1}/auth/mfa/totp/setup`, {
      headers: apiHeaders(),
    })

    expect(response.status()).toBe(401)
  })

  test('POST /api/v1/auth/mfa/totp/verify - should require a code', async ({ request }) => {
    // This route also completes a login from an MFA challenge token, so it is not behind the auth
    // guard. What an anonymous caller must never get is a success.
    const response = await request.post(`${API_V1}/auth/mfa/totp/verify`, {
      headers: apiHeaders(),
      data: {},
    })

    expect(response.status()).toBe(400)
  })
})

test.describe('MFA Flow with Authentication', () => {
  let authToken: string | undefined

  test.beforeAll(async ({ request }) => {
    authToken = await loginAsStandardUser(request)
  })

  test('POST /api/v1/auth/mfa/totp/setup - should return setup data when authenticated', async ({
    request,
  }) => {
    test.skip(!authToken, 'the seeded standard user could not sign in; is the database seeded?')

    const response = await request.post(`${API_V1}/auth/mfa/totp/setup`, {
      headers: bearer(authToken!),
    })

    expect(response.ok()).toBeTruthy()
    const body = await response.json()
    // The shared secret and a QR code to enrol an authenticator app.
    expect(typeof body.secret).toBe('string')
    expect(body.secret.length).toBeGreaterThan(10)
    expect(String(body.qrCodeUrl)).toMatch(/^data:image\/png;base64,/)
  })
})
