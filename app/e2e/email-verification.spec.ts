import { test, expect } from '@playwright/test'
import { API_BASE_URL, API_V1, apiHeaders } from './test-config'

test.describe('Email Verification Page', () => {
  test('should display email verification sent page', async ({ page }) => {
    await page.goto('/auth/verification/email-sent')
    await expect(page).toHaveURL(/verification\/email-sent/)
  })

  test('should display verify email page with email param', async ({ page }) => {
    await page.goto('/auth/verify/test@example.com')
    await expect(page).toHaveURL(/verify\/test@example.com/)
  })
})

test.describe('API: Email Verification Endpoints', () => {
  test('POST /api/auth/verification/email/resend - answers the same for an unknown address', async ({
    request,
  }) => {
    const response = await request.post(`${API_BASE_URL}/auth/verification/email/resend`, {
      headers: apiHeaders(),
      data: { email: 'nobody-registered-this@example.com' },
    })

    // A different answer for an unknown address would be an account-enumeration oracle.
    expect(response.status()).toBe(200)
    expect((await response.json()).success).toBe(true)
  })

  test('POST /api/auth/verification/email/resend - should require email', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/auth/verification/email/resend`, {
      headers: apiHeaders(),
      data: {},
    })

    expect(response.status()).toBe(400)
  })

  test('POST /api/auth/verification/email/verify - should reject an invalid or expired link', async ({
    request,
  }) => {
    const response = await request.post(`${API_BASE_URL}/auth/verification/email/verify`, {
      headers: apiHeaders(),
      data: { email: 'test@example.com', token: 'invalid-token' },
    })

    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBeLessThan(500)
  })
})

test.describe('API: v1 Email Verification', () => {
  test('POST /api/v1/auth/verify-email - should require an email', async ({ request }) => {
    const response = await request.post(`${API_V1}/auth/verify-email`, {
      headers: apiHeaders(),
      data: { token: 'invalid-token' },
    })

    expect(response.status()).toBe(400)
  })
})
