import { test, expect } from '@playwright/test'
import { API_BASE_URL, API_V1, apiHeaders } from './test-config'

test.describe('Forgot Password Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/forgot-password')
  })

  test('should display forgot password page', async ({ page }) => {
    await expect(page).toHaveURL(/forgot-password/)
    await expect(page.locator('form')).toBeVisible()
  })

  test('should show validation error for empty email', async ({ page }) => {
    await page.getByRole('button', { name: /send|reset|submit/i }).click()

    await expect(page.locator('text=/required|email/i').first()).toBeVisible()
  })

  test('should show validation error for invalid email', async ({ page }) => {
    await page.getByLabel(/email/i).fill('invalid-email')
    await page.getByRole('button', { name: /send/i, exact: false }).click()
    await expect(page.getByText(/invalid/i, { exact: false }).first()).toBeVisible({
      timeout: 10000,
    })
  })

  test('should submit forgot password request', async ({ page }) => {
    await page.getByLabel(/email/i).fill('test@example.com')
    await page.getByRole('button', { name: /send|reset|submit/i }).click()

    // Should show success message or redirect
    await expect(
      page
        .locator('text=/email sent|check your email|reset link|success/i')
        .first()
        .or(page.locator('[class*="success"]').first()),
    ).toBeVisible({
      timeout: 10000,
    })
  })

  test('should navigate back to sign-in', async ({ page }) => {
    await page.getByRole('link', { name: /sign in|login|back/i }).click()

    await expect(page).toHaveURL(/sign-in/)
  })
})

test.describe('Reset Password Flow', () => {
  test('should display reset password page', async ({ page }) => {
    await page.goto('/auth/reset-password')
    await expect(page).toHaveURL(/reset-password/)
  })

  test('should display reset password page with email param', async ({ page }) => {
    await page.goto('/auth/reset-password/test@example.com')
    await expect(page).toHaveURL(/reset-password/)
  })
})

test.describe('Set New Password Flow', () => {
  test('should display set new password page', async ({ page }) => {
    await page.goto('/auth/set-new-password')
    await expect(page).toHaveURL(/set-new-password/)
    await expect(page.locator('form')).toBeVisible()
  })

  test('should show validation for mismatched passwords', async ({ page }) => {
    await page.goto('/auth/set-new-password')

    const passwordField = page.getByLabel(/new password|password/i).first()
    const confirmField = page.getByLabel(/confirm/i).first()

    if ((await passwordField.isVisible()) && (await confirmField.isVisible())) {
      await passwordField.fill('NewPassword123!')
      await confirmField.fill('DifferentPassword123!')
      await page.getByRole('button', { name: /save|set|submit|reset/i }).click()

      await expect(page.locator('text=/match|same|identical/i').first()).toBeVisible()
    }
  })
})

// The anonymous password-reset routes are rate limited on purpose (5 requests per 15 minutes). A run that
// has already used the allowance skips these checks, visibly, rather than failing on the control.
const THROTTLED = 'rate limited by the anonymous-route throttle; rerun after 15 minutes'

test.describe('API: Password Reset Endpoints', () => {
  test('POST /api/auth/forgot-password - answers the same for an unknown address', async ({
    request,
  }) => {
    const response = await request.post(`${API_BASE_URL}/auth/forgot-password`, {
      headers: apiHeaders(),
      data: { email: 'nobody-registered-this@example.com' },
    })

    test.skip(response.status() === 429, THROTTLED)
    // The response must not reveal whether the account exists.
    expect(response.status()).toBe(200)
  })

  test('POST /api/auth/forgot-password - should return error for missing email', async ({
    request,
  }) => {
    const response = await request.post(`${API_BASE_URL}/auth/forgot-password`, {
      headers: apiHeaders(),
      data: {},
    })

    test.skip(response.status() === 429, THROTTLED)
    expect(response.status()).toBe(422)
  })

  test('GET /api/auth/reset-password/:email - should reject an unsigned link', async ({
    request,
  }) => {
    const response = await request.get(`${API_BASE_URL}/auth/reset-password/test@example.com`)

    expect(response.status()).toBe(400)
  })

  test('POST /api/auth/reset-password - should require token', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/reset-password`, {
      headers: apiHeaders(),
      data: {
        email: 'test@example.com',
        password: 'NewPassword123!',
        // Missing token
      },
    })

    expect(response.status()).toBe(422)
  })

  test('POST /api/v1/auth/password-reset/verify - should reject an invalid token', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/password-reset/verify`, {
      headers: apiHeaders(),
      data: { email: 'test@example.com', token: 'invalid-token' },
    })

    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBeLessThan(500)
  })
})
