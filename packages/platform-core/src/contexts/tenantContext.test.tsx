import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, waitFor } from '@testing-library/react'

const { setTenantId, fetchTenant, settings } = vi.hoisted(() => ({
  setTenantId: vi.fn(),
  fetchTenant: vi.fn(),
  // One stable object: a new one per render would re-create the provider's callbacks and re-run its effect forever.
  settings: { updateSettings: vi.fn() },
}))

vi.mock('@serafort/platform-store', () => ({
  useSettings: () => settings,
  setTenantId,
}))

vi.mock('../services/tenantService', () => ({
  default: {
    fetchTenant,
    getUserPreferences: () => ({}),
    checkForUpdates: async () => false,
  },
}))

vi.mock('../services/theme/theme.service', () => ({
  themeService: { fetchTheme: vi.fn(), saveTheme: vi.fn() },
}))

import { TenantProvider } from './tenantContext'

const config = (id: string) => ({
  _version: 1,
  id,
  slug: id,
  domain: 'localhost',
  name: 'Tenant',
  theme: {},
  version: 1,
})

/**
 * When the tenant lookup fails, TenantService hands back a placeholder whose id is 'default'. Binding that to
 * the API sent `X-Tenant-Id: default` on every request, and the backend answers an unknown explicit tenant
 * with 404 TENANT_NOT_FOUND, sign-in included.
 */
describe('TenantProvider tenant binding', () => {
  beforeEach(() => {
    setTenantId.mockClear()
    fetchTenant.mockReset()
  })

  it('does not bind the placeholder tenant to the API', async () => {
    fetchTenant.mockResolvedValue(config('default'))
    render(
      <TenantProvider>
        <span />
      </TenantProvider>,
    )

    await waitFor(() => expect(fetchTenant).toHaveBeenCalled())
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(setTenantId).not.toHaveBeenCalled()
  })

  it('binds a resolved tenant to the API', async () => {
    const id = '0198f3a2-6f5e-7c1b-9d2e-1a2b3c4d5e6f'
    fetchTenant.mockResolvedValue(config(id))
    render(
      <TenantProvider>
        <span />
      </TenantProvider>,
    )

    await waitFor(() => expect(setTenantId).toHaveBeenCalledWith(id))
  })
})
