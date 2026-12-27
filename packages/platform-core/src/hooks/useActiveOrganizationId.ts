import { useAppStore } from '@serafort/platform-store'

/** The slice of the session store this hook reads. */
interface ActiveOrgSource {
  activeTenantId?: string | number | null
  user?: ActiveOrgUser & { user?: ActiveOrgUser }
}

interface ActiveOrgUser {
  activeTenantId?: string | number | null
  organizationId?: string | number | null
  orgId?: string | number | null
  tenantId?: string | number | null
}

/**
 * Resolves the currently active organization or tenant ID from the session store.
 */
export function useActiveOrganizationId(): string | number | null {
  return useAppStore((store) => {
    const state = store as unknown as ActiveOrgSource
    const user = state?.user?.user ?? state?.user
    return (
      state?.activeTenantId ??
      user?.activeTenantId ??
      user?.organizationId ??
      user?.orgId ??
      user?.tenantId ??
      null
    )
  })
}
