/**
 * Shared configuration and utilities for E2E auth tests
 *
 * The API tests expect a backend seeded with `node ace db:seed` (development or test environment) and
 * started with the frontend's origin allowed, for example:
 *
 *   CORS_ALLOWED_ORIGINS=http://localhost:5173 PASSKEY_ALLOWED_ORIGINS=http://localhost:5173
 */
import type { APIRequestContext, Page } from '@playwright/test'

// API base URL for backend requests
export const API_BASE_URL = 'http://localhost:3333/api'

// The application API: everything under /api/v1 except the protocol and identity routes
// (/api/auth/passwordless, /api/auth/verification, password reset, OIDC, social login).
export const API_V1 = `${API_BASE_URL}/v1`

/**
 * Origin a browser would send. The backend rejects state-changing requests (and passkey ceremonies)
 * whose Origin is absent or not on its allow-list, and Playwright's `request` fixture sends none, so
 * API tests add it explicitly.
 */
export const FRONTEND_ORIGIN = process.env.E2E_FRONTEND_ORIGIN ?? 'http://localhost:5173'

export function apiHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return { Origin: FRONTEND_ORIGIN, ...extra }
}

// Test user credentials for fresh registrations
export const TEST_USER = {
  email: `test-${Date.now()}@example.com`,
  password: 'TestPassword123!',
  firstName: 'Test',
  lastName: 'User',
}

// Authenticated user for tests requiring login (seeded in local DB)
export const AUTH_USER = {
  email: 'admin@example.com',
  password: 'TestPassword123!',
}

/**
 * A seeded, verified, non-admin account without MFA (database/seeders/01_core_starter_seeder.ts).
 *
 * Tests that need a signed-in user use this account instead of registering one: a self-registered
 * account stays pending until its email address is verified and cannot sign in, which is the point of
 * that control (and is asserted in signup.spec.ts).
 */
export const STANDARD_USER = {
  email: 'user@example.com',
  password: 'Password#123',
}

// Storage state file for authenticated sessions
export const AUTH_FILE = 'playwright/.auth/user.json'

/**
 * Generate a unique email for testing
 */
export function generateTestEmail(prefix = 'test'): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`
}

/** A password that satisfies the complexity rule and is not in a breach corpus. */
export function generateStrongPassword(): string {
  return `E2e-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}-Aa1!`
}

/**
 * Sign in as the seeded standard user and return an access token, or undefined if the backend did not
 * issue one (so a test can skip rather than fail for an environmental reason).
 *
 * v1 auth controllers answer `{ success, data, ... }` and also spread the payload at the top level.
 */
export async function loginAsStandardUser(request: APIRequestContext): Promise<string | undefined> {
  const response = await request.post(`${API_V1}/auth/login`, {
    headers: apiHeaders(),
    data: STANDARD_USER,
  })
  if (!response.ok()) return undefined
  const body = await response.json()
  return body.accessToken ?? body.data?.accessToken ?? undefined
}

export function bearer(token: string): Record<string, string> {
  return apiHeaders({ Authorization: `Bearer ${token}` })
}

/**
 * Open the sign-in page and wait for it to settle before typing into it.
 *
 * On a cold load the app spends its first seconds resolving the tenant and refreshing a session that is not
 * there, then re-renders the form. Anything typed before that is lost (the password field comes back empty),
 * so a spec that fills the form straight after `goto` fails on a slow machine and passes on a fast one.
 */
export async function openSignIn(page: Page) {
  await page.goto('/auth/sign-in')
  await page.locator('input[type="email"], input[name="email"], #email').first().waitFor()
  await page.waitForLoadState('networkidle')
}

/**
 * Type credentials into the sign-in form the way a person does: email, then a pause, then password.
 *
 * Typing the email starts a debounced SSO lookup, and the form re-renders when it is queued. A password filled
 * within a few hundred milliseconds of the email is lost (the field comes back empty and the form reports a
 * short password), which no person can trigger but `fill` can. Waiting for the lookup, which is the event the
 * form is waiting for too, removes the race instead of padding the test with a fixed sleep.
 */
export async function fillCredentials(page: Page, email: string, password: string) {
  const lookup = page
    .waitForResponse((response) => response.url().includes('/sso/discover'), { timeout: 5000 })
    .catch(() => undefined)
  await page.locator('input[name="email"], input[type="email"], #email').first().fill(email)
  await lookup
  await page
    .locator('input[name="password"], input[type="password"], #password')
    .first()
    .fill(password)
}
