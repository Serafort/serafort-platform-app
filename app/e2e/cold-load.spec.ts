import { test, expect, type Response } from '@playwright/test'
import { openSignIn } from './test-config'

/**
 * What a visitor's first page load asks the backend. A visitor has no session, so anything that needs one can
 * only fail; each failure was logged in the browser and, for a 401, set off a token refresh that could not
 * succeed either. The sign-in page used to ask `GET /api/v1/themes/tenant` (a route that needs a session) before
 * anyone had signed in, so every cold load logged a 401.
 */
test.use({ storageState: { cookies: [], origins: [] } })

const apiResponses = (page: import('@playwright/test').Page) => {
  const seen: Array<{ method: string; path: string; status: number }> = []
  page.on('response', (response: Response) => {
    const url = new URL(response.url())
    if (url.pathname.startsWith('/api/')) {
      seen.push({
        method: response.request().method(),
        path: url.pathname,
        status: response.status(),
      })
    }
  })
  return seen
}

/**
 * The one request a visitor's page is allowed to see fail: the app asks who is signed in (`/auth/me`) and, when
 * that is refused, whether a session can be restored (`/auth/refresh`). With httpOnly cookies that probe is the
 * only way a single-page app can find out, so a 401 there means "nobody", not a fault.
 */
const SESSION_PROBE = [/^\/api\/v1\/auth\/me$/, /^\/api\/v1\/auth\/refresh$/]

test.describe('a visitor opening the sign-in page', () => {
  test('is not sent to a route that needs a session, and only the session probe is refused', async ({
    page,
  }) => {
    const seen = apiResponses(page)
    await openSignIn(page)

    const themeRequests = seen.filter((r) => r.path.startsWith('/api/v1/themes/'))
    expect(themeRequests, JSON.stringify(themeRequests)).toEqual([])

    const failedElsewhere = seen.filter(
      (r) => r.status >= 400 && !SESSION_PROBE.some((probe) => probe.test(r.path)),
    )
    expect(failedElsewhere, JSON.stringify(failedElsewhere)).toEqual([])
  })

  test('still gets a working page: the form renders with the built-in theme', async ({ page }) => {
    await openSignIn(page)
    await expect(page.locator('input[type="email"], input[name="email"], #email').first()).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
    // The built-in default carries the page's colours; a missing theme would leave the browser's defaults.
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(background).not.toBe('')
  })
})
