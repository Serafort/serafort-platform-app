import { test as setup, expect } from '@playwright/test'
import { AUTH_USER, fillCredentials, openSignIn } from './test-config'

/**
 * Global setup - create test user if needed
 */
setup('authenticate', async ({ page }) => {
  // Browser login to capture localStorage/encryption correctly
  await openSignIn(page)

  // Fill credentials on the single-step form
  await fillCredentials(page, AUTH_USER.email, AUTH_USER.password)
  await page.locator('button[type="submit"]').click()

  // Wait for the page every sign-in lands on, which is when the session is in storage. The old pattern
  // (/\/|dashboard|home/) matched any URL containing a slash, the sign-in page included, so the state could be
  // saved before the login had finished and every spec after it started signed out.
  await expect(page).toHaveURL(/\/auth\/account$/, { timeout: 30000 })

  // Save storage state
  await page.context().storageState({ path: 'playwright/.auth/user.json' })
})
