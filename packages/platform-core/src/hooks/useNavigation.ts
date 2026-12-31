import { useContext, useMemo } from 'react'
import { QueryClient, QueryClientContext, useQuery } from '@tanstack/react-query'
import { apiClient, useAppStore } from '@serafort/platform-store'
import { usePermissions } from './usePermissions'
import { NavVariant, NavItemConfig } from '@serafort/shared-types'

interface NavEntitlementsResponse {
  is_platform_owner?: boolean
  features?: Partial<
    Record<'allow_scim' | 'allow_saml_sso' | 'allow_jit' | 'allow_audit_anchoring', boolean>
  >
}

const fallbackQueryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})

/**
 * Hook to get filtered navigation items based on current user state, role,
 * plan entitlements, and variant.
 *
 * Platform Owners (`isPlatformOwner`) see every navigation item regardless of
 * the active tenant's purchased plan. Tenant users only see plan-gated items
 * enabled by their organization's active subscription.
 */
export const useNavigationMenu = (variant: NavVariant) => {
  const navItems = useAppStore((state) => state.navItems)
  const user = useAppStore((state) => state.user)
  const isAuthenticated = useAppStore((state) => state.isAuthenticated)
  const isAdmin = useAppStore((state) => state.isAdmin)
  const { hasRole, hasPermission, isPlatformOwner } = usePermissions()

  const activeOrgId =
    (user as any)?.organizationId ||
    (user as any)?.tenantId ||
    (user as any)?.user?.organizationId ||
    (user as any)?.user?.tenantId ||
    null

  const contextQueryClient = useContext(QueryClientContext)
  const hasQueryClient = Boolean(contextQueryClient)

  const entitlementsQuery = useQuery<NavEntitlementsResponse>(
    {
      queryKey: ['billing', 'entitlements', activeOrgId ?? 'current'],
      queryFn: async () => {
        const res = await apiClient.get<NavEntitlementsResponse>('/api/v1/billing/entitlements')
        return res.data
      },
      enabled: Boolean(
        hasQueryClient && isAuthenticated && !isPlatformOwner && variant !== 'public',
      ),
      staleTime: 60_000,
      retry: false,
    },
    contextQueryClient ?? fallbackQueryClient,
  )

  const entitlements = entitlementsQuery.data
  const hasUnrestrictedAccess = isPlatformOwner || Boolean(entitlements?.is_platform_owner)

  const filteredMenu = useMemo(() => {
    // 1. Filter by variant directly (admin menu view inherits vertical items; RBAC handles permission gating)
    const matchesVariant = (itemVariant?: (NavVariant | 'all')[]) => {
      if (!itemVariant || itemVariant.length === 0 || itemVariant.includes('all')) return true
      if (itemVariant.includes(variant)) return true
      if (variant === 'admin' && itemVariant.includes('vertical')) return true
      return false
    }

    const byVariant = navItems.filter((item: NavItemConfig) => matchesVariant(item.variant))

    // 2. Filter by roles, permissions, platform ownership, and plan entitlements
    const checkAccess = (item: NavItemConfig): boolean => {
      // Guest-only check
      if (item.guestOnly && isAuthenticated) return false

      // Platform-owner-only check
      if (item.platformOnly && !hasUnrestrictedAccess) return false

      // Plan-entitlement check (Platform Owners bypass all plan gates)
      if (item.requiredFeature && !hasUnrestrictedAccess) {
        if (!entitlements) return false
        if (entitlements.features?.[item.requiredFeature] !== true) return false
      }

      // Role check
      if (item.roles && item.roles.length > 0) {
        if (!hasRole(item.roles as any)) return false
      }

      // Permission check
      if (item.permissions && item.permissions.length > 0) {
        if (!hasPermission(item.permissions)) return false
      }

      return true
    }

    // Recursively filter children as well
    const filterRecursive = (items: NavItemConfig[]): NavItemConfig[] => {
      return items
        .filter((item) => checkAccess(item))
        .map((item) => ({
          ...item,
          children: item.children ? filterRecursive(item.children) : undefined,
        }))
    }

    const seenKeys = new Set<string>()
    const uniqueItems: NavItemConfig[] = []
    filterRecursive(byVariant).forEach((item) => {
      const key = item.id || item.path
      if (key && !seenKeys.has(key)) {
        seenKeys.add(key)
        uniqueItems.push(item)
      } else if (!key) {
        uniqueItems.push(item)
      }
    })

    return uniqueItems.sort((a, b) => (a.order || 0) - (b.order || 0))
  }, [
    navItems,
    user,
    isAuthenticated,
    isAdmin,
    variant,
    hasRole,
    hasPermission,
    hasUnrestrictedAccess,
    entitlements,
  ])

  return filteredMenu
}
