import { test, expect } from '@playwright/test'
import {
  API_V1,
  STANDARD_USER,
  TEST_USER,
  apiHeaders,
  generateStrongPassword,
  generateTestEmail,
} from './test-config'

test.describe('Sign Up Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/sign-up')
  })

  test('should display sign-up page', async ({ page }) => {
    await expect(page).toHaveURL(/.*sign-up/)
    await expect(page.locator('form')).toBeVisible()
  })

  test('should show validation errors for empty form', async ({ page }) => {
    await page.goto('/auth/sign-up')
    await page.getByRole('button', { name: /create account/i }).click()
    await expect(page.getByText(/required/i).first()).toBeVisible()
  })

  test('should show error for invalid email format', async ({ page }) => {
    await page.goto('/auth/sign-up')
    await page.getByLabel(/email/i).fill('invalid-email')
    await page.getByRole('button', { name: /create account/i }).click()
    await expect(page.getByText(/required/i).first()).toBeVisible()
  })

  test('should show error for weak password', async ({ page }) => {
    await page.goto('/auth/sign-up')
    await page
      .locator('input[name="email"], input[type="email"], #email')
      .first()
      .fill(generateTestEmail())
    await page.locator('input[type="password"]').first().fill('123')
    await page.getByRole('button', { name: /create account/i }).click()
    await expect(page.getByText(/8 characters/i)).toBeVisible()
  })

  test('should successfully register new user', async ({ page }) => {
    const uniqueEmail = generateTestEmail('signup')
    const password = 'Password123!'

    await page.goto('/auth/sign-up')

    // Fill in registration form
    await page
      .locator(
        'input[name="fullname"], input[name="name"], input[name="firstName"], input[name="firstname"], #name, #fullname',
      )
      .first()
      .fill(`${TEST_USER.firstName} ${TEST_USER.lastName}`)
    await page.locator('input[name="email"], input[type="email"], #email').first().fill(uniqueEmail)
    await page.locator('input[type="password"]').first().fill(password)
    const confirmInput = page
      .locator(
        'input[name="confirmPassword"], input[name="passwordConfirmation"], input[type="password"]',
      )
      .nth(1)
    if ((await confirmInput.count()) > 0) {
      await confirmInput.fill(password)
    }

    // Check terms if present
    const terms = page.getByRole('checkbox').first()
    if ((await terms.count()) > 0) {
      await terms.check()
    }

    await page.getByRole('button', { name: /create account/i }).click()

    // Successful registration should show success link/text or redirect
    await expect(page.getByText(/verification.*sent|verify|success|welcome/i).first()).toBeVisible({
      timeout: 15000,
    })
  })

  test('should navigate to sign-in from sign-up', async ({ page }) => {
    await page.goto('/auth/sign-up')
    await page
      .getByRole('link', { name: /sign in/i })
      .first()
      .click()
    await expect(page).toHaveURL(/sign-in/)
  })
})

test.describe('Sign Up V1 Page', () => {
  test('should load sign-up-v1 variant', async ({ page }) => {
    await page.goto('/auth/sign-up-v1')
    await expect(page).toHaveURL(/sign-up-v1/)
    await expect(page.locator('form')).toBeVisible()
  })
})

test.describe('Sign Up V2 Page', () => {
  test('should load sign-up-v2 variant', async ({ page }) => {
    await page.goto('/auth/sign-up-v2')
    await expect(page).toHaveURL(/sign-up-v2/)
    await expect(page.locator('form')).toBeVisible()
  })
})

test.describe('Sign Up V3 Page', () => {
  test('should load sign-up-v3 variant', async ({ page }) => {
    await page.goto('/auth/sign-up-v3')
    await expect(page).toHaveURL(/sign-up-v3/)
    await expect(page.locator('form')).toBeVisible()
  })
})

test.describe('API: Registration Endpoint', () => {
  test('POST /api/v1/auth/register - should refuse an address that already has a verified account', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/register`, {
      headers: apiHeaders(),
      data: {
        email: STANDARD_USER.email,
        password: generateStrongPassword(),
        firstName: 'Test',
        lastName: 'User',
      },
    })

    expect(response.status()).toBe(409)
    // Neutral wording: it must not confirm that the account exists.
    expect((await response.json()).message).toBe(
      'Unable to register with the provided email address',
    )
  })

  test('POST /api/v1/auth/register - should return error for missing fields', async ({
    request,
  }) => {
    const response = await request.post(`${API_V1}/auth/register`, {
      headers: apiHeaders(),
      data: {
        email: 'test@example.com',
        // Missing password
      },
    })

    expect(response.status()).toBe(400)
  })

  test('POST /api/v1/auth/register - should refuse a weak password', async ({ request }) => {
    const response = await request.post(`${API_V1}/auth/register`, {
      headers: apiHeaders(),
      data: { email: generateTestEmail('weak'), password: '123', firstName: 'A', lastName: 'B' },
    })

    expect(response.status()).toBe(400)
  })

  test('a self-registered account cannot sign in until its email is verified', async ({
    request,
  }) => {
    const email = generateTestEmail('pending')
    const password = generateStrongPassword()

    const registered = await request.post(`${API_V1}/auth/register`, {
      headers: apiHeaders(),
      data: { email, password, firstName: 'Pending', lastName: 'User' },
    })
    expect(registered.status()).toBe(201)
    expect((await registered.json()).requireEmailVerification).toBe(true)

    const login = await request.post(`${API_V1}/auth/login`, {
      headers: apiHeaders(),
      data: { email, password },
    })
    expect(login.status()).toBe(403)
    expect((await login.json()).code).toBe('E_EMAIL_NOT_VERIFIED')
  })

  test('registering never attaches the account to an organization named in the request', async ({
    request,
  }) => {
    const email = generateTestEmail('tenant')
    const response = await request.post(`${API_V1}/auth/register`, {
      headers: apiHeaders({ 'X-Tenant-Id': 'serafort-internal' }),
      data: {
        email,
        password: generateStrongPassword(),
        firstName: 'No',
        lastName: 'Tenant',
        tenantId: 'serafort-internal',
      },
    })

    // Either accepted as pending, or the unknown tenant header is refused. Never a tenant session.
    expect(response.status()).toBeLessThan(500)
    expect((await response.json()).accessToken ?? null).toBeNull()
  })
})
