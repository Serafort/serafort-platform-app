import { test, expect, type BrowserContext, type Page } from '@playwright/test'
import { AUTH_USER, fillCredentials, openSignIn } from './test-config'

/**
 * The admin screens that sit on a real `/api/v1` list, driven in a browser as the seeded admin against the real
 * backend.
 *
 * It signs in once and keeps the one browser context for the whole file, in order. A saved sign-in state cannot
 * stand in: refresh tokens rotate and a used one is refused (reuse revokes the session), so every page load
 * that starts from the same stored cookie after the first would be signed out.
 *
 * What is asserted is what must hold whatever the seed holds: the screen renders under its heading, it reaches
 * a settled state (rows, or an honest empty state), and a failed request is never shown as an empty list. The
 * rows themselves are covered with exact data in the module's unit tests; the seed differs between machines
 * and a tenant-scoped admin legitimately sees fewer rows than a platform one.
 */

test.describe.configure({ mode: 'serial' })
test.use({ storageState: { cookies: [], origins: [] } })

const LOAD_FAILED = /this list could not be loaded/i

async function openAdminScreen(page: Page, path: string, heading: RegExp) {
  await page.goto(path)
  await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible({ timeout: 30000 })
  // Loading skeletons are gone once a table body holds text (rows or an empty state).
  await expect(page.locator('table tbody')).toContainText(/\S/, { timeout: 20000 })
}

test.describe('Admin screens on /api/v1', () => {
  let context: BrowserContext
  let page: Page

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext()
    page = await context.newPage()
    await openSignIn(page)
    await fillCredentials(page, AUTH_USER.email, AUTH_USER.password)
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/auth\/account$/, { timeout: 30000 })
  })

  test.afterAll(async () => {
    await context.close()
  })

  test('users: lists the people in the organization', async () => {
    await openAdminScreen(page, '/admin/users', /^users$/i)
    await expect(page.getByText(LOAD_FAILED)).toHaveCount(0)
    // The seeded admin is always in the list.
    await expect(page.getByText('admin@example.com').first()).toBeVisible()
    await expect(page.getByLabel(/search by name or email/i)).toBeVisible()
  })

  test('users: searching narrows the list', async () => {
    await openAdminScreen(page, '/admin/users', /^users$/i)
    await page.getByLabel(/search by name or email/i).fill('no-such-person-anywhere')
    await expect(page.getByText(/no users found/i)).toBeVisible({ timeout: 15000 })
  })

  test('roles: lists roles with their permissions', async () => {
    await openAdminScreen(page, '/admin/roles', /^roles$/i)
    await expect(page.getByText(LOAD_FAILED)).toHaveCount(0)
    await expect(page.locator('table tbody tr').first()).toBeVisible()
  })

  test('permissions: lists and filters the catalogue', async () => {
    await openAdminScreen(page, '/admin/permissions', /^permissions$/i)
    await expect(page.getByText(LOAD_FAILED)).toHaveCount(0)
    await expect(page.getByText('user.view').first()).toBeVisible()
    await page.getByLabel(/search permissions/i).fill('zzz-nothing-matches')
    await expect(page.getByText(/no permissions found/i)).toBeVisible()
  })

  test('organizations: lists, or says there are none', async () => {
    await openAdminScreen(page, '/organizations', /^organizations$/i)
    await expect(page.getByText(LOAD_FAILED)).toHaveCount(0)
  })

  test('security alerts: a settled queue, not an error', async () => {
    await openAdminScreen(page, '/admin/monitoring/alerts', /alert triage/i)
    await expect(page.getByText(LOAD_FAILED)).toHaveCount(0)
    await expect(page.getByRole('table', { name: /alert triage/i })).toBeVisible()
  })

  test('anomalies: a settled list, not an error', async () => {
    await openAdminScreen(page, '/admin/monitoring/anomalies', /anomaly detection/i)
    await expect(page.getByText(LOAD_FAILED)).toHaveCount(0)
  })

  test('sessions: a settled list, not an error', async () => {
    await openAdminScreen(page, '/admin/monitoring/sessions', /^sessions$/i)
    await expect(page.getByText(LOAD_FAILED)).toHaveCount(0)
  })

  /**
   * Ending a session is an administrative change, so the backend answers 403 `MFA_REQUIRED` (or
   * `MFA_ENROLLMENT_REQUIRED` for an admin with no second factor) until a fresh code is verified. The screen must
   * turn that into a question or an instruction, never an "Access Denied". It is not completed here: a code
   * cannot be produced without the admin's authenticator, and nothing may actually be revoked.
   */
  test('sessions: revoking asks for a second factor (or says to enrol one), never "Access Denied"', async () => {
    await openAdminScreen(page, '/admin/monitoring/sessions', /^sessions$/i)
    const revoke = page.getByRole('button', { name: /revoke session of/i }).first()
    await expect(revoke).toBeVisible()
    await revoke.click()

    const prompt = page.getByRole('dialog').filter({ hasText: /elevated access required/i })
    const enrol = page.getByText(/set up an authenticator app/i)
    await expect(prompt.or(enrol)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/access denied/i)).toHaveCount(0)

    if (await prompt.isVisible()) {
      // The one factor that satisfies the server's gate; a passkey would be accepted client-side and then refused.
      await expect(page.getByRole('tab', { name: /passkey/i })).toHaveCount(0)
      await page.getByRole('button', { name: /close/i }).click()
    }
  })

  test('SCIM: the page renders and offers token creation; an unavailable plan is an error, not an empty list', async () => {
    await page.goto('/admin/provisioning/scim')
    await expect(page.getByRole('heading', { name: /scim provisioning/i }).first()).toBeVisible({
      timeout: 30000,
    })
    await expect(page.getByRole('button', { name: /create token/i })).toBeVisible()
    // Either the list loaded, or it says it could not. It is never silently blank.
    await expect(page.locator('table tbody')).toContainText(/\S/, { timeout: 20000 })
  })

  test('the sidebar reaches the new screens', async () => {
    await page.goto('/admin/users')
    await expect(page.getByRole('heading', { name: /^users$/i }).first()).toBeVisible({
      timeout: 30000,
    })
    await page.getByRole('link', { name: /security alerts/i }).click()
    await expect(page).toHaveURL(/\/admin\/monitoring\/alerts$/)
    await page.getByRole('link', { name: /anomaly detection/i }).click()
    await expect(page).toHaveURL(/\/admin\/monitoring\/anomalies$/)
  })
})
