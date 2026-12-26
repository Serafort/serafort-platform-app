// src/Modules/Auth/hooks/useAdminQuery.ts
// ============================================================================
// Admin Query Hooks - TanStack Query hooks for admin operations
// ============================================================================
// ============================================================================
// Query Keys Factory
// ============================================================================
export const adminKeys = {
  all: ['admin'] as const,
  oidc: {
    all: ['admin', 'oidc'] as const,
    clients: () => [...adminKeys.oidc.all, 'clients'] as const,
    client: (id: string | number) => [...adminKeys.oidc.clients(), String(id)] as const,
    branding: (id: string | number) => [...adminKeys.oidc.client(id), 'branding'] as const,
  },
  users: {
    all: ['admin', 'users'] as const,
    list: (params?: unknown) => [...adminKeys.users.all, params] as const,
    detail: (id: string | number) => [...adminKeys.users.all, String(id)] as const,
    sessions: (id: string | number) => [...adminKeys.users.detail(id), 'sessions'] as const,
  },
  saml: {
    all: ['admin', 'saml'] as const,
    config: () => [...adminKeys.saml.all, 'config'] as const,
    metadata: () => [...adminKeys.saml.all, 'metadata'] as const,
  },
  ssf: {
    all: ['admin', 'ssf'] as const,
    config: () => [...adminKeys.ssf.all, 'config'] as const,
    history: () => [...adminKeys.ssf.all, 'history'] as const,
  },
  jwks: {
    all: ['admin', 'jwks'] as const,
    list: () => [...adminKeys.jwks.all, 'list'] as const,
    detail: (kid: string) => [...adminKeys.jwks.all, 'detail', kid] as const,
  },
  dashboard: () => ['admin', 'dashboard'] as const,
  auditLogs: (params?: unknown) => ['admin', 'auditLogs', params] as const,
  impersonationLogs: (params?: unknown) => ['admin', 'impersonationLogs', params] as const,
  appeals: {
    all: ['admin', 'appeals'] as const,
    list: (params?: unknown) => [...adminKeys.appeals.all, params] as const,
  },
  domains: ['admin', 'domains'] as const,
  webhooks: {
    all: ['admin', 'webhooks'] as const,
    detail: (id: string | number) => [...adminKeys.webhooks.all, String(id)] as const,
  },
  rbac: {
    all: ['admin', 'rbac'] as const,
    permissions: () => [...adminKeys.rbac.all, 'permissions'] as const,
    policies: () => [...adminKeys.rbac.all, 'policies'] as const,
    roles: {
      all: () => [...adminKeys.rbac.all, 'roles'] as const,
      list: (params?: unknown) => [...adminKeys.rbac.roles.all(), params] as const,
      stats: () => [...adminKeys.rbac.roles.all(), 'stats'] as const,
      detail: (id: string | number) => [...adminKeys.rbac.roles.all(), String(id)] as const,
      permissions: (role: string) => [...adminKeys.rbac.roles.detail(role), 'permissions'] as const,
      members: (id: string, params?: { page?: number; limit?: number; search?: string }) =>
        [...adminKeys.rbac.roles.detail(id), 'members', params] as const,
    },
  },
  organizations: {
    all: ['admin', 'organizations'] as const,
    list: (params?: unknown) => [...adminKeys.organizations.all, params] as const,
    detail: (id: string | number) => [...adminKeys.organizations.all, String(id)] as const,
    scimConfig: () => [...adminKeys.organizations.all, 'scimConfig'] as const,
  },
  scopes: {
    all: ['admin', 'scopes'] as const,
    list: () => [...adminKeys.scopes.all, 'list'] as const,
    detail: (id: string | number) => [...adminKeys.scopes.all, String(id)] as const,
  },
  scim: {
    all: ['admin', 'scim'] as const,
    tokens: () => [...adminKeys.scim.all, 'tokens'] as const,
  },
  provisioning: {
    all: ['admin', 'provisioning'] as const,
    connectors: () => [...adminKeys.provisioning.all, 'connectors'] as const,
    logs: (id: number) => [...adminKeys.provisioning.all, 'logs', id] as const,
  },
  statistics: {
    all: ['admin', 'statistics'] as const,
    summary: () => [...adminKeys.statistics.all, 'summary'] as const,
  },
  developerApiKeys: {
    all: ['admin', 'developer', 'apiKeys'] as const,
    list: (orgId?: string | number) => [...adminKeys.developerApiKeys.all, orgId] as const,
  },

  systemHealth: () => ['admin', 'systemHealth'] as const,
  systemMetrics: () => ['admin', 'systemMetrics'] as const,
}
// ============================================================================
import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query'
import { FetchResponse, HttpError, PaginatedResponse } from '@serafort/platform-core'
import { adminService } from '../services/adminService'
export type { AdminUser }
import type {
  OIDCClient,
  CreateOIDCClientRequest,
  UpdateOIDCClientRequest,
  AdminUser,
  CreateUserRequest,
  UpdateUserRequest,
  SSFConfig,
  MessageResponse,
  Role,
  Permission,
  AccessPolicy,
  Organization,
  CreateOrganizationRequest,
  OrganizationMember,
  OrganizationInvitation,
  MemberOverride,
  AuditLogsPage,
  Connector,
  ConnectorLog,
  SCIMToken,
  SAMLConfig,
  EmailTemplate,
  EmailTestRequest,
  BroadcastSSFEventRequest,
  BroadcastSSFEventResponse,
  MFAStats,
  UserStats,
  BulkActionRequest,
  BulkActionResult,
  AuthScope,
  CreateScopeRequest,
  UpdateScopeRequest,
  SCIMConfig,
  DetailedHealthReport,
  BasicMetrics,
  JWKSKey,
  JWKSKeyDetail,
  CreateJWKSKeyRequest,
  DomainVerification,
  DeveloperApiKey,
  JsonObject,
  PolicyGraph,
  PolicySet,
} from '../services/adminService'
// ============================================================================
// OIDC Client Management Hooks
// ============================================================================
/**
 * Get all OIDC clients
 */
export function useOIDCClients(
  _options?: Omit<UseQueryOptions<FetchResponse<OIDCClient[]>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.oidc.clients(),
    queryFn: () => adminService.listOIDCClients(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}
/**
 * Get a specific OIDC client by ID
 */
export function useOIDCClient(
  id: string | number | null | undefined,
  _options?: Omit<UseQueryOptions<FetchResponse<OIDCClient>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.oidc.client(id!),
    queryFn: () => adminService.getOIDCClient(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
/**
 * Create a new OIDC client
 */
export function useCreateOIDCClient(
  options?: UseMutationOptions<
    FetchResponse<OIDCClient>,
    HttpError,
    CreateOIDCClientRequest,
    unknown
  >,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (data) => adminService.createOIDCClient(data),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.oidc.clients() })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Update an OIDC client
 */
export function useUpdateOIDCClient(
  options?: UseMutationOptions<
    FetchResponse<OIDCClient>,
    HttpError,
    { id: string | number; data: UpdateOIDCClientRequest },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: ({ id, data }) => adminService.updateOIDCClient(id, data),
    onSuccess: (...args) => {
      const [, variables] = args
      queryClient.invalidateQueries({ queryKey: adminKeys.oidc.clients() })
      queryClient.invalidateQueries({ queryKey: adminKeys.oidc.client(variables.id) })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Delete an OIDC client
 */
export function useDeleteOIDCClient(
  options?: UseMutationOptions<FetchResponse<MessageResponse>, HttpError, string | number, unknown>,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (id) => adminService.deleteOIDCClient(id),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.oidc.clients() })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Rotate client secret
 */
export function useRotateClientSecret(
  options?: UseMutationOptions<
    FetchResponse<{ client_secret: string }>,
    HttpError,
    string | number,
    unknown
  >,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (id) => adminService.rotateClientSecret(id),
    ...options,
    onSuccess: (...args) => {
      const [, clientId] = args
      queryClient.invalidateQueries({ queryKey: adminKeys.oidc.client(clientId) })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Get client branding
 */
export function useClientBranding(
  id: string | number | null | undefined,
  _options?: Omit<UseQueryOptions<FetchResponse<JsonObject>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.oidc.branding(id!),
    queryFn: () => adminService.getClientBranding(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
/**
 * Update client branding
 */
export function useUpdateClientBranding(
  options?: UseMutationOptions<
    FetchResponse<JsonObject>,
    HttpError,
    { id: string | number; data: JsonObject },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: ({ id, data }) => adminService.updateClientBranding(id, data),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args
      queryClient.invalidateQueries({
        queryKey: adminKeys.oidc.branding(variables.id),
      })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
// ============================================================================
// User Management Hooks
// ============================================================================
/**
 * Get all users with pagination and filters
 */
export function useUsers(
  params?: {
    page?: number
    limit?: number
    search?: string
    role?: string
    status?: string
  },
  _options?: Omit<
    UseQueryOptions<FetchResponse<PaginatedResponse<AdminUser>>, HttpError>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: adminKeys.users.list(params),
    queryFn: () => adminService.listUsers(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}
/**
 * Get a specific user by ID
 */
export function useUser(
  id: string | number | null | undefined,
  _options?: Omit<UseQueryOptions<FetchResponse<AdminUser>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.users.detail(id!),
    queryFn: () => adminService.getUser(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
/**
 * Create a new user
 */
export function useCreateUser(
  options?: UseMutationOptions<FetchResponse<AdminUser>, HttpError, CreateUserRequest, unknown>,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (data) => adminService.createUser(data),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users.all })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Update an existing user
 */
export function useUpdateUser(
  options?: UseMutationOptions<
    FetchResponse<AdminUser>,
    HttpError,
    { id: string | number; data: UpdateUserRequest },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: ({ id, data }) => adminService.updateUser(id, data),
    onSuccess: (...args) => {
      const [, variables] = args
      queryClient.invalidateQueries({ queryKey: adminKeys.users.all })
      queryClient.invalidateQueries({ queryKey: adminKeys.users.detail(variables.id) })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
export function useDeleteUser(
  options?: UseMutationOptions<FetchResponse<MessageResponse>, HttpError, string | number, unknown>,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (id) => adminService.deleteUser(id),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users.all })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Impersonate a user
 */
export function useImpersonateUser(
  options?: UseMutationOptions<
    FetchResponse<{ token: string }>,
    HttpError,
    string | number,
    unknown
  >,
) {
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (id) => adminService.impersonateUser(id),
    ...options,
    onSuccess: (...args) => {
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
// ============================================================================
// Dashboard Hooks
// ============================================================================
/**
 * Get admin dashboard stats
 */
export function useAdminDashboard(
  _options?: Omit<
    UseQueryOptions<
      FetchResponse<{
        totalUsers: number
        activeUsers: number
        newSignups: number
        failedLogins: number
        activeSessions: number
        mfaAdoption: string
        totalBanned: number
        newBans: number
        pendingAppeals: number
        systemHealth: string
      }>,
      HttpError
    >,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: () => adminService.getDashboard(),
    staleTime: 1000 * 60 * 2,
  })
}
// ============================================================================
// Audit Logs Hooks
// ============================================================================
/**
 * Get audit logs with filters
 */
export function useAuditLogs(
  params?: {
    page?: number
    limit?: number
    user_id?: number
    action?: string
    start_date?: string
    end_date?: string
  },
  options?: Omit<UseQueryOptions<FetchResponse<AuditLogsPage>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.auditLogs(params),
    queryFn: () => adminService.getAuditLogs(params),
    staleTime: 1000 * 60 * 2,
    ...options,
  })
}
/**
 * Get impersonation audit logs
 */
export function useImpersonationLogs(
  params?: { page?: number; limit?: number },
  options?: Omit<UseQueryOptions<FetchResponse<AuditLogsPage>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.impersonationLogs(params),
    queryFn: () => adminService.getImpersonationLogs(params),
    staleTime: 1000 * 60 * 2,
    ...options,
  })
}
// ============================================================================
// Webhook Management Hooks
// ============================================================================
/**
 * List all webhooks
 */
export function useWebhooks(
  _options?: Omit<UseQueryOptions<FetchResponse<JsonObject[]>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.webhooks.all,
    queryFn: () => adminService.listWebhooks(),
    staleTime: 1000 * 60 * 5,
  })
}
/**
 * Get a specific webhook
 */
export function useWebhook(
  id: string | number | null | undefined,
  _options?: Omit<UseQueryOptions<FetchResponse<JsonObject>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.webhooks.detail(id!),
    queryFn: () => adminService.getWebhook(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
/**
 * Create a webhook
 */
export function useCreateWebhook(
  options?: UseMutationOptions<
    FetchResponse<JsonObject>,
    HttpError,
    { url: string; events: string[]; secret?: string },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (data) => adminService.createWebhook(data),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.webhooks.all })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Update a webhook
 */
export function useUpdateWebhook(
  options?: UseMutationOptions<
    FetchResponse<JsonObject>,
    HttpError,
    { id: string | number; data: JsonObject },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: ({ id, data }) => adminService.updateWebhook(id, data),
    onSuccess: (...args) => {
      const [, variables] = args
      queryClient.invalidateQueries({ queryKey: adminKeys.webhooks.all })
      queryClient.invalidateQueries({ queryKey: adminKeys.webhooks.detail(variables.id) })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Delete a webhook
 */
export function useDeleteWebhook(
  options?: UseMutationOptions<FetchResponse<MessageResponse>, HttpError, string | number, unknown>,
) {
  const queryClient = useQueryClient()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (id) => adminService.deleteWebhook(id),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.webhooks.all })
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
/**
 * Test a webhook
 */
export function useTestWebhook(
  options?: UseMutationOptions<FetchResponse<MessageResponse>, HttpError, string | number, unknown>,
) {
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}
  return useMutation({
    mutationFn: (id) => adminService.testWebhook(id),
    ...options,
    onSuccess: (...args) => {
      customOnSuccess?.(...args)
    },
    onError: (...args) => {
      customOnError?.(...args)
    },
    ...restOptions,
  })
}
// ============================================================================
// ── ROLES ────────────────────────────────────────────────────────────────
export function useRoles(
  params?: { page?: number; limit?: number; search?: string },
  _options?: Omit<
    UseQueryOptions<FetchResponse<PaginatedResponse<Role>>, HttpError>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: adminKeys.rbac.roles.list(params),
    queryFn: () => adminService.listRoles(params),
    staleTime: 1000 * 60 * 5,
  })
}
/** Snapshot taken before an optimistic role edit so a failure can roll it back. */
interface RoleMutationContext {
  previousRole?: FetchResponse<Role>
}

type RoleSyncOptions<TVariables> = Omit<
  UseMutationOptions<FetchResponse<Role>, HttpError, TVariables, RoleMutationContext>,
  'mutationFn'
>
export function useCreateRole(
  options?: UseMutationOptions<
    FetchResponse<Role>,
    HttpError,
    { name: string; description?: string; guard_name?: string },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => adminService.createRole(data),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.rbac.roles.all() })
      options?.onSuccess?.(...args)
    },
  })
}
// ── PERMISSIONS ──────────────────────────────────────────────────────────
export function usePermissions(
  _options?: Omit<UseQueryOptions<FetchResponse<Permission[]>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.rbac.permissions(),
    queryFn: () => adminService.listPermissions(),
    staleTime: 1000 * 60 * 5,
  })
}
// ── ACCESS POLICIES ──────────────────────────────────────────────────────
export function useAccessPolicies(
  orgId: number | null | undefined,
  _options?: Omit<
    UseQueryOptions<FetchResponse<AccessPolicy[]>, HttpError>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: [...adminKeys.rbac.policies(), orgId],
    queryFn: () => adminService.getAccessPolicies(orgId!),
    enabled: !!orgId,
    staleTime: 1000 * 60 * 5,
  })
}
export function useSaveAccessPolicies(
  orgId: number | null | undefined,
  options?: Omit<
    UseMutationOptions<FetchResponse<MessageResponse>, HttpError, AccessPolicy[], unknown>,
    'mutationFn'
  >,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (policies) => adminService.saveAccessPolicies(orgId!, policies),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: [...adminKeys.rbac.policies(), orgId],
      })
      options?.onSuccess?.(...args)
    },
  })
}

export function useSimulatePolicy(
  options?: UseMutationOptions<
    FetchResponse<JsonObject>,
    HttpError,
    {
      graph: PolicyGraph
      request: {
        subject: Record<string, unknown>
        action: string
        resource: Record<string, unknown>
        environment?: Record<string, unknown>
      }
    },
    unknown
  >,
) {
  return useMutation({
    mutationFn: (data) => adminService.simulatePolicyGraph(data),
    ...options,
  })
}

export function useCompilePolicy(
  options?: UseMutationOptions<FetchResponse<JsonObject>, HttpError, { graph: PolicyGraph }, unknown>,
) {
  return useMutation({
    mutationFn: (data) => adminService.compilePolicyGraph(data),
    ...options,
  })
}

export function useDecompilePolicy(
  options?: UseMutationOptions<FetchResponse<JsonObject>, HttpError, { policySet: PolicySet }, unknown>,
) {
  return useMutation({
    mutationFn: (data) => adminService.decompilePolicySet(data),
    ...options,
  })
}

export function useDefaultPolicySet(
  options?: Omit<UseQueryOptions<FetchResponse<JsonObject>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: [...adminKeys.rbac.policies(), 'default'],
    queryFn: () => adminService.getDefaultPolicySet(),
    staleTime: 1000 * 60 * 10,
    ...options,
  })
}

export function useEvaluatePolicy(
  options?: UseMutationOptions<
    FetchResponse<{
      effect: 'Permit' | 'Deny' | 'NotApplicable' | 'Indeterminate'
      reasons?: string[]
      traces?: unknown[]
    }>,
    HttpError,
    {
      policySet?: PolicySet
      request: {
        subject: Record<string, unknown>
        action: string
        resource: Record<string, unknown>
        environment?: Record<string, unknown>
      }
    },
    unknown
  >,
) {
  return useMutation({
    mutationFn: (data) => adminService.evaluatePolicy(data),
    ...options,
  })
}

export function useDeveloperApiKeys(
  orgId?: string | number,
  options?: Omit<UseQueryOptions<FetchResponse<DeveloperApiKey[]>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.developerApiKeys.list(orgId),
    queryFn: () => adminService.getDeveloperApiKeys(orgId),
    staleTime: 1000 * 60 * 2,
    ...options,
  })
}

export function useCreateDeveloperApiKey(
  options?: UseMutationOptions<
    FetchResponse<DeveloperApiKey & { key: string }>,
    HttpError,
    { orgId?: string | number; data: { name: string; expiresAt?: string } },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orgId, data }) => adminService.createDeveloperApiKey(orgId, data),
    ...options,
    onSuccess: (...args) => {
      const [, vars] = args
      queryClient.invalidateQueries({ queryKey: adminKeys.developerApiKeys.list(vars.orgId) })
      queryClient.invalidateQueries({ queryKey: adminKeys.developerApiKeys.all })
      options?.onSuccess?.(...args)
    },
  })
}

export function useRevokeDeveloperApiKey(
  options?: UseMutationOptions<
    FetchResponse<MessageResponse>,
    HttpError,
    { orgId?: string | number; keyId: string | number },
    unknown
  >,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orgId, keyId }) => adminService.revokeDeveloperApiKey(orgId, keyId),
    ...options,
    onSuccess: (...args) => {
      const [, vars] = args
      queryClient.invalidateQueries({ queryKey: adminKeys.developerApiKeys.list(vars.orgId) })
      queryClient.invalidateQueries({ queryKey: adminKeys.developerApiKeys.all })
      options?.onSuccess?.(...args)
    },
  })
}
export function useImpersonateOrganization(
  options?: UseMutationOptions<
    FetchResponse<{ token: string; user: JsonObject }>,
    HttpError,
    number | string,
    unknown
  >,
) {
  return useMutation({
    mutationFn: (id) => adminService.impersonateOrganization(id),
    ...options,
  })
}
/**
 * Get active sessions for a specific user
 */
export function useUserSessions(
  userId: number | string | null | undefined,
  _options?: Omit<UseQueryOptions<FetchResponse<JsonObject[]>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.users.sessions(userId!),
    queryFn: () => adminService.getUserSessions(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  })
}
export const useSecurityHealth = () => {
  return useQuery({
    queryKey: ['admin', 'security', 'health'],
    queryFn: () => adminService.getSecurityHealth(),
  })
}

/**
 * Get detailed system health status
 */
export function useSystemHealth(
  options?: Omit<
    UseQueryOptions<FetchResponse<DetailedHealthReport>, HttpError>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: adminKeys.systemHealth(),
    queryFn: () => adminService.getSystemHealth(),
    staleTime: 1000 * 10,
    ...options,
  })
}

/**
 * Get basic system metrics
 */
export function useSystemMetrics(
  options?: Omit<UseQueryOptions<FetchResponse<BasicMetrics>, HttpError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: adminKeys.systemMetrics(),
    queryFn: () => adminService.getSystemMetrics(),
    staleTime: 1000 * 10,
    ...options,
  })
}

// ============================================================================
// SSF Configuration Hooks
// ============================================================================
