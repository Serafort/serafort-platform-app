import { apiClient, FetchResponse, PaginatedResponse } from '@serafort/platform-core'
import { ENDPOINTS } from '@serafort/platform-core'
import type { SCIMConfig } from '../../../domain-kernel/src/types'
import type {
  SAMLConfig,
  JWKSKey,
  CreateJWKSKeyRequest,
  JWKSKeyDetail,
  SSFConfig,
  BroadcastSSFEventRequest,
  BroadcastSSFEventResponse,
} from '../../../domain-kernel/src/types'
import type {
  AccessPolicy,
  Role,
  Permission,
  RoleMember,
  RoleMembersResponse,
} from '@serafort/shared-types'
export type { AccessPolicy, Role, Permission, RoleMember, RoleMembersResponse }
export type { SCIMConfig }

/** A JSON object whose shape this layer does not model. */
export type JsonObject = Record<string, unknown>

/**
 * The policy canvas graph as it crosses the wire. The engine owns the node and
 * edge schema; this layer only carries it between the canvas and the API.
 */
export type PolicyGraph = JsonObject

/** A compiled policy set, opaque to this layer for the same reason. */
export type PolicySet = JsonObject

/** The camelCase / snake_case aliases a raw RBAC row may carry. */
interface LegacyRow {
  guard_name?: string
  guardName?: string
  users_count?: number
  usersCount?: number
  created_at?: string
  createdAt?: string
  updated_at?: string
  updatedAt?: string
  parents?: unknown
}
export type {
  SAMLConfig,
  JWKSKey,
  CreateJWKSKeyRequest,
  JWKSKeyDetail,
  SSFConfig,
  BroadcastSSFEventRequest,
  BroadcastSSFEventResponse,
}

// ============================================================================
// Type Definitions
// ============================================================================

export interface DependencyStatus {
  id: string
  name: string
  description: string
  status: 'healthy' | 'degraded' | 'outage'
  responseTime: string | number
  version: string
}

export interface DetailedHealthReport {
  status: 'healthy' | 'degraded' | 'unhealthy'
  healthScore: number
  lastCheck: string
  timestamp: string
  environment: string
  appVersion: string
  uptime: string
  server: string
  dependencies: Array<DependencyStatus>
}

export interface BasicMetrics {
  uptime: number
  memoryUsage: {
    rss: number
    heapTotal: number
    heapUsed: number
    external: number
    arrayBuffers: number
  }
  timestamp: string
}

export interface RolePermissionSyncRequest {
  permission_ids: number[]
}

export interface MemberOverride {
  id: number
  memberId: number
  permissionId: number
  grant: boolean
  permission?: {
    id: number
    name: string
    resource: string
  }
}

export interface OrganizationMembership {
  id: number
  user_id: number
  organization_id: number
  role_id: number
  organization?: {
    id: number
    name: string
    slug: string
  }
}

export interface AuditLog {
  id: number
  actor_id?: number
  user_id?: number
  action: string
  resource_type: string
  resource_id?: number | string
  ip_address?: string | null
  user_agent?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  metadata: JsonObject | null
  travel_logs?: JsonObject[]
  created_at: string
  createdAt?: string
}

export interface AuditLogsPage {
  logs: AuditLog[]
  total?: number
  data?: AuditLog[]
}

export interface Organization {
  /** UUIDv7 in the current backend; legacy numeric ids still type-check. */
  id: number | string
  name: string
  slug: string
  status?: string
  domain?: string | null
  supportEmail?: string | null
  /** Legacy snake_case alias; the API serializes `supportEmail`. */
  support_email?: string | null
  logo_url?: string | null
  members_count?: number
  ownerId?: number

  domainVerifications?: {
    id: number
    domain: string
    status: string
    verified_at: string
    verification_token: string
  }[]
  created_at?: string
  updated_at?: string
  createdAt?: string
  updatedAt?: string
  brandingConfig?: {
    primaryColor?: string
    secondaryColor?: string
    logo_url?: string
    logoUrl?: string
    [key: string]: unknown
  }
  securityPolicies?: {
    enforceMfa?: boolean
    ssoOnly?: boolean
    allowPublicSignup?: boolean
    [key: string]: unknown
  }
  members?: OrganizationMember[]
}

export interface OrganizationMember {
  id: number
  user_id?: number
  organization_id?: number
  /** A role slug, or the joined role record when the API expands it. */
  role: string | { id?: number | string; name: string }
  user?: {
    id: number
    email: string
    full_name?: string
    firstName?: string
    lastName?: string
    avatar_url?: string | null
  }
  joined_at?: string
  createdAt?: string
}

export interface OrganizationInvitation {
  id: number
  email: string
  role: string
  status: 'pending' | 'accepted' | 'expired'
  expires_at: string
  created_at: string
}

export interface CreateOrganizationRequest {
  name: string
  slug: string
  domain?: string
}

export interface InviteToOrganizationRequest {
  email: string
  role: string
  message?: string
}

export interface Connector {
  id: number
  name: string
  type: 'scim' | 'ldap' | 'azure_ad' | 'okta' | 'google' | string
  status: 'active' | 'inactive' | 'error' | string
  last_sync_at: string | null
  sync_count: number
  error_message: string | null
  config: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface ConnectorLog {
  id: number
  connector_id: number
  action: string
  event?: string
  status: 'success' | 'error' | 'warning' | string
  details: string
  records_processed: number
  created_at: string
  createdAt?: string
}

export interface SCIMToken {
  id: number
  name: string
  description: string | null
  last_used_at: string | null
  created_at: string
  // token only present on creation
  token?: string
}

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  preview_text: string
  category: string
  last_modified: string
}

export interface EmailTestRequest {
  template_id: string
  recipient: string
  variables?: Record<string, string>
}

export interface MFAStats {
  total_enabled: number
  totp_count: number
  passkey_count: number
  adoption_rate: number
  daily_challenges: Array<{ date: string; count: number }>
}

export interface UserStats {
  total: number
  active: number
  inactive: number
  banned: number
  new_today: number
  new_this_week: number
}

export type BulkActionType = 'activate' | 'deactivate' | 'delete' | 'assign_role' | 'ban'

export interface BulkActionRequest {
  ids: number[]
  action: BulkActionType
  payload?: { role_id?: number; reason?: string }
}

export interface BulkActionResult {
  succeeded: number[]
  failed: Array<{ id: number; reason: string }>
}

export interface OIDCClient {
  id: string | number
  client_id: string
  client_name: string
  /** Display-name alias some API versions return. */
  name?: string
  client_secret?: string
  type: string
  description: string | null
  status: string
  scopes: string[]
  /** Space-delimited form some API versions return instead of `scopes`. */
  scope?: string
  redirect_uris: string[]
  grant_types: string[]
  response_types: string[]
  token_endpoint_auth_method: string
  is_fapi_compliant: boolean
  created_at: string
  updated_at: string
}

export interface CreateOIDCClientRequest {
  name: string
  redirectUris: string[]
  grantTypes?: string[]
  responseTypes?: string[]
  scope?: string
  token_endpoint_auth_method?: string
  is_fapi_compliant?: boolean
}

export interface UpdateOIDCClientRequest {
  name?: string
  redirectUris?: string[]
  grantTypes?: string[]
  responseTypes?: string[]
  scope?: string
  token_endpoint_auth_method?: string
  is_fapi_compliant?: boolean
  description?: string
}

export interface AuthScope {
  id: number
  name: string
  displayName?: string
  description?: string
  isSystem?: boolean
  permissionsMapping?: string[]
  createdAt?: string
  updatedAt?: string
}

export interface CreateScopeRequest {
  name: string
  displayName?: string
  description?: string
}
export interface MessageResponse {
  message: string
}

export interface DomainVerification {
  id: string
  organization_id: string
  domain: string
  status: 'pending' | 'verified' | 'failed'
  verified: boolean
  method: 'dns' | 'http'
  /** Null once verified: the value only matters while it still has to be published. */
  verification_token: string | null
  verified_at: string | null
  created_at: string | null
  updated_at: string | null
}

export interface DeveloperApiKey {
  id: number
  name: string
  /**
   * Leading, non-secret characters of the key (`cap_` + 8 hex). Null for keys
   * provisioned before the backend stored it — the raw key is never kept, so
   * those can't be backfilled.
   */
  prefix: string | null
  userId: number
  expiresAt: string | null
  lastUsedAt: string | null
  createdAt: string
  updatedAt: string
  // Present only on the create response — the raw secret, shown once.
  key?: string
}

export interface CreateUserRequest {
  email: string
  password: string
  firstname: string
  lastname: string
  role_id?: number
}

export interface UpdateUserRequest {
  email?: string
  firstname?: string
  lastname?: string
  role_id?: number
  is_active?: boolean
  apiAccessEnabled?: boolean
  maintenanceModeBypass?: boolean
}

export interface UpdateScopeRequest {
  name?: string
  displayName?: string
  description?: string
}

export interface AdminUser {
  id: number
  email: string
  firstName: string
  lastName: string
  role: number
  phone: string | null
  sexe: string | null
  avatarUrl: string | null
  isActif: boolean
  emailVerified: boolean | string | null
  emailVerifiedAt: string | null
  isTermsSign: boolean
  mfaEnabled: boolean
  mfaEnrolledAt: string | null
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED' | string
  suspendedReason?: string | null
  isAdmin: boolean
  apiAccessEnabled: boolean
  maintenanceModeBypass: boolean
  createdAt: string
  updatedAt: string
}

// ============================================================================
// Response Normalizers
// ============================================================================

/**
 * `Role`/`Permission` rows come from Lucid models under `AppBaseModel`,
 * which sets `static namingStrategy = new CamelCaseNamingStrategy()` — so
 * the wire response is already camelCase (`guardName`, `usersCount`,
 * `createdAt`, `updatedAt`), never the snake_case the shared `Role`/
 * `Permission` types (and every screen reading them, e.g. `role.guard_name`
 * in `RoleList`/`RoleDetailView`/`PermissionRegistry`) assume. These
 * normalizers backfill the snake_case aliases the UI-facing types declare
 * so existing reads keep working without touching every screen, while
 * leaving the camelCase fields in place for anything that already reads
 * those correctly.
 */
export function normalizePermission(raw: Permission): Permission {
  if (!raw) return raw
  const anyRaw = raw as unknown as LegacyRow
  return {
    ...raw,
    guard_name: anyRaw.guard_name ?? anyRaw.guardName ?? 'web',
    created_at: anyRaw.created_at ?? anyRaw.createdAt,
    updated_at: anyRaw.updated_at ?? anyRaw.updatedAt,
  }
}

export function normalizeRole(raw: Role): Role {
  if (!raw) return raw
  const anyRaw = raw as unknown as LegacyRow
  return {
    ...raw,
    guard_name: anyRaw.guard_name ?? anyRaw.guardName ?? 'web',
    users_count: anyRaw.users_count ?? anyRaw.usersCount ?? 0,
    created_at: anyRaw.created_at ?? anyRaw.createdAt,
    updated_at: anyRaw.updated_at ?? anyRaw.updatedAt,
    permissions: Array.isArray(raw.permissions) ? raw.permissions.map(normalizePermission) : raw.permissions,
    parents: Array.isArray(anyRaw.parents) ? (anyRaw.parents as Role[]).map(normalizeRole) : (anyRaw.parents as Role[] | undefined),
  }
}

/**
 * `org_id` query param, omitted when no organization is resolved. The
 * developer-key endpoints are user-scoped and ignore it, so a missing id must
 * not block a call or be replaced with a made-up one.
 */
const orgParams = (orgId?: string | number): { org_id?: string | number } =>
  orgId === undefined || orgId === null || orgId === '' ? {} : { org_id: orgId }

// ============================================================================
// Admin Service Class
// ============================================================================

export class AdminService {
  // ==========================================================================
  // OIDC Client Management
  // ==========================================================================

  /**
   * Get all OIDC clients
   */
  async listOIDCClients(): Promise<FetchResponse<OIDCClient[]>> {
    return apiClient.get<OIDCClient[]>('/api/admin/clients')
  }

  /**
   * Get a specific OIDC client by ID
   */
  async getOIDCClient(id: string | number): Promise<FetchResponse<OIDCClient>> {
    return apiClient.get<OIDCClient>(`/api/admin/clients/${id}`)
  }

  /**
   * Create a new OIDC client
   */
  async createOIDCClient(data: CreateOIDCClientRequest): Promise<FetchResponse<OIDCClient>> {
    return apiClient.post<OIDCClient>('/api/admin/clients', data)
  }

  /**
   * Update an existing OIDC client
   */
  async updateOIDCClient(
    id: string | number,
    data: UpdateOIDCClientRequest,
  ): Promise<FetchResponse<OIDCClient>> {
    return apiClient.patch<OIDCClient>(`/api/admin/clients/${id}`, data)
  }

  /**
   * Delete an OIDC client
   */
  async deleteOIDCClient(id: string | number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.delete<MessageResponse>(`/api/admin/clients/${id}`)
  }

  /**
   * Rotate client secret
   */
  async rotateClientSecret(id: string | number): Promise<FetchResponse<{ client_secret: string }>> {
    return apiClient.post<{ client_secret: string }>(`/api/admin/clients/${id}/rotate-secret`)
  }

  /**
   * Get client branding
   */
  async getClientBranding(id: string | number): Promise<FetchResponse<JsonObject>> {
    return apiClient.get(`/api/admin/clients/${id}/branding`)
  }

  /**
   * Update client branding
   */
  async updateClientBranding(id: string | number, data: JsonObject): Promise<FetchResponse<JsonObject>> {
    return apiClient.patch(`/api/admin/clients/${id}/branding`, data)
  }

  // ==========================================================================
  // User Management
  // ==========================================================================

  /**
   * Get all users with optional filters
   */
  async listUsers(params?: {
    page?: number
    limit?: number
    search?: string
    role?: string
    status?: string
  }): Promise<FetchResponse<PaginatedResponse<AdminUser>>> {
    return apiClient.get('/api/admin/users', { params })
  }

  /**
   * Get a specific user by ID
   */
  async getUser(id: string | number): Promise<FetchResponse<AdminUser>> {
    return apiClient.get<AdminUser>(`/api/admin/users/${id}`)
  }

  /**
   * Create a new user
   */
  async createUser(data: CreateUserRequest): Promise<FetchResponse<AdminUser>> {
    return apiClient.post<AdminUser>('/api/admin/users', data)
  }

  /**
   * Update an existing user
   */
  async updateUser(
    id: string | number,
    data: UpdateUserRequest,
  ): Promise<FetchResponse<AdminUser>> {
    return apiClient.put<AdminUser>(`/api/admin/users/${id}`, data)
  }

  /**
   * Delete a user
   */
  async deleteUser(id: string | number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.delete<MessageResponse>(`/api/admin/users/${id}`)
  }

  /**
   * Impersonate a user
   */
  async impersonateUser(id: string | number): Promise<FetchResponse<{ token: string }>> {
    return apiClient.post<{ token: string }>(`/api/admin/users/${id}/impersonate`)
  }

  /**
   * Get active sessions for a specific user
   */
  async getUserSessions(id: number | string): Promise<FetchResponse<JsonObject[]>> {
    return apiClient.get<JsonObject[]>(ENDPOINTS.admin.users.sessions(id as number))
  }

  // ==========================================================================
  // SAML Configuration
  // ==========================================================================

  /**
   * Get SAML configuration
   */
  async getSAMLConfig(): Promise<FetchResponse<SAMLConfig>> {
    return apiClient.get<SAMLConfig>('/api/admin/saml/config')
  }

  /**
   * Update SAML configuration
   */
  async updateSAMLConfig(data: Partial<SAMLConfig>): Promise<FetchResponse<SAMLConfig>> {
    return apiClient.put<SAMLConfig>('/api/admin/saml/config', data)
  }

  /**
   * Get SAML metadata
   */
  async getSAMLMetadata(): Promise<FetchResponse<string>> {
    return apiClient.get<string>('/api/admin/saml/metadata')
  }

  /**
   * Upload IdP metadata
   */
  async uploadSAMLMetadata(file: File): Promise<FetchResponse<MessageResponse>> {
    const formData = new FormData()
    formData.append('metadata', file)
    return apiClient.post<MessageResponse>('/api/admin/saml/metadata/upload', formData)
  }

  /**
   * Fetch remote SAML metadata from a URL
   */
  async fetchRemoteMetadata(
    url: string,
  ): Promise<FetchResponse<{ xml: string; entityId: string; name: string }>> {
    return apiClient.post('/api/admin/saml/metadata/fetch-remote', { url })
  }

  /**
   * List recently explored SAML entities
   */
  async listRecentSAMLEntities(): Promise<FetchResponse<JsonObject[]>> {
    return apiClient.get('/api/admin/saml/entities/recent')
  }

  // Consolidated into Domain Verification section below

  // ==========================================================================
  // Audit Logs
  // ==========================================================================

  /**
   * Get admin dashboard stats
   */
  async getDashboard(): Promise<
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
    }>
  > {
    return apiClient.get('/api/admin/dashboard')
  }

  /**
   * Get audit logs
   */
  async getAuditLogs(params?: {
    page?: number
    limit?: number
    user_id?: number
    action?: string
    start_date?: string
    end_date?: string
  }): Promise<FetchResponse<AuditLogsPage>> {
    return apiClient.get<AuditLogsPage>('/api/admin/audit-logs', { params })
  }

  /**
   * Get impersonation audit logs
   */
  async getImpersonationLogs(params?: {
    page?: number
    limit?: number
  }): Promise<FetchResponse<AuditLogsPage>> {
    return apiClient.get<AuditLogsPage>('/api/admin/audit-logs', {
      params: { ...params, action: 'USER_IMPERSONATION_START' },
    })
  }

  /**
   * Export audit logs
   */

  /**
   * Get system statistics summary
   */
  async getStatisticsSummary(): Promise<FetchResponse<JsonObject>> {
    return apiClient.get('/api/admin/statistics/summary')
  }

  // ==========================================================================
  // Webhooks
  // ==========================================================================

  /**
   * List all webhooks
   */
  async listWebhooks(): Promise<FetchResponse<JsonObject[]>> {
    return apiClient.get('/api/admin/webhooks')
  }

  /**
   * Get webhook details
   */
  async getWebhook(id: string | number): Promise<FetchResponse<JsonObject>> {
    return apiClient.get(`/api/admin/webhooks/${id}`)
  }

  /**
   * Create a webhook
   */
  async createWebhook(data: {
    url: string
    events: string[]
    secret?: string
  }): Promise<FetchResponse<JsonObject>> {
    return apiClient.post('/api/admin/webhooks', data)
  }

  /**
   * Update a webhook
   */
  async updateWebhook(id: string | number, data: JsonObject): Promise<FetchResponse<JsonObject>> {
    return apiClient.patch(`/api/admin/webhooks/${id}`, data)
  }

  /**
   * Delete a webhook
   */
  async deleteWebhook(id: string | number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.delete<MessageResponse>(`/api/admin/webhooks/${id}`)
  }

  /**
   * Test a webhook
   */
  async testWebhook(id: string | number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.post<MessageResponse>(`/api/admin/webhooks/${id}/test`)
  }

  // ==========================================================================
  // RBAC — Roles
  // ==========================================================================

  /** List all roles with pagination and search */
  async listRoles(params?: {
    page?: number
    limit?: number
    search?: string
  }): Promise<FetchResponse<PaginatedResponse<Role>>> {
    const response = await apiClient.get<PaginatedResponse<Role>>(ENDPOINTS.rbac.roles.list, {
      params,
    })
    return {
      ...response,
      data: {
        ...response.data,
        data: (response.data?.data ?? []).map(normalizeRole),
      },
    }
  }

  /** Create a new role */
  async createRole(data: {
    name: string
    guard_name?: string
    description?: string
  }): Promise<FetchResponse<Role>> {
    // `RolesController.store` only reads `name`/`description` — `guard_name`
    // has no write path server-side today (the column exists on `roles`, the
    // controller just never allow-lists it). No screen currently collects a
    // guard on role creation, so this is a known, reported gap rather than a
    // silent drop of user-entered data.
    const response = await apiClient.post<Role>(ENDPOINTS.rbac.roles.store, data)
    return { ...response, data: normalizeRole(response.data) }
  }

  // ==========================================================================
  // RBAC — Permissions
  // ==========================================================================

  async listPermissions(): Promise<FetchResponse<Permission[]>> {
    const response = await apiClient.get<Permission[]>(ENDPOINTS.rbac.permissions.list)
    return { ...response, data: (response.data ?? []).map(normalizePermission) }
  }

  // ==========================================================================
  // RBAC — Access Policies & Overrides
  // ==========================================================================

  /**
   * Get access policies
   */
  async getAccessPolicies(orgId: number): Promise<FetchResponse<AccessPolicy[]>> {
    if (isNaN(orgId) || orgId <= 0) {
      throw new Error('Valid organization context required for access policies.')
    }
    return apiClient.get<AccessPolicy[]>(ENDPOINTS.rbac.accessPolicies, {
      headers: { 'x-organization-id': String(orgId) },
    })
  }

  /**
   * Save access policies
   */
  async saveAccessPolicies(
    orgId: number,
    policies: AccessPolicy[],
  ): Promise<FetchResponse<MessageResponse>> {
    if (isNaN(orgId) || orgId <= 0) {
      throw new Error('Valid organization context required for access policies.')
    }
    return apiClient.post<MessageResponse>(
      ENDPOINTS.rbac.accessPolicies,
      { policies },
      { headers: { 'x-organization-id': String(orgId) } },
    )
  }

  /**
   * Simulate a visual policy graph against access request context
   */
  async simulatePolicyGraph(data: {
    graph: PolicyGraph
    request: {
      subject: Record<string, unknown>
      action: string
      resource: Record<string, unknown>
      environment?: Record<string, unknown>
    }
  }): Promise<FetchResponse<JsonObject>> {
    return apiClient.post(ENDPOINTS.rbac.policies.simulate, data)
  }

  /**
   * Compile a visual policy graph into an executable policy set
   */
  async compilePolicyGraph(data: { graph: PolicyGraph }): Promise<FetchResponse<JsonObject>> {
    return apiClient.post(ENDPOINTS.rbac.policies.compile, data)
  }

  /**
   * Decompile a policy set into a visual policy graph
   */
  async decompilePolicySet(data: { policySet: PolicySet }): Promise<FetchResponse<JsonObject>> {
    return apiClient.post(ENDPOINTS.rbac.policies.decompile, data)
  }

  /**
   * Get default template policy set
   */
  async getDefaultPolicySet(): Promise<FetchResponse<JsonObject>> {
    return apiClient.get(ENDPOINTS.rbac.policies.default)
  }

  /**
   * Evaluate a compiled policy against a concrete access request
   */
  async evaluatePolicy(data: {
    policySet?: PolicySet
    request: {
      subject: Record<string, unknown>
      action: string
      resource: Record<string, unknown>
      environment?: Record<string, unknown>
    }
  }): Promise<
    FetchResponse<{
      effect: 'Permit' | 'Deny' | 'NotApplicable' | 'Indeterminate'
      reasons?: string[]
      traces?: unknown[]
    }>
  > {
    return apiClient.post(ENDPOINTS.rbac.policies.evaluate, data)
  }

  /**
   * Get developer API keys.
   *
   * `orgId` is accepted for the caller's convenience but the backend
   * (`DeveloperApiKeysController.index`) scopes strictly by the
   * authenticated user (`where('user_id', user.id)`) — there is no
   * `organization_id` column on `developer_api_keys` at all. The param is
   * still sent (harmless) in case a future backend revision starts reading
   * it, but per-organization scoping is currently a capability gap, not a
   * wiring bug: it would need a schema migration to fix for real.
   */
  async getDeveloperApiKeys(
    orgId?: string | number,
  ): Promise<FetchResponse<DeveloperApiKey[]>> {
    return apiClient.get(ENDPOINTS.developerApiKeys.index, { params: orgParams(orgId) })
  }

  /**
   * Create a new developer API key. The backend returns the created key
   * flattened (`{...apiKey.toJSON(), key: rawKey}`), not wrapped in a
   * `{message, data}` envelope — the raw secret is a top-level `key` field.
   */
  async createDeveloperApiKey(
    orgId: string | number | undefined,
    data: { name: string; expiresAt?: string },
  ): Promise<FetchResponse<DeveloperApiKey & { key: string }>> {
    return apiClient.post(ENDPOINTS.developerApiKeys.store, data, {
      params: orgParams(orgId),
    })
  }

  /**
   * Revoke a developer API key. Key ids are UUIDs on the backend.
   */
  async revokeDeveloperApiKey(
    orgId: string | number | undefined,
    keyId: string | number,
  ): Promise<FetchResponse<MessageResponse>> {
    return apiClient.delete(ENDPOINTS.developerApiKeys.destroy(keyId), {
      params: orgParams(orgId),
    })
  }

  async impersonateOrganization(id: number | string): Promise<FetchResponse<{ token: string; user: JsonObject }>> {
    return apiClient.post<{ token: string; user: JsonObject }>(
      `/api/admin/organizations/${id}/impersonate`,
    )
  }

  async getInvitationDetails(token: string, email: string): Promise<FetchResponse<JsonObject>> {
    return apiClient.get(ENDPOINTS.auth.invitationDetails, {
      params: { token, email },
    })
  }

  async acceptInvitation(token: string, email: string): Promise<FetchResponse<JsonObject>> {
    return apiClient.post(ENDPOINTS.auth.acceptInvitation, { token, email })
  }

  async declineInvitation(token: string, email: string): Promise<FetchResponse<JsonObject>> {
    return apiClient.post(ENDPOINTS.auth.declineInvitation, { token, email })
  }

  // ==========================================================================
  // Provisioning & Directory Sync
  // ==========================================================================

  async listConnectors(): Promise<FetchResponse<Connector[]>> {
    return apiClient.get<Connector[]>(ENDPOINTS.admin.provisioning.connectors)
  }

  async createConnector(data: {
    name: string
    type: Connector['type']
    config: Record<string, unknown>
  }): Promise<FetchResponse<Connector>> {
    return apiClient.post<Connector>(ENDPOINTS.admin.provisioning.store, data)
  }

  async getConnector(id: number): Promise<FetchResponse<Connector>> {
    return apiClient.get<Connector>(ENDPOINTS.admin.provisioning.byId(id))
  }

  async updateConnector(id: number, data: Partial<Connector>): Promise<FetchResponse<Connector>> {
    return apiClient.patch<Connector>(ENDPOINTS.admin.provisioning.update(id), data)
  }

  async deleteConnector(id: number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.delete<MessageResponse>(ENDPOINTS.admin.provisioning.destroy(id))
  }

  async syncConnector(id: number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.post<MessageResponse>(ENDPOINTS.admin.provisioning.syncConnector(id))
  }

  async getConnectorLogs(
    id: number,
    params?: { page?: number; limit?: number },
  ): Promise<FetchResponse<PaginatedResponse<ConnectorLog>>> {
    return apiClient.get(ENDPOINTS.admin.provisioning.connectorLogs(id), { params })
  }

  // ==========================================================================
  // SCIM Token Management
  // ==========================================================================

  // SCIM Token Management
  async listSCIMTokens(): Promise<FetchResponse<SCIMToken[]>> {
    return apiClient.get(ENDPOINTS.admin.scim.tokens.index)
  }

  async createSCIMToken(data: {
    label: string
    expiresAt?: string
  }): Promise<FetchResponse<SCIMToken>> {
    return apiClient.post(ENDPOINTS.admin.scim.tokens.store, data)
  }

  async revokeSCIMToken(id: string | number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.delete(ENDPOINTS.admin.scim.tokens.destroy(id))
  }

  /**
   * Test SCIM connection
   */
  async testSCIMConnection(): Promise<
    FetchResponse<{ status: string; message: string; diagnostics: unknown }>
  > {
    return apiClient.post('/api/admin/scim/test')
  }

  // ==========================================================================
  // GDPR — Data Portability
  // ==========================================================================

  /**
   * List all data export requests for a specific user
   */
  async listDataExports(userId: number): Promise<FetchResponse<JsonObject[]>> {
    return apiClient.get(`/api/admin/users/${userId}/data-exports`)
  }

  /**
   * Request a new GDPR data export for a user
   */
  async requestDataExport(userId: number): Promise<FetchResponse<MessageResponse>> {
    return apiClient.post<MessageResponse>(`/api/admin/users/${userId}/data-exports`)
  }

  async getSecurityHealth(): Promise<FetchResponse<SecurityHealthResponse>> {
    return apiClient.get<SecurityHealthResponse>(ENDPOINTS.admin.security.health)
  }

  // ==========================================================================
  // SSF Configuration
  // ==========================================================================

  async getSSFConfig(): Promise<FetchResponse<SSFConfig>> {
    return apiClient.get<SSFConfig>(ENDPOINTS.admin.ssf.config)
  }

  async updateSSFConfig(
    config: SSFConfig,
  ): Promise<FetchResponse<{ message: string; config: SSFConfig }>> {
    return apiClient.put<{ message: string; config: SSFConfig }>(
      ENDPOINTS.admin.ssf.updateConfig,
      config,
    )
  }

  async testSSFStream(): Promise<
    FetchResponse<{ success: boolean; message: string; timestamp: string }>
  > {
    return apiClient.post<{ success: boolean; message: string; timestamp: string }>(
      ENDPOINTS.admin.ssf.test,
    )
  }

  async broadcastSSFEvent(
    data: BroadcastSSFEventRequest,
  ): Promise<FetchResponse<BroadcastSSFEventResponse>> {
    return apiClient.post<BroadcastSSFEventResponse>(ENDPOINTS.admin.ssf.broadcast, data)
  }

  async getSSFHistory(): Promise<FetchResponse<JsonObject[]>> {
    return apiClient.get<JsonObject[]>('/api/admin/ssf/history')
  }

  // ==========================================================================
  // JWKS Management
  // ==========================================================================

  /**
   * Get all JWKS keys
   */
  async getJWKSKeys(): Promise<FetchResponse<JWKSKey[]>> {
    return apiClient.get<JWKSKey[]>(ENDPOINTS.admin.jwks.index)
  }

  /**
   * Rotate JWKS keys
   */
  async rotateJWKSKeys(): Promise<FetchResponse<JWKSKey>> {
    return apiClient.post<JWKSKey>(ENDPOINTS.admin.jwks.rotate)
  }

  /**
   * Delete a JWKS key
   */
  async deleteJWKSKey(kid: string): Promise<FetchResponse<MessageResponse>> {
    return apiClient.delete<MessageResponse>(ENDPOINTS.admin.jwks.destroy(kid))
  }

  async createJWKSKey(data: CreateJWKSKeyRequest): Promise<FetchResponse<JWKSKey>> {
    return apiClient.post<JWKSKey>(ENDPOINTS.admin.jwks.store, data)
  }

  /**
   * Get a single JWKS key's public details
   */
  async getJWKSKeyDetail(kid: string): Promise<FetchResponse<JWKSKeyDetail>> {
    return apiClient.get<JWKSKeyDetail>(ENDPOINTS.admin.jwks.show(kid))
  }

  // ==========================================================================
  // System Health
  // ==========================================================================

  async getSystemHealth(): Promise<FetchResponse<DetailedHealthReport>> {
    return apiClient.get<DetailedHealthReport>(ENDPOINTS.health.detailed)
  }

  async getSystemMetrics(): Promise<FetchResponse<BasicMetrics>> {
    return apiClient.get<BasicMetrics>(ENDPOINTS.metrics.basic)
  }
}

export interface SecurityHealthResponse {
  score: number
  stats: {
    totalUsers: number
    mfaEnabled: number
    inactiveUsers: number
    oldTokens: number
  }
  recommendations: Array<{
    id: string
    title: string
    description: string
    severity: 'critical' | 'warning' | 'info'
  }>
}

export const adminService = new AdminService()
