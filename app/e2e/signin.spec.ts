import { test, expect } from '@playwright/test'
import {
  API_V1,
  AUTH_USER,
  STANDARD_USER,
  apiHeaders,
  fillCredentials,
  generateTestEmail,
  openSignIn,
} from './test-config'

// These pages are for signed-out visitors. The chromium project starts every spec as the logged-in setup user,
// and the app sends a signed-in user away from /auth/*, so start from an empty session instead.
test.use({ storageState: { cookies: [], origins: [] } })

test.describe('Sign In Flow', () => {
  test.beforeEach(async ({ page }) => {
    await openSignIn(page)
  })

  test('should display sign-in page', async ({ page }) => {
    await openSignIn(page)
    await expect(page.getByRole('heading', { name: /welcome back|sign in/i })).toBeVisible()
  })

  test('should show validation errors for empty email', async ({ page }) => {
    await openSignIn(page)
    await page.locator('button[type="submit"]').click()
    await expect(page.getByText(/email|required/i).first()).toBeVisible()
  })

  test('should show error for invalid credentials', async ({ page }) => {
    // A fresh address each run: repeated failures on one address lock it out, which is the control working
    // but not what this test is about.
    await fillCredentials(page, generateTestEmail('nobody'), 'WrongPassword123!')
    await page.locator('button[type="submit"]').click()

    // Wait for error message
    await expect(
      page.locator('text=/invalid|incorrect|not found|unauthorized/i').first(),
    ).toBeVisible({ timeout: 10000 })
  })

  test('should navigate to forgot password', async ({ page }) => {
    await page.getByRole('link', { name: /forgot password/i }).click()
    await expect(page).toHaveURL(/forgot-password/)
  })

  test('should navigate to sign-up from sign-in', async ({ page }) => {
    await openSignIn(page)
    await page.getByRole('link', { name: /sign up/i }).click()
    await expect(page).toHaveURL(/sign-up/)
  })

  test('should successfully sign in with valid credentials', async ({ page }) => {
    const email = AUTH_USER.email
    const password = AUTH_USER.password

    await openSignIn(page)

    await fillCredentials(page, email, password)
    await page.locator('button[type="submit"]').click()

    // Every sign-in lands on the account overview, which shows who is signed in.
    await expect(page).toHaveURL(/\/auth\/account$/, { timeout: 15000 })
    await expect(page.getByRole('heading', { name: /my account/i })).toBeVisible()
    await expect(page.getByText(email, { exact: true })).toBeVisible()
  })
})

test.describe('Sign Out Flow', () => {
  test('should sign out when clicking logout', async ({ page }) => {
    // Sign in as the seeded standard user. A freshly registered account cannot sign in until its
    // email address is verified, so it cannot be used here.
    await openSignIn(page)
    await fillCredentials(page, STANDARD_USER.email, STANDARD_USER.password)
    await page.locator('button[type="submit"]').click()

    // Wait for redirect
    await page.waitForURL(/\/auth\/account$/, { timeout: 15000 })

    // Sign out from the account menu. There is no /auth/sign-out URL: signing out is an action, not a page.
    await page.locator('header .MuiAvatar-root, .MuiAppBar-root .MuiAvatar-root').first().click()
    await page.getByText('Logout', { exact: true }).click()

    // Back to a signed-out visitor: the account page is no longer reachable and sign-in is offered.
    await expect(page).not.toHaveURL(/\/auth\/account$/, { timeout: 15000 })
    await page.goto('/auth/account')
    await expect(page).toHaveURL(/sign-in/, { timeout: 15000 })
  })
})

test.describe('API: Login Endpoint', () => {
  test('POST /api/v1/auth/login - should reject invalid credentials', async ({ request }) => {
    const response = await request.post(`${API_V1}/auth/login`, {
      headers: apiHeaders(),
      data: {
        email: generateTestEmail('nobody'),
        password: 'WrongPassword123!',
      },
    })

    expect(response.status()).toBe(401)
    // Same message for an unknown address and a wrong password: no account enumeration.
    expect((await response.json()).message).toBe('Invalid email or password')
  })

  test('POST /api/v1/auth/login - should return error for missing fields', async ({ request }) => {
    const response = await request.post(`${API_V1}/auth/login`, {
      headers: apiHeaders(),
      data: {
        email: 'test@example.com',
        // Missing password
      },
    })

    expect(response.status()).toBe(400)
  })

  test('POST /api/v1/auth/login - should issue an access token for valid credentials', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/login`, {
      headers: apiHeaders(),
      data: STANDARD_USER,
    })

    expect(response.status()).toBe(200)
    const body = await response.json()
    expect(typeof (body.accessToken ?? body.data?.accessToken)).toBe('string')
    // The refresh token travels only in an HttpOnly cookie, never in the JSON body.
    expect(body.refreshToken ?? body.data?.refreshToken ?? null).toBeNull()
  })
})
