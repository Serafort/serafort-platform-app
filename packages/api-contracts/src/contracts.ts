/**
 * Typed endpoint contract registry.
 *
 * `API_CONTRACTS` is the single typed index of every platform endpoint. Each
 * entry is built with `defineEndpoint` and binds together:
 *   - a stable id (`'auth.login'`, `'admin.users.byId'`, ...),
 *   - the HTTP method,
 *   - the path, delegated to the matching `API_ENDPOINTS` entry through the
 *     `resolve` builder (URLs stay in exactly one place),
 *   - the request / response payload shapes.
 *
 * Service layers and the platform API client consume these contracts, so both
 * the URL and the payload types flow from one definition.
 */

import {
  ApiResponse,
  PaginatedResponse,
  UserDto,
  LoginResponseDto,
  RefreshResponseDto,
  OIDCClient,
  CreateOIDCClientRequest,
  UpdateOIDCClientRequest,
  SAMLConfig,
  JWKSKey,
  JWKSKeyDetail,
  CreateJWKSKeyRequest,
  AuthScope,
  SCIMConfig,
  Role,
  Permission,
  AccessPolicy,
  Webhook,
  EmailTemplate,
  SSFConfig,
  BroadcastSSFEventRequest,
  BroadcastSSFEventResponse,
  DomainVerification,
  DetailedHealthReport,
  BasicMetrics,
  SecurityHealthResponse,
  MFAStats,
  UserStats,
  MessageResponse,
  UserSessionDto,
} from "@serafort/shared-types";
import { defineEndpoint, contractType } from "./types/endpoint-contract";
import { ENDPOINTS } from "./endpoints";
import type {
  IspmAppListResponse,
  IspmAppStatusRequest,
  IspmAppStatusResponse,
} from "./ispm";
import type {
  SandboxAgentRenewRequest,
  SandboxAgentRenewResponse,
  SandboxLaunchResponse,
} from "./sandbox";

// ---------------------------------------------------------------------------
// Admin entity shapes (defined here so `@serafort/api-contracts` stays a leaf).
// These mirror the payloads the admin endpoints return. If a shape already
// lives in `@serafort/shared-types`, prefer referencing it instead of redeclaring.
// ---------------------------------------------------------------------------

export interface AdminUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: number;
  phone: string | null;
  sexe: string | null;
  avatarUrl: string | null;
  isActif: boolean;
  emailVerified: boolean | string | null;
  isTermsSign: boolean;
  mfaEnabled: boolean;
  status: "ACTIVE" | "INACTIVE" | "BANNED" | string;
  isAdmin: boolean;
  apiAccessEnabled: boolean;
  maintenanceModeBypass: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstname: string;
  lastname: string;
  role_id?: number;
}

export interface UpdateUserRequest {
  email?: string;
  firstname?: string;
  lastname?: string;
  role_id?: number;
  is_active?: boolean;
  apiAccessEnabled?: boolean;
  maintenanceModeBypass?: boolean;
}

export type BulkActionType =
  | "activate"
  | "deactivate"
  | "delete"
  | "assign_role"
  | "ban";

export interface BulkActionRequest {
  ids: number[];
  action: BulkActionType;
  payload?: { role_id?: number; reason?: string };
}

export interface BulkActionResult {
  succeeded: number[];
  failed: Array<{ id: number; reason: string }>;
}

export interface Organization {
  id: number;
  name: string;
  slug: string;
  status?: string;
  domain: string | null;
  support_email?: string | null;
  logo_url: string | null;
  members_count: number;
  created_at: string;
  updated_at: string;
  brandingConfig?: Record<string, unknown>;
  securityPolicies?: Record<string, unknown>;
  members?: OrganizationMember[];
}

export interface OrganizationMember {
  id: number;
  user_id: number;
  organization_id: number;
  role: string;
  user: {
    id: number;
    email: string;
    full_name: string;
    avatar_url: string | null;
  };
  joined_at: string;
}

export interface CreateOrganizationRequest {
  name: string;
  slug: string;
  domain?: string;
}

export interface OrganizationInvitation {
  id: number;
  email: string;
  role: string;
  status: "pending" | "accepted" | "expired";
  expires_at: string;
  created_at: string;
}

export interface InviteToOrganizationRequest {
  email: string;
  role: string;
  message?: string;
}

export interface Connector {
  id: number;
  name: string;
  type: "scim" | "ldap" | "azure_ad" | "okta" | "google" | string;
  status: "active" | "inactive" | "error" | string;
  last_sync_at: string | null;
  sync_count: number;
  error_message: string | null;
  config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ConnectorLog {
  id: number;
  connector_id: number;
  action: string;
  status: "success" | "error" | "warning" | string;
  details: string;
  records_processed: number;
  created_at: string;
}

export interface SCIMToken {
  id: number;
  name: string;
  description: string | null;
  last_used_at: string | null;
  created_at: string;
  token?: string;
}

export interface MemberOverride {
  id: number;
  memberId: number;
  permissionId: number;
  grant: boolean;
}

export interface OrganizationMembership {
  id: number;
  user_id: number;
  organization_id: number;
  role_id: number;
}

export interface CreateScopeRequest {
  name: string;
  displayName?: string;
  description?: string;
}

export interface UpdateScopeRequest {
  name?: string;
  displayName?: string;
  description?: string;
}

export interface RolePermissionSyncRequest {
  permissionIds: number[];
}

export interface RoleStats {
  totalRoles: number;
  totalPermissions: number;
  totalMemberships: number;
}

export interface DashboardSummary {
  totalUsers: number;
  activeUsers: number;
  newSignups: number;
  failedLogins: number;
  activeSessions: number;
  mfaAdoption: string;
  totalBanned: number;
  newBans: number;
  pendingAppeals: number;
  systemHealth: string;
}

export interface DataExportRecord {
  id: number;
  type: string;
  status: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  user_id: number;
  action: string;
  resource: string;
  ip: string;
  user_agent: string;
  created_at: string;
}

export interface ImpersonationToken {
  token: string;
  user: unknown;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const API_CONTRACTS = {
  sandbox: {
    launch: defineEndpoint({
      id: "sandbox.launch",
      method: "POST",
      resolve: () => ENDPOINTS.sandbox.launch,
      response: contractType<SandboxLaunchResponse>(),
    }),
    agent: defineEndpoint({
      id: "sandbox.agent",
      method: "POST",
      resolve: () => ENDPOINTS.sandbox.agent,
      request: contractType<SandboxAgentRenewRequest>(),
      response: contractType<SandboxAgentRenewResponse>(),
    }),
  },
  ispm: {
    apps: defineEndpoint({
      id: "ispm.apps",
      method: "GET",
      resolve: () => ENDPOINTS.ispm.apps,
      response: contractType<IspmAppListResponse>(),
    }),
    updateApp: defineEndpoint({
      id: "ispm.updateApp",
      method: "PATCH",
      resolve: (id: string) => ENDPOINTS.ispm.app(id),
      request: contractType<IspmAppStatusRequest>(),
      response: contractType<IspmAppStatusResponse>(),
    }),
  },
  health: {
    basic: defineEndpoint({
      id: "health.basic",
      method: "GET",
      resolve: () => ENDPOINTS.health.basic,
      response: contractType<{ status: string }>(),
    }),
    detailed: defineEndpoint({
      id: "health.detailed",
      method: "GET",
      resolve: () => ENDPOINTS.health.detailed,
      response: contractType<DetailedHealthReport>(),
    }),
  },
  metrics: {
    basic: defineEndpoint({
      id: "metrics.basic",
      method: "GET",
      resolve: () => ENDPOINTS.metrics.basic,
      response: contractType<BasicMetrics>(),
    }),
  },

  auth: {
    register: defineEndpoint({
      id: "auth.register",
      method: "POST",
      resolve: () => ENDPOINTS.auth.register,
      request: contractType<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        phone?: string | null;
      }>(),
      response: contractType<ApiResponse<UserDto>>(),
    }),
    login: defineEndpoint({
      id: "auth.login",
      method: "POST",
      resolve: () => ENDPOINTS.auth.login,
      request: contractType<{
        email: string;
        password: string;
        rememberMe?: boolean;
      }>(),
      response: contractType<LoginResponseDto>(),
    }),
    logout: defineEndpoint({
      id: "auth.logout",
      method: "POST",
      resolve: () => ENDPOINTS.auth.logout,
      response: contractType<MessageResponse>(),
    }),
    refresh: defineEndpoint({
      id: "auth.refresh",
      method: "POST",
      resolve: () => ENDPOINTS.auth.refresh,
      response: contractType<RefreshResponseDto>(),
    }),
    me: defineEndpoint({
      id: "auth.me",
      method: "GET",
      resolve: () => ENDPOINTS.auth.me,
      response: contractType<ApiResponse<UserDto>>(),
    }),
    forgotPassword: defineEndpoint({
      id: "auth.forgotPassword",
      method: "POST",
      resolve: () => ENDPOINTS.auth.forgotPassword,
      request: contractType<{ email: string }>(),
      response:
        contractType<ApiResponse<{ message: string; success: boolean }>>(),
    }),
    resetPassword: defineEndpoint({
      id: "auth.resetPassword",
      method: "POST",
      resolve: () => ENDPOINTS.auth.resetPassword,
      request: contractType<{
        token: string;
        email?: string;
        password: string;
        confirmPassword: string;
      }>(),
      response:
        contractType<ApiResponse<{ message: string; success: boolean }>>(),
    }),
    verifyEmail: defineEndpoint({
      id: "auth.verifyEmail",
      method: "POST",
      resolve: (search?: string) => ENDPOINTS.auth.verifyEmail(search),
      // Token-only links post `{ token }` in the body (the address is derived
      // server-side). Links mailed before that change carry their signed query
      // string instead (`search`) and no body.
      request: contractType<{ token?: string }>(),
      response: contractType<
        ApiResponse<{
          message: string;
          success: boolean;
          alreadyVerified?: boolean;
        }>
      >(),
    }),
    resendVerification: defineEndpoint({
      id: "auth.resendVerification",
      method: "POST",
      resolve: () => ENDPOINTS.auth.resendVerification,
      // Send `email`, or `token` (the old token of a link the verify call answered with code
      // VERIFICATION_LINK_OUTDATED, so the address is never handled client-side).
      request: contractType<{ email?: string; token?: string }>(),
      response:
        contractType<ApiResponse<{ message: string; success: boolean }>>(),
    }),
    mfa: {
      setup: defineEndpoint({
        id: "auth.mfa.setup",
        method: "POST",
        resolve: () => ENDPOINTS.auth.mfa.setup,
        // The seed never leaves the server on this route — it is held in Redis
        // against the pending enrollment and only the QR payload and the
        // manual-entry string come back.
        response:
          contractType<
            ApiResponse<{ qrDataUrl: string; manualEntry: string }>
          >(),
      }),
      verify: defineEndpoint({
        id: "auth.mfa.verify",
        method: "POST",
        resolve: () => ENDPOINTS.auth.mfa.verify,
        request: contractType<{ code: string }>(),
        response: contractType<ApiResponse<{ verified: boolean }>>(),
      }),
      verifyLogin: defineEndpoint({
        id: "auth.mfa.verifyLogin",
        method: "POST",
        resolve: () => ENDPOINTS.auth.mfa.verifyLogin,
        request: contractType<{ code: string }>(),
        response: contractType<ApiResponse<{ valid: boolean }>>(),
      }),
      /**
       * Step-up on an already-signed-in session. The account comes from the
       * session, so unlike `verifyLogin` / `recoveryVerify` there is no MFA
       * challenge token to present.
       */
      stepUp: {
        totp: defineEndpoint({
          id: "auth.mfa.stepUp.totp",
          method: "POST",
          resolve: () => ENDPOINTS.auth.mfa.stepUp.totp,
          request: contractType<{ code: string }>(),
          response: contractType<{ verified: boolean }>(),
        }),
        recovery: defineEndpoint({
          id: "auth.mfa.stepUp.recovery",
          method: "POST",
          resolve: () => ENDPOINTS.auth.mfa.stepUp.recovery,
          request: contractType<{ code: string }>(),
          response: contractType<ApiResponse<{ verified: boolean }>>(),
        }),
        passkeyOptions: defineEndpoint({
          id: "auth.mfa.stepUp.passkeyOptions",
          method: "POST",
          resolve: () => ENDPOINTS.auth.mfa.stepUp.passkeyOptions,
          response: contractType<Record<string, unknown>>(),
        }),
        passkeyVerify: defineEndpoint({
          id: "auth.mfa.stepUp.passkeyVerify",
          method: "POST",
          resolve: () => ENDPOINTS.auth.mfa.stepUp.passkeyVerify,
          request: contractType<Record<string, unknown>>(),
          response: contractType<{ verified: boolean; user?: Record<string, unknown> }>(),
        }),
      },
    },
    appealBan: defineEndpoint({
      id: "auth.appealBan",
      method: "POST",
      resolve: () => ENDPOINTS.auth.appealBan,
      request: contractType<{ email: string; reason: string }>(),
      response: contractType<MessageResponse>(),
    }),
    device: defineEndpoint({
      id: "auth.device",
      method: "GET",
      resolve: () => ENDPOINTS.auth.device,
      response: contractType<unknown>(),
    }),
    verifyResetToken: defineEndpoint({
      id: "auth.verifyResetToken",
      method: "POST",
      resolve: () => ENDPOINTS.auth.verifyResetToken,
      // `email` is only sent for links mailed before the token-only format;
      // the token alone identifies the account, and the reply echoes `email`
      // back only when the caller supplied it.
      request: contractType<{ email?: string; token: string }>(),
      response:
        contractType<ApiResponse<{ valid: boolean; email?: string }>>(),
    }),
    oidcInteraction: {
      get: defineEndpoint({
        id: "auth.oidcInteraction.get",
        method: "GET",
        resolve: (uid: string) => ENDPOINTS.auth.oidcInteraction.get(uid),
        response: contractType<ApiResponse<unknown>>(),
      }),
      login: defineEndpoint({
        id: "auth.oidcInteraction.login",
        method: "POST",
        resolve: (uid: string) => ENDPOINTS.auth.oidcInteraction.login(uid),
        request: contractType<{ email: string; password?: string }>(),
        response: contractType<ApiResponse<unknown>>(),
      }),
      mfa: defineEndpoint({
        id: "auth.oidcInteraction.mfa",
        method: "POST",
        resolve: (uid: string) => ENDPOINTS.auth.oidcInteraction.mfa(uid),
        request: contractType<{ code: string }>(),
        response: contractType<ApiResponse<unknown>>(),
      }),
      consent: defineEndpoint({
        id: "auth.oidcInteraction.consent",
        method: "GET",
        resolve: (uid: string) => ENDPOINTS.auth.oidcInteraction.consent(uid),
        response: contractType<ApiResponse<unknown>>(),
      }),
      confirm: defineEndpoint({
        id: "auth.oidcInteraction.confirm",
        method: "POST",
        resolve: (uid: string) => ENDPOINTS.auth.oidcInteraction.confirm(uid),
        request: contractType<unknown>(),
        response: contractType<ApiResponse<unknown>>(),
      }),
      abort: defineEndpoint({
        id: "auth.oidcInteraction.abort",
        method: "GET",
        resolve: (uid: string) => ENDPOINTS.auth.oidcInteraction.abort(uid),
        response: contractType<ApiResponse<unknown>>(),
      }),
    },
    social: {
      redirect: defineEndpoint({
        id: "auth.social.redirect",
        method: "GET",
        resolve: (provider: string) =>
          ENDPOINTS.auth.social.redirect(provider),
        response: contractType<unknown>(),
      }),
      callback: defineEndpoint({
        id: "auth.social.callback",
        method: "GET",
        resolve: (provider: string) =>
          ENDPOINTS.auth.social.callback(provider),
        response: contractType<unknown>(),
      }),
      exchange: defineEndpoint({
        id: "auth.social.exchange",
        method: "POST",
        resolve: () => ENDPOINTS.auth.social.exchange,
        request: contractType<{ code: string }>(),
        response: contractType<
          ApiResponse<{
            message: string;
            token: string;
            refresh_token: string;
            user: unknown;
          }>
        >(),
      }),
    },
    oidc: {
      auth: defineEndpoint({
        id: "auth.oidc.auth",
        method: "GET",
        resolve: () => ENDPOINTS.auth.oidc.auth,
        response: contractType<unknown>(),
      }),
      token: defineEndpoint({
        id: "auth.oidc.token",
        method: "POST",
        resolve: () => ENDPOINTS.auth.oidc.token,
        request: contractType<Record<string, unknown>>(),
        response: contractType<ApiResponse<unknown>>(),
      }),
      jwks: defineEndpoint({
        id: "auth.oidc.jwks",
        method: "GET",
        resolve: () => ENDPOINTS.auth.oidc.jwks,
        response: contractType<{ keys: unknown[] }>(),
      }),
      userinfo: defineEndpoint({
        id: "auth.oidc.userinfo",
        method: "GET",
        resolve: () => ENDPOINTS.auth.oidc.userinfo,
        response: contractType<ApiResponse<Record<string, unknown>>>(),
      }),
      introspect: defineEndpoint({
        id: "auth.oidc.introspect",
        method: "POST",
        resolve: () => ENDPOINTS.auth.oidc.introspect,
        request: contractType<{ token: string }>(),
        response: contractType<ApiResponse<Record<string, unknown>>>(),
      }),
      revoke: defineEndpoint({
        id: "auth.oidc.revoke",
        method: "POST",
        resolve: () => ENDPOINTS.auth.oidc.revoke,
        request: contractType<{ token: string }>(),
        response: contractType<MessageResponse>(),
      }),
      endSession: defineEndpoint({
        id: "auth.oidc.endSession",
        method: "GET",
        resolve: () => ENDPOINTS.auth.oidc.endSession,
        response: contractType<MessageResponse>(),
      }),
      par: defineEndpoint({
        id: "auth.oidc.par",
        method: "POST",
        resolve: () => ENDPOINTS.auth.oidc.par,
        request: contractType<Record<string, unknown>>(),
        response: contractType<
          ApiResponse<{ request_uri: string; expires_in: number }>
        >(),
      }),
      register: defineEndpoint({
        id: "auth.oidc.register",
        method: "POST",
        resolve: () => ENDPOINTS.auth.oidc.register,
        request: contractType<Record<string, unknown>>(),
        response: contractType<ApiResponse<unknown>>(),
      }),
      backchannelLogout: defineEndpoint({
        id: "auth.oidc.backchannelLogout",
        method: "POST",
        resolve: () => ENDPOINTS.auth.oidc.backchannelLogout,
        request: contractType<{ logout_token: string }>(),
        response: contractType<MessageResponse>(),
      }),
    },
    saml: {
      sso: defineEndpoint({
        id: "auth.saml.sso",
        method: "POST",
        resolve: () => ENDPOINTS.auth.saml.sso,
        request: contractType<Record<string, unknown>>(),
        response: contractType<ApiResponse<unknown>>(),
      }),
    },
    passkey: {
      registerStart: defineEndpoint({
        id: "auth.passkey.registerStart",
        method: "POST",
        resolve: () => ENDPOINTS.auth.passkey.registerStart,
        response: contractType<ApiResponse<{ options: unknown }>>(),
      }),
      registerFinish: defineEndpoint({
        id: "auth.passkey.registerFinish",
        method: "POST",
        resolve: () => ENDPOINTS.auth.passkey.registerFinish,
        request: contractType<Record<string, unknown>>(),
        response: contractType<ApiResponse<{ success: boolean }>>(),
      }),
      loginStart: defineEndpoint({
        id: "auth.passkey.loginStart",
        method: "POST",
        resolve: () => ENDPOINTS.auth.passkey.loginStart,
        response: contractType<ApiResponse<{ options: unknown }>>(),
      }),
      loginFinish: defineEndpoint({
        id: "auth.passkey.loginFinish",
        method: "POST",
        resolve: () => ENDPOINTS.auth.passkey.loginFinish,
        request: contractType<Record<string, unknown>>(),
        response: contractType<LoginResponseDto>(),
      }),
    },
  },

  user: {
    me: defineEndpoint({
      id: "user.me",
      method: "GET",
      resolve: () => ENDPOINTS.user.me,
      response: contractType<ApiResponse<UserDto>>(),
    }),
    emailPreferences: defineEndpoint({
      id: "user.emailPreferences",
      method: "GET",
      resolve: () => ENDPOINTS.user.emailPreferences,
      response: contractType<ApiResponse<unknown>>(),
    }),
  },

  guest: {
    analyzeAnonymous: defineEndpoint({
      id: "guest.analyzeAnonymous",
      method: "POST",
      resolve: () => ENDPOINTS.guest.analyzeAnonymous,
      request: contractType<Record<string, unknown>>(),
      response: contractType<ApiResponse<unknown>>(),
    }),
    tenantConfig: defineEndpoint({
      id: "guest.tenantConfig",
      method: "GET",
      resolve: () => ENDPOINTS.guest.tenantConfig,
      response: contractType<ApiResponse<unknown>>(),
    }),
  },

  admin: {
    users: {
      index: defineEndpoint({
        id: "admin.users.index",
        method: "GET",
        resolve: () => ENDPOINTS.admin.users.index,
        response: contractType<PaginatedResponse<AdminUser>>(),
      }),
      store: defineEndpoint({
        id: "admin.users.store",
        method: "POST",
        resolve: () => ENDPOINTS.admin.users.store,
        request: contractType<CreateUserRequest>(),
        response: contractType<AdminUser>(),
      }),
      sessions: defineEndpoint({
        id: "admin.users.sessions",
        method: "GET",
        resolve: (id: number) => ENDPOINTS.admin.users.sessions(id),
        response: contractType<unknown[]>(),
      }),
      dataExports: defineEndpoint({
        id: "admin.users.dataExports",
        method: "GET",
        resolve: (id: number) => ENDPOINTS.admin.users.dataExports(id),
        response: contractType<DataExportRecord[]>(),
      }),
      requestDataExport: defineEndpoint({
        id: "admin.users.requestDataExport",
        method: "POST",
        resolve: (id: number) => ENDPOINTS.admin.users.requestDataExport(id),
        response: contractType<MessageResponse>(),
      }),
    },
    scim: {
      tokens: {
        index: defineEndpoint({
          id: "admin.scim.tokens.index",
          method: "GET",
          resolve: () => ENDPOINTS.admin.scim.tokens.index,
          response: contractType<SCIMToken[]>(),
        }),
        store: defineEndpoint({
          id: "admin.scim.tokens.store",
          method: "POST",
          resolve: () => ENDPOINTS.admin.scim.tokens.store,
          request: contractType<{ label: string; expiresAt?: string }>(),
          response: contractType<SCIMToken>(),
        }),
        destroy: defineEndpoint({
          id: "admin.scim.tokens.destroy",
          method: "DELETE",
          resolve: (id: string | number) =>
            ENDPOINTS.admin.scim.tokens.destroy(id),
          response: contractType<MessageResponse>(),
        }),
      },
    },
    clients: {
      index: defineEndpoint({
        id: "admin.clients.index",
        method: "GET",
        resolve: () => ENDPOINTS.admin.clients.index,
        response: contractType<OIDCClient[]>(),
      }),
      store: defineEndpoint({
        id: "admin.clients.store",
        method: "POST",
        resolve: () => ENDPOINTS.admin.clients.store,
        request: contractType<CreateOIDCClientRequest>(),
        response: contractType<OIDCClient>(),
      }),
      byId: defineEndpoint({
        id: "admin.clients.byId",
        method: "GET",
        resolve: (id: string) => ENDPOINTS.admin.clients.byId(id),
        response: contractType<OIDCClient>(),
      }),
      update: defineEndpoint({
        id: "admin.clients.update",
        method: "PATCH",
        resolve: (id: string) => ENDPOINTS.admin.clients.update(id),
        request: contractType<UpdateOIDCClientRequest>(),
        response: contractType<OIDCClient>(),
      }),
      destroy: defineEndpoint({
        id: "admin.clients.destroy",
        method: "DELETE",
        resolve: (id: string) => ENDPOINTS.admin.clients.destroy(id),
        response: contractType<MessageResponse>(),
      }),
      rotateSecret: defineEndpoint({
        id: "admin.clients.rotateSecret",
        method: "POST",
        resolve: (id: string) => ENDPOINTS.admin.clients.rotateSecret(id),
        response: contractType<{ client_secret: string }>(),
      }),
      branding: defineEndpoint({
        id: "admin.clients.branding",
        method: "GET",
        resolve: (id: string) => ENDPOINTS.admin.clients.branding(id),
        response: contractType<unknown>(),
      }),
    },
    saml: {
      config: defineEndpoint({
        id: "admin.saml.config",
        method: "GET",
        resolve: () => ENDPOINTS.admin.saml.config,
        response: contractType<SAMLConfig>(),
      }),
      metadata: defineEndpoint({
        id: "admin.saml.metadata",
        method: "GET",
        resolve: () => ENDPOINTS.admin.saml.metadata,
        response: contractType<string>(),
      }),
    },
    ssf: {
      config: defineEndpoint({
        id: "admin.ssf.config",
        method: "GET",
        resolve: () => ENDPOINTS.admin.ssf.config,
        response: contractType<SSFConfig>(),
      }),
      updateConfig: defineEndpoint({
        id: "admin.ssf.updateConfig",
        method: "PUT",
        resolve: () => ENDPOINTS.admin.ssf.updateConfig,
        request: contractType<SSFConfig>(),
        response: contractType<{ message: string; config: SSFConfig }>(),
      }),
      test: defineEndpoint({
        id: "admin.ssf.test",
        method: "POST",
        resolve: () => ENDPOINTS.admin.ssf.test,
        response: contractType<{
          success: boolean;
          message: string;
          timestamp: string;
        }>(),
      }),
      broadcast: defineEndpoint({
        id: "admin.ssf.broadcast",
        method: "POST",
        resolve: () => ENDPOINTS.admin.ssf.broadcast,
        request: contractType<BroadcastSSFEventRequest>(),
        response: contractType<BroadcastSSFEventResponse>(),
      }),
      history: defineEndpoint({
        id: "admin.ssf.history",
        method: "GET",
        resolve: () => ENDPOINTS.admin.ssf.history,
        response: contractType<unknown[]>(),
      }),
    },
    jwks: {
      index: defineEndpoint({
        id: "admin.jwks.index",
        method: "GET",
        resolve: () => ENDPOINTS.admin.jwks.index,
        response: contractType<JWKSKey[]>(),
      }),
      show: defineEndpoint({
        id: "admin.jwks.show",
        method: "GET",
        resolve: (kid: string) => ENDPOINTS.admin.jwks.show(kid),
        response: contractType<JWKSKeyDetail>(),
      }),
      store: defineEndpoint({
        id: "admin.jwks.store",
        method: "POST",
        resolve: () => ENDPOINTS.admin.jwks.store,
        request: contractType<CreateJWKSKeyRequest>(),
        response: contractType<JWKSKey>(),
      }),
      rotate: defineEndpoint({
        id: "admin.jwks.rotate",
        method: "POST",
        resolve: () => ENDPOINTS.admin.jwks.rotate,
        response: contractType<JWKSKey>(),
      }),
      destroy: defineEndpoint({
        id: "admin.jwks.destroy",
        method: "DELETE",
        resolve: (kid: string) => ENDPOINTS.admin.jwks.destroy(kid),
        response: contractType<MessageResponse>(),
      }),
    },
    webhooks: {
      index: defineEndpoint({
        id: "admin.webhooks.index",
        method: "GET",
        resolve: () => ENDPOINTS.admin.webhooks.index,
        response: contractType<Webhook[]>(),
      }),
      store: defineEndpoint({
        id: "admin.webhooks.store",
        method: "POST",
        resolve: () => ENDPOINTS.admin.webhooks.store,
        request: contractType<{
          url: string;
          events: string[];
          secret?: string;
        }>(),
        response: contractType<Webhook>(),
      }),
      byId: defineEndpoint({
        id: "admin.webhooks.byId",
        method: "GET",
        resolve: (id: number) => ENDPOINTS.admin.webhooks.byId(id),
        response: contractType<Webhook>(),
      }),
      update: defineEndpoint({
        id: "admin.webhooks.update",
        method: "PATCH",
        resolve: (id: number) => ENDPOINTS.admin.webhooks.update(id),
        request: contractType<{
          url?: string;
          events?: string[];
          status?: "active" | "disabled";
        }>(),
        response: contractType<Webhook>(),
      }),
      destroy: defineEndpoint({
        id: "admin.webhooks.destroy",
        method: "DELETE",
        resolve: (id: number) => ENDPOINTS.admin.webhooks.destroy(id),
        response: contractType<MessageResponse>(),
      }),
      test: defineEndpoint({
        id: "admin.webhooks.test",
        method: "POST",
        resolve: (id: number) => ENDPOINTS.admin.webhooks.test(id),
        response: contractType<MessageResponse>(),
      }),
    },
    provisioning: {
      connectors: defineEndpoint({
        id: "admin.provisioning.connectors",
        method: "GET",
        resolve: () => ENDPOINTS.admin.provisioning.connectors,
        response: contractType<Connector[]>(),
      }),
      store: defineEndpoint({
        id: "admin.provisioning.store",
        method: "POST",
        resolve: () => ENDPOINTS.admin.provisioning.store,
        request: contractType<{
          name: string;
          type: Connector["type"];
          config: Record<string, unknown>;
        }>(),
        response: contractType<Connector>(),
      }),
      byId: defineEndpoint({
        id: "admin.provisioning.byId",
        method: "GET",
        resolve: (id: number) => ENDPOINTS.admin.provisioning.byId(id),
        response: contractType<Connector>(),
      }),
      update: defineEndpoint({
        id: "admin.provisioning.update",
        method: "PATCH",
        resolve: (id: number) => ENDPOINTS.admin.provisioning.update(id),
        request: contractType<Partial<Connector>>(),
        response: contractType<Connector>(),
      }),
      destroy: defineEndpoint({
        id: "admin.provisioning.destroy",
        method: "DELETE",
        resolve: (id: number) => ENDPOINTS.admin.provisioning.destroy(id),
        response: contractType<MessageResponse>(),
      }),
      syncConnector: defineEndpoint({
        id: "admin.provisioning.syncConnector",
        method: "POST",
        resolve: (id: number) => ENDPOINTS.admin.provisioning.syncConnector(id),
        response: contractType<MessageResponse>(),
      }),
      connectorLogs: defineEndpoint({
        id: "admin.provisioning.connectorLogs",
        method: "GET",
        resolve: (id: number) => ENDPOINTS.admin.provisioning.connectorLogs(id),
        response: contractType<PaginatedResponse<ConnectorLog>>(),
      }),
    },
    auditLogs: {
      index: defineEndpoint({
        id: "admin.auditLogs.index",
        method: "GET",
        resolve: () => ENDPOINTS.admin.auditLogs.index,
        response: contractType<PaginatedResponse<AuditLogEntry>>(),
      }),
    },
    security: {
      health: defineEndpoint({
        id: "admin.security.health",
        method: "GET",
        resolve: () => ENDPOINTS.admin.security.health,
        response: contractType<SecurityHealthResponse>(),
      }),
    },
  },

  rbac: {
    roles: {
      list: defineEndpoint({
        id: "rbac.roles.list",
        method: "GET",
        resolve: () => ENDPOINTS.rbac.roles.list,
        response: contractType<PaginatedResponse<Role>>(),
      }),
      store: defineEndpoint({
        id: "rbac.roles.store",
        method: "POST",
        resolve: () => ENDPOINTS.rbac.roles.store,
        request: contractType<{
          name: string;
          guard_name?: string;
          description?: string;
        }>(),
        response: contractType<Role>(),
      }),
    },
    permissions: {
      list: defineEndpoint({
        id: "rbac.permissions.list",
        method: "GET",
        resolve: () => ENDPOINTS.rbac.permissions.list,
        response: contractType<Permission[]>(),
      }),
    },
    accessPolicies: defineEndpoint({
      id: "rbac.accessPolicies",
      method: "GET",
      resolve: () => ENDPOINTS.rbac.accessPolicies,
      response: contractType<AccessPolicy[]>(),
    }),
  },

  themes: {
    generate: defineEndpoint({
      id: "themes.generate",
      method: "POST",
      resolve: () => ENDPOINTS.themes.generate,
      request: contractType<Record<string, unknown>>(),
      response: contractType<Record<string, unknown>>(),
    }),
    tenant: defineEndpoint({
      id: "themes.tenant",
      method: "GET",
      resolve: () => ENDPOINTS.themes.tenant,
      response: contractType<Record<string, unknown>>(),
    }),
    saveTenant: defineEndpoint({
      id: "themes.saveTenant",
      method: "PUT",
      resolve: () => ENDPOINTS.themes.saveTenant,
      request: contractType<Record<string, unknown>>(),
      response: contractType<Record<string, unknown>>(),
    }),
    presets: defineEndpoint({
      id: "themes.presets",
      method: "GET",
      resolve: () => ENDPOINTS.themes.presets,
      response: contractType<{ presets: Record<string, unknown> }>(),
    }),
  },

  dashboards: {
    layouts: defineEndpoint({
      id: "dashboards.layouts",
      method: "GET",
      resolve: (pageId: string) => ENDPOINTS.dashboards.layouts(pageId),
      response: contractType<Record<string, unknown>>(),
    }),
    updateLayout: defineEndpoint({
      id: "dashboards.updateLayout",
      method: "PUT",
      resolve: (pageId: string) => ENDPOINTS.dashboards.updateLayout(pageId),
      request: contractType<Record<string, unknown>>(),
      response: contractType<Record<string, unknown>>(),
    }),
    resetLayout: defineEndpoint({
      id: "dashboards.resetLayout",
      method: "POST",
      resolve: (pageId: string) => ENDPOINTS.dashboards.resetLayout(pageId),
      response: contractType<Record<string, unknown>>(),
    }),
  },

  developer: {
    apiKeys: defineEndpoint({
      id: "developer.apiKeys",
      method: "GET",
      resolve: () => ENDPOINTS.developer.apiKeys,
      response: contractType<Record<string, unknown>[]>(),
    }),
    createApiKey: defineEndpoint({
      id: "developer.createApiKey",
      method: "POST",
      resolve: () => ENDPOINTS.developer.apiKeys,
      request: contractType<Record<string, unknown>>(),
      response: contractType<Record<string, unknown>>(),
    }),
    deleteApiKey: defineEndpoint({
      id: "developer.deleteApiKey",
      method: "DELETE",
      resolve: (id: string | number) => ENDPOINTS.developer.apiKeyById(id),
      response: contractType<MessageResponse>(),
    }),
    webhooks: defineEndpoint({
      id: "developer.webhooks",
      method: "GET",
      resolve: () => ENDPOINTS.developer.webhooks,
      response: contractType<Webhook[]>(),
    }),
    createWebhook: defineEndpoint({
      id: "developer.createWebhook",
      method: "POST",
      resolve: () => ENDPOINTS.developer.webhooks,
      request: contractType<Record<string, unknown>>(),
      response: contractType<Webhook>(),
    }),
    webhookById: defineEndpoint({
      id: "developer.webhookById",
      method: "GET",
      resolve: (id: string | number) => ENDPOINTS.developer.webhookById(id),
      response: contractType<Webhook>(),
    }),
    updateWebhook: defineEndpoint({
      id: "developer.updateWebhook",
      method: "PUT",
      resolve: (id: string | number) => ENDPOINTS.developer.webhookById(id),
      request: contractType<Record<string, unknown>>(),
      response: contractType<Webhook>(),
    }),
    deleteWebhook: defineEndpoint({
      id: "developer.deleteWebhook",
      method: "DELETE",
      resolve: (id: string | number) => ENDPOINTS.developer.webhookById(id),
      response: contractType<MessageResponse>(),
    }),
    testWebhook: defineEndpoint({
      id: "developer.testWebhook",
      method: "POST",
      resolve: (id: string | number) => ENDPOINTS.developer.testWebhook(id),
      request: contractType<Record<string, unknown>>(),
      response: contractType<Record<string, unknown>>(),
    }),
  },

  contact: {
    submit: defineEndpoint({
      id: "contact.submit",
      method: "POST",
      resolve: () => ENDPOINTS.contact.submit,
      request: contractType<Record<string, unknown>>(),
      response: contractType<Record<string, unknown>>(),
    }),
    messages: defineEndpoint({
      id: "contact.messages",
      method: "GET",
      resolve: () => ENDPOINTS.contact.messages,
      response: contractType<Record<string, unknown>[]>(),
    }),
    updateMessageStatus: defineEndpoint({
      id: "contact.updateMessageStatus",
      method: "PATCH",
      resolve: (id: string | number) =>
        ENDPOINTS.contact.updateMessageStatus(id),
      request: contractType<{ status: string }>(),
      response: contractType<Record<string, unknown>>(),
    }),
  },
} as const;

export type API_CONTRACTS = typeof API_CONTRACTS;
