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

  // Wait for post-login redirect (indicates storage is populated)
  await expect(page).toHaveURL(/\/|dashboard|home/, { timeout: 15000 })

  // Save storage state
  await page.context().storageState({ path: 'playwright/.auth/user.json' })
})
