/**
 * API Endpoint Registry
 *
 * `API_ENDPOINTS` is the single source of truth for every backend URL, and
 * `API_QUERY_KEYS` holds the matching React Query key factories for cache
 * invalidation. Endpoint contracts (`API_CONTRACTS`) reference these paths
 * through their `resolve` builders so the URL strings never live in two places.
 *
 * No React dependencies - pure TypeScript only.
 */

export const API_ENDPOINTS = {
  health: {
    root: "/",
    basic: "/api/health",
    live: "/api/health/live",
    ready: "/api/health/ready",
    detailed: "/api/health/detailed",
    startup: "/api/health/startup",
    /**
     * Admin-gated liveness for the directory-sync queue only — a single
     * `DependencyStatus`, not job counts. For per-queue waiting/active/failed
     * figures use `admin.queues.index`.
     */
    queue: "/api/health/queue",
  },
  metrics: {
    basic: "/api/metrics",
    prometheus: "/api/metrics/prometheus",
  },

  auth: {
    register: "/api/v1/auth/register",
    signup: "/api/v1/auth/register",
    login: "/api/v1/auth/login",
    logout: "/api/v1/auth/logout",
    forgotPassword: "/api/auth/forgot-password",
    resetPassword: "/api/auth/reset-password",
    refresh: "/api/v1/auth/refresh",
    /**
     * The authenticated user, with role, permissions, org memberships and
     * profile eagerly loaded. The companion to `session`, not a replacement:
     * `session` describes the session, this describes who owns it.
     *
     * The handler emits its payload twice — once inside the `successResponse`
     * envelope and once spread across the top level — so callers may read
     * either `data.data` or `data`. Prefer `data.data`: the flat copy exists
     * for older clients and is the half that will be dropped.
     */
    me: "/api/v1/auth/me",
    checkPermission: "/api/v1/auth/check-permission",
    /**
     * Verify an email address. POST — the old `GET /verification/email/:email`
     * was removed because it put the address in the URL path, where it leaks
     * into logs and referrers (backend finding H-9).
     *
     * Takes the query string from the mailed link and forwards it unchanged.
     * The backend signs that query — the address included — and validates the
     * signature against the request URL, so it identifies the address being
     * verified and cannot be rebuilt from parts or moved into the body without
     * breaking the signature.
     *
     * That is the DEPRECATED link form (address in the signed query, mailed
     * before the token-only change; valid 24h). Current links are
     * `/auth/verify-email?token=...` and carry no address: call with no
     * `search` and POST `{ token }` in the body — the backend derives the
     * account from the opaque token.
     */
    verifyEmail: (search?: string) =>
      `/api/auth/verification/email/verify${search ?? ""}`,
    verifyResetPassword: (email: string | number, signature: string | number) => {
      const sigStr = String(signature ?? "");
      const query = sigStr.startsWith("?")
        ? sigStr.slice(1)
        : sigStr.includes("=")
          ? sigStr
          : `signature=${sigStr}`;
      return `/api/auth/reset-password/${email}?${query}`;
    },
    resendVerification: "/api/auth/verification/email/resend",
    appealBan: "/api/auth/appeal-ban",
    device: "/api/auth/device",
    verifyResetToken: "/api/auth/reset-password/verify-token",
    invitationDetails: "/api/auth/invitation-details",
    acceptInvitation: "/api/auth/accept-invitation",
    declineInvitation: "/api/auth/decline-invitation",
    sso: {
      discover: "/api/auth/sso/discover",
      samlRedirect: (organizationId: string | number) =>
        `/api/auth/sso/saml/redirect?organizationId=${organizationId}`,
      oidcRedirect: (clientId: string | number) =>
        `/api/auth/sso/oidc/redirect?clientId=${clientId}`,
    },
    passwordless: {
      send: "/api/auth/passwordless/send",
      verify: "/api/auth/passwordless/verify",
    },
    oidcDevice: {
      authorize: "/api/auth/device",
      verifyAction: "/api/auth/device/verify",
    },
    oidcInteraction: {
      get: (uid: string) => `/api/auth/oidc/interaction/${uid}`,
      login: (uid: string) => `/api/auth/oidc/interaction/${uid}/login`,
      mfa: (uid: string) => `/api/auth/oidc/interaction/${uid}/mfa`,
      consent: (uid: string) => `/api/auth/oidc/interaction/${uid}/consent`,
      confirm: (uid: string) => `/api/auth/oidc/interaction/${uid}/confirm`,
      abort: (uid: string) => `/api/auth/oidc/interaction/${uid}/abort`,
    },
    social: {
      redirect: (provider: string) => `/api/auth/social/${provider}/redirect`,
      callback: (provider: string) => `/api/auth/social/${provider}/callback`,
      exchange: "/api/auth/social/exchange",
      /**
       * Account Linking & Identity Consolidation (Tier-2 plan item 3).
       * Completes a pending merge when the tenant's linking policy is
       * `require_verified_merge` — the OAuth callback redirects here with a
       * `linkToken` instead of auto-linking; this endpoint exchanges that
       * token plus the existing account's password for the completed link.
       * v1 surface: wraps the response in `{ success, data, message }` (see
       * root CLAUDE.md §3) — read `response.data.data`.
       */
      confirmLink: "/api/v1/auth/social/confirm-link",
    },
    oidc: {
      auth: "/api/auth/oidc/auth",
      token: "/api/auth/oidc/token",
      jwks: "/api/auth/oidc/jwks",
      userinfo: "/api/auth/oidc/userinfo",
      introspect: "/api/auth/oidc/introspect",
      revoke: "/api/auth/oidc/revoke",
      endSession: "/api/auth/oidc/end-session",
      par: "/api/auth/oidc/par",
      register: "/api/auth/oidc/register",
      backchannelLogout: "/api/auth/oidc/backchannel-logout",
    },
    saml: {
      sso: "/api/auth/saml/sso",
    },
    passkey: {
      // The v1 routes delegate to the same controller methods the legacy ones
      // call, so these are true aliases rather than a reimplementation.
      registerStart: "/api/v1/auth/passkey/register/options",
      registerFinish: "/api/v1/auth/passkey/register/verify",
      loginStart: "/api/v1/auth/passkey/authenticate/options",
      loginFinish: "/api/v1/auth/passkey/authenticate/verify",
    },
    mfa: {
      /**
       * Enrollment stays on the legacy tree. `/api/v1/auth/mfa/totp/setup`
       * looks like a twin but is a separate implementation: it answers
       * `{ secret, qrCodeUrl, backupCodes }` where this answers
       * `{ qrDataUrl, manualEntry }`, and it hands the raw TOTP seed to the
       * browser, which this route deliberately keeps server-side in Redis.
       */
      setup: "/api/v1/auth/mfa/totp/setup",
      verify: "/api/v1/auth/mfa/totp/verify",
      /** Spend a recovery code to satisfy the login challenge, unauthenticated:
       *  the account comes from the signed MFA challenge token. */
      recoveryVerify: "/api/auth/mfa/recovery-verify",
      verifyLogin: "/api/auth/mfa/verify-login",
      /**
       * Step-up for a session that is *already* signed in: both routes promote
       * the current session to MFA-verified, which is what `middleware.mfa()`
       * gates the sensitive admin actions on.
       *
       * Not to be confused with `verifyLogin` / `recoveryVerify` above. Those
       * clear the login challenge for a caller who has no session yet and must
       * present the signed MFA challenge token; these take the account from the
       * session and need only the code.
       */
      stepUp: {
        /**
         * `api_v1_mfa_controller.totpVerify`. For a signed-in caller who is already enrolled it
         * proves a code and records the step-up that admin writes require (`MFA_REQUIRED`
         * carries this URL as `verifyUrl`). The step-up is per session: it applies to the token
         * it was proven with.
         */
        totp: "/api/v1/auth/mfa/totp/verify",
        /** `totp_controller.useRecoveryCode`. */
        recovery: "/api/auth/mfa/totp/recovery",
        /**
         * Passkey step-up (`api_v1_mfa_controller.passkeyStepUpOptions` / `passkeyStepUpVerify`), for a
         * signed-in caller with at least one registered passkey. POST options (no body) returns WebAuthn
         * authentication options (user verification required, the caller's own credentials only); POST
         * verify with the browser's assertion JSON records the same per-session step-up as `totp`
         * (`mfaMethod: 'passkey'`). Not a login: no token, session or cookie is issued.
         * `MFA_REQUIRED` carries the options URL as `verifyUrl` when passkey is the only enrolled factor.
         */
        passkeyOptions: "/api/v1/auth/mfa/passkey/step-up/options",
        passkeyVerify: "/api/v1/auth/mfa/passkey/step-up/verify",
      },
      sms: {
        verifyLogin: "/api/auth/mfa/sms/verify-login",
      },
    },
  },

  user: {
    me: "/api/v1/auth/me",
    /**
     * GET reads the preferences, PUT replaces them. On the v1 tree per the
     * usual rule — the admin exception does not apply, this is a user route and
     * both mounts reach the same controller behind `auth()` alone. The legacy
     * mount also answered PATCH; v1 does not, so partial updates have to send
     * the whole object.
     */
    emailPreferences: "/api/v1/user/email-preferences",
  },

  /**
   * Progressive Profiling — lazily collects tenant-defined profile
   * attributes over time instead of asking for everything at signup. See
   * `Authentication/app/services/profiling/progressive_profiling_service.ts`.
   * Envelope: `{ success, data, message, meta }` via `successResponse()`
   * (both routes live under the `/api/v1` group).
   */
  progressiveProfiling: {
    /** GET — the "on route access" trigger; call on navigation with `?route=<path>`. */
    pendingFields: "/api/v1/profile/pending-fields",
    /** POST — body: `{ attributes: Array<{ key, value }> }`. */
    submitAttributes: "/api/v1/profile/attributes",
  },

  logs: "/logs",
  event: "/event",

  translation: (code: string) => `/translate/${code}.json`,

  guest: {
    analyzeAnonymous: "/api/v1/guest/analyze-anonymous",
    tenantConfig: "/api/v1/themes/tenant",
  },

  themes: {
    generate: "/api/v1/themes/generate",
    tenant: "/api/v1/themes/tenant",
    saveTenant: "/api/v1/themes/tenant",
    presets: "/api/v1/themes/presets",
  },

  dashboard: {
    stats: "/api/v1/dashboard/stats",
    tenantOverview: "/api/v1/dashboard/tenant-overview",
    platformOverview: "/api/v1/dashboard/platform-overview",
  },

  dashboards: {
    layouts: (pageId: string) => `/api/v1/dashboards/layouts/${pageId}`,
    updateLayout: (pageId: string) => `/api/v1/dashboards/layouts/${pageId}`,
    resetLayout: (pageId: string) => `/api/v1/dashboards/layouts/${pageId}/reset`,
  },

  developer: {
    apiKeys: "/api/v1/admin/developer/api-keys",
    apiKeyById: (id: string | number) => `/api/v1/admin/developer/api-keys/${id}`,
    webhooks: "/api/v1/admin/webhooks",
    // Server-owned catalogue of subscribable event names, so the console's
    // event picker cannot drift from what the backend will accept.
    webhookEventTypes: "/api/v1/admin/webhooks/event-types",
    webhookById: (id: string | number) => `/api/v1/admin/webhooks/${id}`,
    testWebhook: (id: string | number) => `/api/v1/admin/webhooks/${id}/test`,
  },

  contact: {
    submit: "/api/v1/public/contact",
    messages: "/api/v1/admin/contact-messages",
    updateMessageStatus: (id: string | number) =>
      `/api/v1/admin/contact-messages/${id}`,
  },

  security: {
    cspReport: "/api/security/csp-report",
    cspReportAlt: "/api/security/report/csp",
  },

  /**
   * Billing & entitlements (`/api/v1/billing/*`). Flat snake_case JSON, no
   * `successResponse` envelope. `entitlements`, `plans` and `usage` need only a
   * session; `checkout` and `portal` are org-admin only.
   *
   * The Stripe webhook (`POST /api/v1/billing/webhooks/stripe`) is deliberately
   * absent: Stripe calls it, signed over the raw body, and no browser ever does.
   */
  billing: {
    entitlements: "/api/v1/billing/entitlements",
    plans: "/api/v1/billing/plans",
    usage: "/api/v1/billing/usage",
    /** POST `{ plan: 'pro' | 'enterprise' }` -> `{ url }` (Stripe Checkout). */
    checkout: "/api/v1/billing/checkout",
    /** POST -> `{ url }` (Stripe Customer Portal). */
    portal: "/api/v1/billing/portal",
  },

  /**
   * Public demo deployment only (`SANDBOX_ENABLED`); every other deployment answers 404.
   * `launch` is anonymous: POST creates an ephemeral, pre-seeded tenant and signs the caller in as its
   * admin. Throttled to 3 per 10 minutes per IP. See `SandboxLaunchResponse`.
   */
  sandbox: {
    launch: "/api/v1/sandbox/launch",
    /**
     * Authenticated POST `{ did }`: renews the demo agent token (the gateway caps it at one hour) for a
     * key the browser made. Not `mcp.tokens`: that route reads the admin tier from the global role,
     * which a sandbox visitor does not have. See `SandboxAgentRenewResponse`.
     */
    agent: "/api/v1/sandbox/agent",
  },

  /**
   * Agent gateway, called with an agent token (`sft_agt_...`), not the user session. A token bound to a
   * `did:key` must sign each call over exactly these paths (`serafort-mcp-sig-v1`).
   */
  mcp: {
    tools: "/api/v1/mcp/tools",
    execute: "/api/v1/mcp/execute",
  },

  /** Shadow-AI discovery (ISPM). Changing an app's status is an admin action behind the MFA step-up. */
  ispm: {
    apps: "/api/v1/ispm/apps",
    app: (id: string) => `/api/v1/ispm/apps/${id}`,
  },

  /** B2B organizations: the signed-in user's own organizations. Answers `{ organizations }`. */
  b2b: {
    organizations: "/api/v1/b2b/organizations",
  },

  admin: {
    /**
     * Every user's sign-in sessions, newest first, and ending one. Revoking is a mutating admin request, so
     * it needs a fresh TOTP step-up (`403 MFA_REQUIRED` otherwise; the backend's `admin_step_up.ts` has the rule).
     */
    sessions: {
      index: "/api/v1/admin/sessions",
      revoke: (id: string) => `/api/v1/admin/sessions/${id}`,
    },
    users: {
      index: "/api/v1/admin/users",
      store: "/api/v1/admin/users",
      sessions: (id: string | number) => `/api/v1/admin/sessions?userId=${id}`,
      // Only ever mounted on v1 — the legacy paths these used to name were
      // never served, so both calls 404'd. An exception to keeping admin on the
      // legacy tree, and a safe one: the v1 routes carry `admin()`.
      dataExports: (id: string | number) => `/api/v1/admin/users/${id}/data-exports`,
      requestDataExport: (id: string | number) =>
        `/api/v1/admin/users/${id}/data-exports`,
      /**
       * Admin-triggered password reset (POST `{ password? }`, answers a flat `{ message }`).
       * Without `password` it issues the standard reset link and hands the mail to the outbox ("queued",
       * not "delivered"; the same link supersedes any reset or welcome link already pending for the user).
       * With `password` it sets it directly (same password policy as self-service reset; only for a user
       * homed in the admin's organization) and signs the user out everywhere.
       * Mutating admin request: needs a fresh step-up, which a TOTP proof or a user-verified passkey
       * assertion records (`403 MFA_REQUIRED` with `verifyUrl` at the verify route of an enrolled factor and
       * `factors` listing them, or `MFA_ENROLLMENT_REQUIRED` with no accepted second factor enrolled; SMS
       * counts only if the deployment opts in). Other refusals: 403
       * `E_TARGET_OUTRANKS_ACTOR` / `E_TARGET_NOT_HOMED_IN_TENANT`, 422 `E_USER_NOT_ACTIVE`, 429
       * `E_RESET_COOLDOWN` (60s per target, with `Retry-After`).
       */
      resetPassword: (id: string | number) =>
        `/api/v1/admin/users/${id}/reset-password`,
    },
    scim: {
      tokens: {
        index: "/api/v1/admin/scim/tokens",
        store: "/api/v1/admin/scim/tokens",
        destroy: (id: string | number) => `/api/v1/admin/scim/tokens/${id}`,
        revoke: (id: string | number) => `/api/v1/admin/scim/tokens/${id}/revoke`,
      },
      /** Feature-flagged (`scim`) and entitlement-gated (`allow_scim`): `GET` reads, `POST` saves. */
      connectors: "/api/v1/admin/scim/connectors",
    },
    /**
     * The flat SSO settings an organization saves (`GET`/`POST`). `admin.saml.config` is the fuller
     * SAML editor; these share the `security_policies` row but not the shape.
     */
    sso: {
      saml: "/api/v1/admin/sso/saml",
      samlTest: "/api/v1/admin/sso/saml/test",
      oidc: "/api/v1/admin/sso/oidc",
    },
    clients: {
      index: "/api/v1/admin/clients",
      store: "/api/v1/admin/clients",
      byId: (id: string) => `/api/v1/admin/clients/${id}`,
      update: (id: string) => `/api/v1/admin/clients/${id}`,
      destroy: (id: string) => `/api/v1/admin/clients/${id}`,
      rotateSecret: (id: string) => `/api/v1/admin/clients/${id}/rotate-secret`,
      branding: (id: string) => `/api/v1/admin/clients/${id}/branding`,
    },
    saml: {
      config: "/api/v1/admin/sso/saml/config",
      metadata: "/api/v1/admin/sso/saml/metadata",
      fetchRemoteMetadata: "/api/v1/admin/sso/saml/metadata/remote",
    },
    ssf: {
      config: "/api/v1/admin/ssf",
      updateConfig: "/api/v1/admin/ssf",
      test: "/api/v1/admin/ssf/test",
      broadcast: "/api/v1/admin/ssf/broadcast",
      /** Same handler as `broadcast`, kept for callers that post to `/events`. */
      events: "/api/v1/admin/ssf/events",
      history: "/api/v1/admin/ssf/history",
    },
    jwks: {
      index: "/api/v1/admin/jwks/keys",
      show: (kid: string) => `/api/v1/admin/jwks/keys/${kid}`,
      store: "/api/v1/admin/jwks/keys",
      rotate: "/api/v1/admin/jwks/rotate",
      destroy: (kid: string) => `/api/v1/admin/jwks/keys/${kid}`,
    },
    webhooks: {
      index: "/api/v1/admin/webhooks",
      store: "/api/v1/admin/webhooks",
      byId: (id: number) => `/api/v1/admin/webhooks/${id}`,
      update: (id: number) => `/api/v1/admin/webhooks/${id}`,
      destroy: (id: number) => `/api/v1/admin/webhooks/${id}`,
      test: (id: number) => `/api/v1/admin/webhooks/${id}/test`,
    },
    /**
     * Progressive Profiling rules (tenant-admin CRUD). Unlike `admin.webhooks`
     * above, these are tenant-scoped (`middleware.tenant()` applies at the
     * route-group level).
     */
    profilingRules: {
      index: "/api/v1/admin/profiling-rules",
      store: "/api/v1/admin/profiling-rules",
      byId: (id: string) => `/api/v1/admin/profiling-rules/${id}`,
      update: (id: string) => `/api/v1/admin/profiling-rules/${id}`,
      destroy: (id: string) => `/api/v1/admin/profiling-rules/${id}`,
    },
    provisioning: {
      index: "/api/v1/admin/provisioning",
      store: "/api/v1/admin/provisioning",
      connectors: "/api/v1/admin/provisioning",
      byId: (id: number) => `/api/v1/admin/provisioning/${id}`,
      update: (id: number) => `/api/v1/admin/provisioning/${id}`,
      destroy: (id: number) => `/api/v1/admin/provisioning/${id}`,
      sync: (id: number) => `/api/v1/admin/provisioning/${id}/sync`,
      logs: (id: number) => `/api/v1/admin/provisioning/${id}/logs`,
      syncConnector: (id: number) => `/api/v1/admin/provisioning/${id}/sync`,
      connectorLogs: (id: number) => `/api/v1/admin/provisioning/${id}/logs`,
    },
    auditLogs: {
      index: "/api/v1/admin/security/audit-logs",
    },
    /**
     * The security dashboard's own summary views. These stay on `/api/v1` — the
     * v1 security block, unlike `alert-rules` and `threat-intel` below, does
     * apply `admin()`, and `resolveAnomaly` / `dismissAlert` have no legacy
     * equivalent at all.
     */
    security: {
      health: "/api/v1/admin/security/health",
      stats: "/api/v1/admin/security/stats",
      anomalies: "/api/v1/admin/security/anomalies",
      resolveAnomaly: (id: string | number) =>
        `/api/v1/admin/security/anomalies/${id}/resolve`,
      alerts: "/api/v1/admin/security/alerts",
      dismissAlert: (id: string | number) =>
        `/api/v1/admin/security/alerts/${id}/dismiss`,
    },
    /**
     * SIEM alert rules. PLANNED, NOT BUILT: the backend removed
     * `AlertRulesController` with the legacy `/api/admin` tree and has no
     * replacement, so these paths answer 404. They are listed in
     * `PLANNED_NOT_BUILT` in `endpoints.routes.test.ts`. Re-point them at a
     * `/api/v1/admin/alert-rules` route once one exists.
     */
    alertRules: {
      index: "/api/admin/alert-rules",
      store: "/api/admin/alert-rules",
      update: (id: string | number) => `/api/admin/alert-rules/${id}`,
      destroy: (id: string | number) => `/api/admin/alert-rules/${id}`,
    },
    threatIntel: {
      metrics: "/api/v1/admin/threat-intel/metrics",
      score: "/api/v1/admin/threat-intel/score",
      heatmap: "/api/v1/admin/threat-intel/heatmap",
      indicators: "/api/v1/admin/threat-intel/indicators",
      lookupIp: (ip: string) => `/api/v1/admin/threat-intel/ip/${ip}`,
      lookupDomain: (domain: string) =>
        `/api/v1/admin/threat-intel/domain/${domain}`,
    },
    /**
     * Calls agents staged for human approval (served by `agent-service`).
     * `slackChannel` / `setSlackChannel` sit before `:id` on the backend, so
     * "slack-channel" is never read as an approval id.
     */
    agentApprovals: {
      index: "/api/v1/admin/agent-approvals",
      byId: (id: string) => `/api/v1/admin/agent-approvals/${id}`,
      approve: (id: string) => `/api/v1/admin/agent-approvals/${id}/approve`,
      deny: (id: string) => `/api/v1/admin/agent-approvals/${id}/deny`,
      passkeyChallenge: (id: string) =>
        `/api/v1/admin/agent-approvals/${id}/passkey-challenge`,
      slackChannel: "/api/v1/admin/agent-approvals/slack-channel",
      setSlackChannel: "/api/v1/admin/agent-approvals/slack-channel",
    },
    /** Agent inventory (with quarantine) and the FinOps view (`agent-service`). */
    agents: {
      inventory: "/api/v1/admin/agent-inventory",
      scanInventory: "/api/v1/admin/agent-inventory/scan",
      quarantine: (id: string) =>
        `/api/v1/admin/agent-inventory/${id}/quarantine`,
      finops: "/api/v1/admin/agent-finops",
    },
  },

  rbac: {
    roles: {
      list: "/api/v1/admin/roles",
      store: "/api/v1/admin/roles",
    },
    permissions: {
      list: "/api/v1/admin/permissions",
    },
    accessPolicies: "/api/v1/admin/rbac/access-policies",
    /** `GET` reads, `PUT` updates, `DELETE` removes one policy. */
    accessPolicyById: (id: string | number) => `/api/v1/admin/rbac/access-policies/${id}`,
    /**
     * The policy engine behind the access-policy canvas: turn a policy graph
     * into a rule set and back, try it against a scenario, and read the
     * defaults.
     *
     * The legacy `/api/admin` mount that gated these with `mfa()` step-up is
     * gone; the v1 routes carry `auth()` + `admin()` only.
     */
    policies: {
      simulate: "/api/v1/admin/rbac/policies/simulate",
      compile: "/api/v1/admin/rbac/policies/compile",
      decompile: "/api/v1/admin/rbac/policies/decompile",
      evaluate: "/api/v1/admin/rbac/policies/evaluate",
      default: "/api/v1/admin/rbac/policies/default",
    },
  },

  developerApiKeys: {
    index: "/api/v1/admin/developer/api-keys",
    store: "/api/v1/admin/developer/api-keys",
    destroy: (id: number | string) => `/api/v1/admin/developer/api-keys/${id}`,
  },

  accessControl: {
    nfc: {
      cards: (orgId: string | number) =>
        `/api/v1/admin/organizations/${orgId}/nfc/cards`,
      cardStatus: (orgId: string | number, cardId: string | number) =>
        `/api/v1/admin/organizations/${orgId}/nfc/cards/${cardId}/status`,
      cardById: (orgId: string | number, cardId: string | number) =>
        `/api/v1/admin/organizations/${orgId}/nfc/cards/${cardId}`,
      accessPoints: (orgId: string | number) =>
        `/api/v1/admin/organizations/${orgId}/nfc/access-points`,
      accessPointById: (orgId: string | number, pointId: string | number) =>
        `/api/v1/admin/organizations/${orgId}/nfc/access-points/${pointId}`,
      /**
       * POST. Issues a new reader bearer token and invalidates the old one
       * immediately — a reader in the field stops authenticating the moment
       * this returns. The raw token is in the response exactly once; only its
       * prefix is readable afterwards.
       */
      regenerateAccessPointToken: (
        orgId: string | number,
        pointId: string | number,
      ) =>
        `/api/v1/admin/organizations/${orgId}/nfc/access-points/${pointId}/regenerate-token`,
      logs: (orgId: string | number) =>
        `/api/v1/admin/organizations/${orgId}/nfc/logs`,
      /**
       * Called by the reader hardware, not the browser: it authenticates with
       * the reader's bearer token in the body and carries no user session.
       * Present here for completeness of the contract, never called by the SPA.
       */
      scan: "/api/v1/access-control/scan",
    },
  },

  blockchain: {
    generateDid: "/api/v1/blockchain/did/generate",
    resolveDid: (did: string) => `/api/v1/blockchain/did/${did}`,
    issueCredential: "/api/v1/blockchain/vc/issue",
    credentials: "/api/v1/blockchain/vc",
    auditLogs: "/api/v1/blockchain/audit-logs",
  },
} as const;

export const API_QUERY_KEYS = {
  health: {
    all: ["health"] as const,
    basic: ["health", "basic"] as const,
    detailed: ["health", "detailed"] as const,
  },
  metrics: {
    all: ["metrics"] as const,
    basic: ["metrics", "basic"] as const,
    prometheus: ["metrics", "prometheus"] as const,
  },
  auth: {
    all: ["auth"] as const,
    session: ["auth", "session"] as const,
    profileSettings: ["auth", "profile-settings"] as const,
    validateUser: (id: string | number, token: string) =>
      ["auth", "validate", id, token] as const,
    mfa: {
      status: ["auth", "mfa", "status"] as const,
    },
    sessions: ["auth", "sessions"] as const,
    loginHistory: (limit: number) => ["auth", "login-history", limit] as const,
    securityLogs: (params: unknown) =>
      ["auth", "security-logs", params] as const,
    linkedAccounts: ["auth", "linked-accounts"] as const,
    socialConfirmLink: ["auth", "social", "confirm-link"] as const,
    emailPreferences: ["auth", "email-preferences"] as const,
    passwordless: {
      all: ["auth", "passwordless"] as const,
      verify: (token: string) =>
        ["auth", "passwordless", "verify", token] as const,
    },
  },
  translation: (code: string) => ["translation", code] as const,
  settings: ["settings"] as const,
  validateUser: (id: string | number, token: string) =>
    ["validateUser", id, token] as const,
  users: {
    all: ["users"] as const,
    byId: (id: number) => ["users", id] as const,
    byUserType: (userTypeId: number) => ["users", userTypeId] as const,
    passkeys: ["users", "passkeys"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    stats: ["dashboard", "stats"] as const,
    tenantOverview: ["dashboard", "tenant-overview"] as const,
    platformOverview: ["dashboard", "platform-overview"] as const,
  },
  themes: {
    all: ["themes"] as const,
    tenant: ["themes", "tenant"] as const,
    presets: ["themes", "presets"] as const,
  },
  dashboards: {
    all: ["dashboards"] as const,
    layouts: (pageId: string) => ["dashboards", "layouts", pageId] as const,
  },
  developer: {
    all: ["developer"] as const,
    apiKeys: ["developer", "api-keys"] as const,
    webhooks: ["developer", "webhooks"] as const,
  },
  progressiveProfiling: {
    all: ["progressive-profiling"] as const,
    pendingFields: (route: string) =>
      ["progressive-profiling", "pending-fields", route] as const,
  },
  contact: {
    all: ["contact"] as const,
    messages: ["contact", "messages"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: ["notifications", "list"] as const,
    unreadCount: ["notifications", "unread-count"] as const,
  },
  admin: {
    all: ["admin"] as const,
    dashboard: ["admin", "dashboard"] as const,
    users: {
      all: ["admin", "users"] as const,
      index: ["admin", "users"] as const,
      byId: (id: number) => ["admin", "users", id] as const,
      list: (params: string) => ["admin", "users", "list", params] as const,
    },
    organizations: {
      all: ["admin", "organizations"] as const,
      index: ["admin", "organizations"] as const,
      byId: (id: number | string) => ["admin", "organizations", id] as const,
    },
    clients: {
      all: ["admin", "clients"] as const,
      index: ["admin", "clients"] as const,
      byId: (id: string) => ["admin", "clients", id] as const,
    },
    scopes: {
      all: ["admin", "scopes"] as const,
      index: ["admin", "scopes"] as const,
    },
    profilingRules: {
      all: ["admin", "profiling-rules"] as const,
      index: ["admin", "profiling-rules"] as const,
      byId: (id: string) => ["admin", "profiling-rules", id] as const,
    },
    saml: {
      all: ["admin", "saml"] as const,
      config: ["admin", "saml", "config"] as const,
    },
    scim: {
      all: ["admin", "scim"] as const,
      config: ["admin", "scim", "config"] as const,
    },
    jwks: {
      all: ["admin", "jwks"] as const,
      index: ["admin", "jwks"] as const,
    },
    provisioning: {
      all: ["admin", "provisioning"] as const,
      connectors: ["admin", "provisioning", "connectors"] as const,
    },
    ssf: {
      all: ["admin", "ssf"] as const,
      config: ["admin", "ssf", "config"] as const,
    },
    auditLogs: {
      all: ["admin", "audit-logs"] as const,
      index: ["admin", "audit-logs"] as const,
    },
    auditChain: {
      all: ["admin", "audit-chain"] as const,
      status: ["admin", "audit-chain", "status"] as const,
      checkpoints: (page: number) =>
        ["admin", "audit-chain", "checkpoints", page] as const,
      anchors: (params?: unknown) =>
        ["admin", "audit-chain", "anchors", params] as const,
    },
    queues: {
      all: ["admin", "queues"] as const,
      index: ["admin", "queues"] as const,
      jobs: (queue: string, state: string) =>
        ["admin", "queues", queue, "jobs", state] as const,
    },
    accessControl: {
      all: ["admin", "access-control"] as const,
      cards: (orgId: string | number, params?: unknown) =>
        ["admin", "access-control", orgId, "cards", params] as const,
      accessPoints: (orgId: string | number) =>
        ["admin", "access-control", orgId, "access-points"] as const,
      logs: (orgId: string | number, params?: unknown) =>
        ["admin", "access-control", orgId, "logs", params] as const,
    },
    impersonationLogs: ["admin", "impersonation-logs"] as const,
    appeals: {
      all: ["admin", "appeals"] as const,
      index: ["admin", "appeals"] as const,
    },
    securityLogs: (params: string) =>
      ["admin", "security-logs", params] as const,
    statistics: ["admin", "statistics"] as const,
  },
  backup: {
    all: ["backup"] as const,
    list: ["backup", "list"] as const,
    byId: (id: number | string) => ["backup", id] as const,
  },
  billing: {
    all: ["billing"] as const,
    entitlements: ["billing", "entitlements"] as const,
    plans: ["billing", "plans"] as const,
    usage: ["billing", "usage"] as const,
  },
  gdpr: {
    all: ["gdpr"] as const,
    dataExport: ["gdpr", "data-export"] as const,
    erasure: ["gdpr", "erasure"] as const,
  },
  rbac: {
    all: ["rbac"] as const,
    permissions: {
      all: ["rbac", "permissions"] as const,
      index: ["rbac", "permissions"] as const,
      byId: (id: number) => ["rbac", "permissions", id] as const,
    },
    roles: {
      all: ["rbac", "roles"] as const,
      index: ["rbac", "roles"] as const,
      byId: (id: number) => ["rbac", "roles", id] as const,
      permissions: (role: string) =>
        ["rbac", "roles", role, "permissions"] as const,
    },
    accessPolicies: ["rbac", "access-policies"] as const,
  },
} as const;

export type API_ENDPOINTS = typeof API_ENDPOINTS;
export type API_QUERY_KEYS = typeof API_QUERY_KEYS;

export { API_ENDPOINTS as ENDPOINTS, API_QUERY_KEYS as QUERY_KEYS };
