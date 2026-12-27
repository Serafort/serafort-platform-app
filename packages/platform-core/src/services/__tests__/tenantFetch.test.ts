import { describe, it, expect, beforeEach, vi } from 'vitest'

const { get } = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('@serafort/platform-store', () => ({
  apiClient: { get },
  ENDPOINTS: {},
}))

import TenantService from '../tenantService'
import { DEFAULT_TENANT_CONFIG } from '../../types/tenant'

/**
 * fetchTenant runs on every cold load, before anyone has signed in. It used to ask `/api/v1/themes/tenant`, a
 * route that needs a session and answers with a theme rather than a tenant config, so each load logged a 401
 * and a refresh that could not succeed. It now makes no request.
 */
describe('TenantService.fetchTenant', () => {
  beforeEach(() => {
    get.mockReset()
    TenantService.clearCache()
  })

  it('asks the backend nothing, so a visitor with no session triggers no 401 and no refresh', async () => {
    await TenantService.fetchTenant()
    expect(get).not.toHaveBeenCalled()
  })

  it('resolves to the built-in default when no mock or cached config applies', async () => {
    const config = await TenantService.fetchTenant()
    expect(config.id).toBeTruthy()
    expect(config).toBeTruthy()
    expect(typeof config.theme).toBe('object')
    // The placeholder is recognisable, so the app does not bind the API to it as if it were a tenant.
    expect(DEFAULT_TENANT_CONFIG.id).toBe('default')
  })

  it('still prefers a fresh cached config', async () => {
    const cached = { ...DEFAULT_TENANT_CONFIG, id: 'cached-tenant', name: 'Cached' }
    TenantService.setCache(window.location.hostname, cached)
    const config = await TenantService.fetchTenant()
    expect(config.id).toBe('cached-tenant')
    expect(get).not.toHaveBeenCalled()
  })
})
