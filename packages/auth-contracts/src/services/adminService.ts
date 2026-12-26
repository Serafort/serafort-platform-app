import { apiClient, type FetchResponse } from "@serafort/platform-store";
import type { PaginatedResponse } from "@serafort/shared-types";
import { ENDPOINTS } from "@serafort/api-contracts";
import type {
  SCIMConfig,
  SAMLConfig,
  JWKSKey,
  CreateJWKSKeyRequest,
  JWKSKeyDetail,
  SSFConfig,
  BroadcastSSFEventRequest,
  BroadcastSSFEventResponse,
  AccessPolicy,
} from "@serafort/shared-types";

export type {
  SCIMConfig,
  SAMLConfig,
  JWKSKey,
  CreateJWKSKeyRequest,
  JWKSKeyDetail,
  SSFConfig,
  BroadcastSSFEventRequest,
  BroadcastSSFEventResponse,
} from "@serafort/shared-types";

export class AdminService {
  async listOIDCClients(): Promise<
    FetchResponse<import("../types").OIDCClient[]>
  > {
    return apiClient.get<import("../types").OIDCClient[]>(
      ENDPOINTS.admin.clients.index,
    );
  }

  async getOIDCClient(
    id: string | number,
  ): Promise<FetchResponse<import("../types").OIDCClient>> {
    return apiClient.get<import("../types").OIDCClient>(
      ENDPOINTS.admin.clients.byId(id as string),
    );
  }

  async createOIDCClient(
    data: import("../types").CreateOIDCClientRequest,
  ): Promise<FetchResponse<import("../types").OIDCClient>> {
    return apiClient.post<import("../types").OIDCClient>(
      ENDPOINTS.admin.clients.store,
      data,
    );
  }

  async updateOIDCClient(
    id: string | number,
    data: import("../types").UpdateOIDCClientRequest,
  ): Promise<FetchResponse<import("../types").OIDCClient>> {
    return apiClient.patch<import("../types").OIDCClient>(
      ENDPOINTS.admin.clients.update(id as string),
      data,
    );
  }

  async deleteOIDCClient(
    id: string | number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.delete<import("../types").MessageResponse>(
      ENDPOINTS.admin.clients.destroy(id as string),
    );
  }

  async rotateClientSecret(
    id: string | number,
  ): Promise<FetchResponse<{ client_secret: string }>> {
    return apiClient.post<{ client_secret: string }>(
      ENDPOINTS.admin.clients.rotateSecret(id as string),
    );
  }

  async getClientBranding(
    id: string | number,
  ): Promise<FetchResponse<unknown>> {
    return apiClient.get(ENDPOINTS.admin.clients.branding(id as string));
  }

  async updateClientBranding(
    id: string | number,
    data: unknown,
  ): Promise<FetchResponse<unknown>> {
    return apiClient.patch(
      ENDPOINTS.admin.clients.branding(id as string),
      data,
    );
  }

  async listUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
  }): Promise<FetchResponse<PaginatedResponse<import("../types").AdminUser>>> {
    return apiClient.get(ENDPOINTS.admin.users.index, { params });
  }

  async createUser(
    data: import("../types").CreateUserRequest,
  ): Promise<FetchResponse<import("../types").AdminUser>> {
    return apiClient.post<import("../types").AdminUser>(
      ENDPOINTS.admin.users.store,
      data,
    );
  }

  async getUserSessions(
    id: number | string,
  ): Promise<FetchResponse<unknown[]>> {
    return apiClient.get<unknown[]>(
      ENDPOINTS.admin.users.sessions(id as number),
    );
  }

  async getSAMLConfig(): Promise<FetchResponse<SAMLConfig>> {
    return apiClient.get<SAMLConfig>(ENDPOINTS.admin.saml.config);
  }

  async updateSAMLConfig(
    data: Partial<SAMLConfig>,
  ): Promise<FetchResponse<SAMLConfig>> {
    return apiClient.put<SAMLConfig>(ENDPOINTS.admin.saml.config, data);
  }

  async getSAMLMetadata(): Promise<FetchResponse<string>> {
    return apiClient.get<string>(ENDPOINTS.admin.saml.metadata);
  }

  async fetchRemoteMetadata(
    url: string,
  ): Promise<FetchResponse<{ xml: string; entityId: string; name: string }>> {
    return apiClient.post(ENDPOINTS.admin.saml.fetchRemoteMetadata, { url });
  }

  async getAuditLogs(params?: {
    page?: number;
    limit?: number;
    user_id?: number;
    action?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<FetchResponse<unknown>> {
    return apiClient.get(ENDPOINTS.admin.auditLogs.index, { params });
  }

  async getImpersonationLogs(params?: {
    page?: number;
    limit?: number;
  }): Promise<FetchResponse<unknown>> {
    return apiClient.get(ENDPOINTS.admin.auditLogs.index, {
      params: { ...params, action: "USER_IMPERSONATION_START" },
    });
  }

  async listWebhooks(): Promise<FetchResponse<unknown[]>> {
    return apiClient.get(ENDPOINTS.admin.webhooks.index);
  }

  async getWebhook(id: string | number): Promise<FetchResponse<unknown>> {
    return apiClient.get(ENDPOINTS.admin.webhooks.byId(id as number));
  }

  async createWebhook(data: {
    url: string;
    events: string[];
    secret?: string;
  }): Promise<FetchResponse<unknown>> {
    return apiClient.post(ENDPOINTS.admin.webhooks.store, data);
  }

  async updateWebhook(
    id: string | number,
    data: unknown,
  ): Promise<FetchResponse<unknown>> {
    return apiClient.patch(ENDPOINTS.admin.webhooks.update(id as number), data);
  }

  async deleteWebhook(
    id: string | number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.delete<import("../types").MessageResponse>(
      ENDPOINTS.admin.webhooks.destroy(id as number),
    );
  }

  async testWebhook(
    id: string | number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.post<import("../types").MessageResponse>(
      ENDPOINTS.admin.webhooks.test(id as number),
    );
  }

  async listRoles(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<FetchResponse<PaginatedResponse<import("../types").Role>>> {
    return apiClient.get<PaginatedResponse<import("../types").Role>>(
      ENDPOINTS.rbac.roles.list,
      { params },
    );
  }

  async createRole(data: {
    name: string;
    guard_name?: string;
    description?: string;
  }): Promise<FetchResponse<import("../types").Role>> {
    return apiClient.post<import("../types").Role>(
      ENDPOINTS.rbac.roles.store,
      data,
    );
  }

  async listPermissions(): Promise<
    FetchResponse<import("../types").Permission[]>
  > {
    return apiClient.get<import("../types").Permission[]>(
      ENDPOINTS.rbac.permissions.list,
    );
  }

  async getAccessPolicies(
    orgId: number,
  ): Promise<FetchResponse<AccessPolicy[]>> {
    if (isNaN(orgId) || orgId <= 0) {
      throw new Error(
        "Valid organization context required for access policies.",
      );
    }
    return apiClient.get<AccessPolicy[]>(ENDPOINTS.rbac.accessPolicies, {
      headers: { "x-organization-id": String(orgId) },
    });
  }

  async saveAccessPolicies(
    orgId: number,
    policies: AccessPolicy[],
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    if (isNaN(orgId) || orgId <= 0) {
      throw new Error(
        "Valid organization context required for access policies.",
      );
    }
    return apiClient.post<import("../types").MessageResponse>(
      ENDPOINTS.rbac.accessPolicies,
      { policies },
      { headers: { "x-organization-id": String(orgId) } },
    );
  }

  async getDeveloperApiKeys(
    orgId: number,
  ): Promise<FetchResponse<import("../types").DeveloperApiKey[]>> {
    return apiClient.get(ENDPOINTS.developerApiKeys.index, {
      params: { org_id: orgId },
    });
  }

  async createDeveloperApiKey(
    orgId: number,
    data: { name: string; expiresAt?: string },
  ): Promise<
    FetchResponse<{
      message: string;
      key: string;
      data: import("../types").DeveloperApiKey;
    }>
  > {
    return apiClient.post(ENDPOINTS.developerApiKeys.store, data, {
      params: { org_id: orgId },
    });
  }

  async revokeDeveloperApiKey(
    orgId: number,
    keyId: number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.delete(ENDPOINTS.developerApiKeys.destroy(keyId), {
      params: { org_id: orgId },
    });
  }

  async listConnectors(): Promise<
    FetchResponse<import("../types").Connector[]>
  > {
    return apiClient.get<import("../types").Connector[]>(
      ENDPOINTS.admin.provisioning.connectors,
    );
  }

  async createConnector(data: {
    name: string;
    type: import("../types").Connector["type"];
    config: Record<string, unknown>;
  }): Promise<FetchResponse<import("../types").Connector>> {
    return apiClient.post<import("../types").Connector>(
      ENDPOINTS.admin.provisioning.store,
      data,
    );
  }

  async getConnector(
    id: number,
  ): Promise<FetchResponse<import("../types").Connector>> {
    return apiClient.get<import("../types").Connector>(
      ENDPOINTS.admin.provisioning.byId(id),
    );
  }

  async updateConnector(
    id: number,
    data: Partial<import("../types").Connector>,
  ): Promise<FetchResponse<import("../types").Connector>> {
    return apiClient.patch<import("../types").Connector>(
      ENDPOINTS.admin.provisioning.update(id),
      data,
    );
  }

  async deleteConnector(
    id: number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.delete<import("../types").MessageResponse>(
      ENDPOINTS.admin.provisioning.destroy(id),
    );
  }

  async syncConnector(
    id: number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.post<import("../types").MessageResponse>(
      ENDPOINTS.admin.provisioning.syncConnector(id),
    );
  }

  async getConnectorLogs(
    id: number,
    params?: { page?: number; limit?: number },
  ): Promise<
    FetchResponse<PaginatedResponse<import("../types").ConnectorLog>>
  > {
    return apiClient.get(ENDPOINTS.admin.provisioning.connectorLogs(id), {
      params,
    });
  }

  async listSCIMTokens(): Promise<
    FetchResponse<import("../types").SCIMToken[]>
  > {
    return apiClient.get<import("../types").SCIMToken[]>(
      ENDPOINTS.admin.scim.tokens.index,
    );
  }

  async createSCIMToken(data: {
    label: string;
    expiresAt?: string;
  }): Promise<FetchResponse<import("../types").SCIMToken>> {
    return apiClient.post(ENDPOINTS.admin.scim.tokens.store, data);
  }

  async revokeSCIMToken(
    id: string | number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.delete(ENDPOINTS.admin.scim.tokens.destroy(id));
  }

  async listDataExports(userId: number): Promise<FetchResponse<unknown[]>> {
    return apiClient.get(ENDPOINTS.admin.users.dataExports(userId));
  }

  async requestDataExport(
    userId: number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.post<import("../types").MessageResponse>(
      ENDPOINTS.admin.users.requestDataExport(userId),
    );
  }

  async getSecurityHealth(): Promise<
    FetchResponse<import("../types").SecurityHealthResponse>
  > {
    return apiClient.get<import("../types").SecurityHealthResponse>(
      ENDPOINTS.admin.security.health,
    );
  }

  async getSSFConfig(): Promise<FetchResponse<SSFConfig>> {
    return apiClient.get<SSFConfig>(ENDPOINTS.admin.ssf.config);
  }

  async updateSSFConfig(
    config: SSFConfig,
  ): Promise<FetchResponse<{ message: string; config: SSFConfig }>> {
    return apiClient.put<{ message: string; config: SSFConfig }>(
      ENDPOINTS.admin.ssf.updateConfig,
      config,
    );
  }

  async testSSFStream(): Promise<
    FetchResponse<{ success: boolean; message: string; timestamp: string }>
  > {
    return apiClient.post<{
      success: boolean;
      message: string;
      timestamp: string;
    }>(ENDPOINTS.admin.ssf.test, {});
  }

  async broadcastSSFEvent(
    data: BroadcastSSFEventRequest,
  ): Promise<FetchResponse<BroadcastSSFEventResponse>> {
    return apiClient.post<BroadcastSSFEventResponse>(
      ENDPOINTS.admin.ssf.broadcast,
      data,
    );
  }

  async getSSFHistory(): Promise<FetchResponse<unknown[]>> {
    return apiClient.get<unknown[]>(ENDPOINTS.admin.ssf.history);
  }

  async getJWKSKeys(): Promise<FetchResponse<JWKSKey[]>> {
    return apiClient.get<JWKSKey[]>(ENDPOINTS.admin.jwks.index);
  }

  async rotateJWKSKeys(): Promise<FetchResponse<JWKSKey>> {
    return apiClient.post<JWKSKey>(ENDPOINTS.admin.jwks.rotate);
  }

  async deleteJWKSKey(
    kid: string,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.delete<import("../types").MessageResponse>(
      ENDPOINTS.admin.jwks.destroy(kid),
    );
  }

  async createJWKSKey(
    data: CreateJWKSKeyRequest,
  ): Promise<FetchResponse<JWKSKey>> {
    return apiClient.post<JWKSKey>(ENDPOINTS.admin.jwks.store, data);
  }

  async getJWKSKeyDetail(kid: string): Promise<FetchResponse<JWKSKeyDetail>> {
    return apiClient.get<JWKSKeyDetail>(ENDPOINTS.admin.jwks.show(kid));
  }

  async getSystemHealth(): Promise<
    FetchResponse<import("../types").DetailedHealthReport>
  > {
    return apiClient.get<import("../types").DetailedHealthReport>(
      ENDPOINTS.health.detailed,
    );
  }

  async getSystemMetrics(): Promise<
    FetchResponse<import("../types").BasicMetrics>
  > {
    return apiClient.get<import("../types").BasicMetrics>(
      ENDPOINTS.metrics.basic,
    );
  }

  // ─── Alert Rules Engine ───
  async listAlertRules(): Promise<FetchResponse<unknown[]>> {
    return apiClient.get<unknown[]>(ENDPOINTS.admin.alertRules.index);
  }

  async createAlertRule(data: {
    name: string;
    description?: string;
    severity: "info" | "low" | "medium" | "high" | "critical";
    condition: Record<string, unknown>;
    action: string;
  }): Promise<FetchResponse<unknown>> {
    return apiClient.post(ENDPOINTS.admin.alertRules.store, data);
  }

  async updateAlertRule(
    id: string | number,
    data: Record<string, unknown>,
  ): Promise<FetchResponse<unknown>> {
    return apiClient.patch(ENDPOINTS.admin.alertRules.update(id), data);
  }

  async deleteAlertRule(
    id: string | number,
  ): Promise<FetchResponse<import("../types").MessageResponse>> {
    return apiClient.delete<import("../types").MessageResponse>(
      ENDPOINTS.admin.alertRules.destroy(id),
    );
  }

  // ─── Threat Intelligence ───
  async getThreatMetrics(): Promise<FetchResponse<unknown>> {
    return apiClient.get(ENDPOINTS.admin.threatIntel.metrics);
  }

  async getThreatScore(): Promise<
    FetchResponse<{ score: number; level: string }>
  > {
    return apiClient.get<{ score: number; level: string }>(
      ENDPOINTS.admin.threatIntel.score,
    );
  }

  async getThreatHeatmap(): Promise<FetchResponse<unknown[]>> {
    return apiClient.get<unknown[]>(ENDPOINTS.admin.threatIntel.heatmap);
  }

  async getThreatIndicators(): Promise<FetchResponse<unknown[]>> {
    return apiClient.get<unknown[]>(ENDPOINTS.admin.threatIntel.indicators);
  }

  async lookupIpThreat(ip: string): Promise<FetchResponse<unknown>> {
    return apiClient.get(ENDPOINTS.admin.threatIntel.lookupIp(ip));
  }

  async lookupDomainThreat(domain: string): Promise<FetchResponse<unknown>> {
    return apiClient.get(ENDPOINTS.admin.threatIntel.lookupDomain(domain));
  }

  // ─── Policy Simulation & AST Compilation ───
  async simulatePolicy(payload: {
    subject: Record<string, unknown>;
    resource: string;
    action: string;
    context?: Record<string, unknown>;
  }): Promise<
    FetchResponse<{
      decision: "allow" | "deny";
      matchedPolicies: string[];
      reason?: string;
    }>
  > {
    return apiClient.post<{
      decision: "allow" | "deny";
      matchedPolicies: string[];
      reason?: string;
    }>("/api/v1/admin/rbac/policies/simulate", payload);
  }

  async compilePolicyGraph(
    graph: unknown,
  ): Promise<
    FetchResponse<{ policySet: unknown; validationErrors?: string[] }>
  > {
    return apiClient.post<{ policySet: unknown; validationErrors?: string[] }>(
      "/api/v1/admin/rbac/policies/compile",
      { graph },
    );
  }

  async decompilePolicy(
    policySet: unknown,
  ): Promise<FetchResponse<{ graph: unknown }>> {
    return apiClient.post<{ graph: unknown }>(
      "/api/v1/admin/rbac/policies/decompile",
      { policySet },
    );
  }
}

export const adminService = new AdminService();
