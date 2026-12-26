import { adminService, Role, Permission, normalizeRole } from '../../services/adminService'
import { useAppStore } from '@serafort/platform-store'
import type {
  IRoleReader,
  IRoleWriter,
  IRolePermissionManager,
  IPermissionReader,
  IPermissionWriter,
  IPermissionChecker,
  IUserRoleManager,
  IAuthorizationFacade,
} from '../ports'
import type {
  RoleDto,
  PermissionDto,
  CheckPermissionRequest,
  CheckPermissionResponse,
} from '../dtos/authorization.dto'

const mapRoleToDto = (role: Role): RoleDto => ({
  id: role.id,
  name: role.name,
  guard_name: role.guard_name ?? '',
  description: role.description ?? undefined,
  permissions: role.permissions?.map(mapPermissionToDto) ?? [],
  users_count: role.users_count,
  created_at: role.created_at ?? '',
  updated_at: role.updated_at ?? '',
})

const mapPermissionToDto = (permission: Permission): PermissionDto => ({
  id: permission.id,
  name: permission.name,
  guard_name: permission.guard_name ?? '',
  resource: permission.resource,
  description: permission.description ?? undefined,
  created_at: permission.created_at ?? '',
  updated_at: permission.updated_at ?? '',
})
/**
 * The /api/v1 admin API lists and creates roles and lists permissions; it has no route to read, change or
 * delete a single role or permission, to edit a role's permissions, or to assign a role to a user. Those
 * operations used to call legacy routes that no longer exist, so they fail here with a clear message instead
 * of a 404 from a URL the backend does not serve. Wire them when the backend adds the routes.
 */
const unavailableOnV1 = (operation: string): never => {
  throw new Error(`${operation} is not available on the v1 admin API`)
}

export class RoleService implements IRoleReader, IRoleWriter, IRolePermissionManager {
  async listRoles(params?: {
    page?: number
    limit?: number
    search?: string
  }): Promise<{ roles: RoleDto[]; total: number }> {
    const response = await adminService.listRoles(params)
    // The backend paginates with AdonisJS's `.paginate()`, whose JSON shape
    // is `{ data: [...], meta: { total, ... } }` — the total lives under
    // `meta`, not as a sibling of `data`. Reading `data.total` (the previous
    // code) always evaluated to `undefined` and silently reported 0.
    const { data, meta } = response.data
    return {
      roles: (data ?? []).map(mapRoleToDto),
      total: meta?.total ?? data?.length ?? 0,
    }
  }

  async getRole(roleId: string): Promise<RoleDto> {
    return unavailableOnV1(`Reading role ${roleId}`)
  }

  async createRole(data: {
    name: string
    guard_name?: string
    description?: string
  }): Promise<RoleDto> {
    const response = await adminService.createRole(data)
    return mapRoleToDto(response.data as Role)
  }

  async updateRole(
    roleId: string,
    data: { name?: string; description?: string },
  ): Promise<RoleDto> {
    return unavailableOnV1(`Updating role ${roleId} (${Object.keys(data).join(', ')})`)
  }

  async deleteRole(roleId: string): Promise<void> {
    unavailableOnV1(`Deleting role ${roleId}`)
  }

  async getRolePermissions(roleId: string): Promise<PermissionDto[]> {
    return unavailableOnV1(`Reading the permissions of role ${roleId}`)
  }

  async assignPermissionToRole(data: { role_id: string; permission_id: string }): Promise<void> {
    unavailableOnV1(`Assigning permission ${data.permission_id} to role ${data.role_id}`)
  }

  async syncRolePermissions(roleId: string, permissionIds: string[]): Promise<RoleDto> {
    return unavailableOnV1(`Syncing ${permissionIds.length} permissions of role ${roleId}`)
  }
}

export class PermissionService implements IPermissionReader, IPermissionWriter {
  async listPermissions(): Promise<PermissionDto[]> {
    const response = await adminService.listPermissions()
    return (response.data as Permission[]).map(mapPermissionToDto)
  }

  async getPermission(permissionId: string): Promise<PermissionDto> {
    return unavailableOnV1(`Reading permission ${permissionId}`)
  }

  async createPermission(data: {
    name: string
    guard_name?: string
    resource?: string
    description?: string
  }): Promise<PermissionDto> {
    return unavailableOnV1(`Creating permission ${data.name}`)
  }

  async updatePermission(
    permissionId: string,
    data: { name?: string; guard_name?: string; resource?: string; description?: string },
  ): Promise<PermissionDto> {
    return unavailableOnV1(`Updating permission ${permissionId} (${Object.keys(data).join(', ')})`)
  }

  async deletePermission(permissionId: string): Promise<void> {
    unavailableOnV1(`Deleting permission ${permissionId}`)
  }
}

export interface UserPermissionsContext {
  userId?: string | number
  tenantId?: string | number
  organizationId?: string | number
  role?: string
  roleObject?: { name?: string; permissions?: (string | { name?: string })[] }
  permissions?: (string | { name?: string })[]
  isAuthenticated?: boolean
}

export class PermissionCheckerService implements IPermissionChecker {
  constructor(
    private readonly getCurrentUserPermissionsContext?: () => UserPermissionsContext | null,
  ) {}

  async checkPermission(request: CheckPermissionRequest): Promise<CheckPermissionResponse> {
    // 1. Fail closed on missing/malformed request
    if (!request || typeof request !== 'object') {
      return { allowed: false, reason: 'Invalid or missing permission check request' }
    }

    const permissionTarget =
      request.permission ||
      (request.resource && request.action
        ? `${request.resource}.${request.action}`
        : request.resource)

    if (!permissionTarget) {
      return { allowed: false, reason: 'Missing permission or resource/action target in request' }
    }

    // 2. Obtain user context
    let userContext: UserPermissionsContext | null = null
    if (this.getCurrentUserPermissionsContext) {
      userContext = this.getCurrentUserPermissionsContext()
    } else {
      try {
        const storeState = useAppStore.getState()
        if (storeState && storeState.isAuthenticated && storeState.user) {
          const u = (storeState.user as any).user || storeState.user
          const activeTenantId =
            (storeState as any).activeTenantId ||
            (storeState as any).tenantId ||
            u.tenantId ||
            u.activeTenantId
          userContext = {
            userId: u.id || u.userId || u.sub,
            tenantId: activeTenantId,
            organizationId: u.organizationId || u.orgId || activeTenantId,
            role: u.role || u.roleName,
            roleObject: u.roleObject,
            permissions: Array.isArray(u.permissions) ? u.permissions : [],
            isAuthenticated: storeState.isAuthenticated,
          }
        }
      } catch {
        // Ignored if store is uninitialized
      }
    }

    // 3. Fail closed if unauthenticated or context missing
    if (!userContext || userContext.isAuthenticated === false) {
      return { allowed: false, reason: 'User is not authenticated or user context is missing' }
    }

    // If request specifies a userId, verify that it matches the authenticated user ID
    if (
      request.userId != null &&
      userContext.userId != null &&
      String(request.userId) !== String(userContext.userId)
    ) {
      return { allowed: false, reason: 'Request userId does not match authenticated user context' }
    }

    const userRoleStr = (userContext.role || userContext.roleObject?.name || '')
      .toString()
      .toLowerCase()
      .trim()

    // Platform Super-admin role has global authority
    const isSuperAdmin =
      userRoleStr === 'super-admin' ||
      userRoleStr === 'super_admin' ||
      userRoleStr === 'superadmin' ||
      userRoleStr === 'platform_owner'

    // Enforce tenant boundary containment
    if (!isSuperAdmin) {
      if (
        request.targetTenantId != null &&
        (userContext.tenantId == null ||
          String(request.targetTenantId) !== String(userContext.tenantId))
      ) {
        return { allowed: false, reason: 'CROSS_TENANT_ACCESS_DENIED' }
      }

      if (
        request.tenantId != null &&
        (userContext.tenantId == null || String(request.tenantId) !== String(userContext.tenantId))
      ) {
        return { allowed: false, reason: 'CROSS_TENANT_ACCESS_DENIED' }
      }

      if (
        request.organizationId != null &&
        (userContext.organizationId == null ||
          String(request.organizationId) !== String(userContext.organizationId))
      ) {
        return { allowed: false, reason: 'CROSS_TENANT_ACCESS_DENIED' }
      }
    }

    if (isSuperAdmin) {
      return { allowed: true }
    }

    // 4. Explicit permissions evaluation with wildcard matching
    const isTenantAdmin =
      userRoleStr === 'admin' || userRoleStr === 'tenant_admin' || userRoleStr === 'tenant_owner'

    const rawPermissions = [
      ...(Array.isArray(userContext.permissions) ? userContext.permissions : []),
      ...(Array.isArray(userContext.roleObject?.permissions)
        ? userContext.roleObject!.permissions!
        : []),
      ...(isTenantAdmin ? ['tenant:manage', 'org:admin'] : []),
    ]

    const userPermissions = rawPermissions
      .map((p) => (typeof p === 'string' ? p : p?.name))
      .filter((p): p is string => typeof p === 'string' && p.length > 0)

    const isAllowed = userPermissions.some((perm) => {
      if (perm === '*' || perm === permissionTarget) return true
      if (request.resource && request.action) {
        if (
          perm === `${request.resource}.${request.action}` ||
          perm === `${request.resource}:${request.action}`
        )
          return true
        if (perm === `${request.resource}.*` || perm === `${request.resource}:*`) return true
      }
      return false
    })

    if (isAllowed) return { allowed: true }

    return {
      allowed: false,
      reason: `Permission '${permissionTarget}' denied for current role and scope`,
    }
  }
}

export class UserRoleService implements IUserRoleManager {
  async assignRoleToUser(data: { user_id: number; role_id: number }): Promise<void> {
    unavailableOnV1(`Assigning role ${data.role_id} to user ${data.user_id}`)
  }

  async removeRoleFromUser(userId: number, _roleId: number): Promise<void> {
    console.warn('removeRoleFromUser not implemented', userId, _roleId)
  }

  async getUserRoles(userId: number): Promise<RoleDto[]> {
    const response = await adminService.getUser(userId)
    const user = response.data as unknown as { role?: Role }
    if (user.role) {
      // `getUser` doesn't route through adminService's role normalizer (it
      // returns a User, not a Role), so the nested `role` still needs the
      // same camelCase-to-snake_case backfill applied here.
      return [mapRoleToDto(normalizeRole(user.role))]
    }
    return []
  }
}

export class AuthorizationService implements IAuthorizationFacade {
  role = new RoleService()
  permission = new PermissionService()
  userRole = new UserRoleService()

  async checkPermission(request: CheckPermissionRequest): Promise<CheckPermissionResponse> {
    const checker = new PermissionCheckerService()
    return checker.checkPermission(request)
  }
}

export const authorizationService = new AuthorizationService()
