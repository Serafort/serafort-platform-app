/**
 * Sandbox launch wire types.
 *
 * Mirrors `POST /api/v1/sandbox/launch`
 * (`Authentication/packages/core-auth/app/controllers/api/v1/sandbox_launch_controller.ts`), which exists
 * only on the public demo deployment (`SANDBOX_ENABLED`) and answers 404 everywhere else.
 *
 * Like login, the handler emits its payload twice: inside the `successResponse` envelope (`data.data`)
 * and spread across the top level. Prefer `data.data`; the flat copy is the half that will be dropped.
 *
 * Hand-written rather than under `dtos/` for the same reason as `billing.ts`: that folder is mirrored from
 * the backend by `scripts/sync-contracts.mjs`, and the backend has no sandbox DTO file to mirror.
 *
 * No React dependencies - pure TypeScript only.
 */

/**
 * The demo agent of a sandbox tenant (`packages/agent-service`, `sandbox_agent.ts`).
 *
 * `token` and `privateKeyJwk` are returned exactly once, in the launch response, and are never stored:
 * a page that wants them later has to keep them itself, in memory, for the life of the sandbox.
 */
export interface SandboxAgentGrantDto {
  /** Clear bearer token, `sft_agt_` + 64 hex. Valid for one hour, not for the whole sandbox. */
  token: string;
  tokenId: string;
  /** `claude-code-sandbox`. */
  name: string;
  /** The Ed25519 `did:key` the token is bound to. */
  did: string;
  /** Tools the token may call, from tier 0 reads to the tier 3 `policy.apply_prod`. */
  tools: string[];
  intents: string[];
  /** ISO-8601. */
  expiresAt: string;
}

export interface SandboxAgentDto extends SandboxAgentGrantDto {
  /**
   * The signing key's private half as an Ed25519 JWK (`kty`, `crv`, `x`, `d`). Every call from a bound
   * token must be signed with it (`serafort-mcp-sig-v1`), so a page that drives the agent needs it.
   */
  privateKeyJwk: { kty: "OKP"; crv: "Ed25519"; x: string; d: string };
}

/** Body of `POST /api/v1/sandbox/agent`: the public identity the renewed token is bound to. */
export interface SandboxAgentRenewRequest {
  /** An Ed25519 `did:key`; the private key stays in the browser. Anything else is a 422. */
  did: string;
}

/** Answer of `POST /api/v1/sandbox/agent` (201): a grant with no private key, same double emission as launch. */
export interface SandboxAgentRenewResponse extends SandboxAgentGrantDto {
  success: boolean;
  message: string;
  data: SandboxAgentGrantDto;
}

export interface SandboxLaunchData {
  /** Short-lived access token for the visitor, who administers the new tenant. */
  accessToken: string;
  /** Always null: the refresh token travels only in the HttpOnly cookie. */
  refreshToken: null;
  user: { id: string; email: string; name: string };
  organization: { id: string; slug: string; name: string };
  /** ISO-8601: when the purge job deletes the tenant. Drive the countdown banner from this. */
  expiresAt: string;
  /**
   * Null while the agent subsystem (`AI_AGENTS_ENABLED`) is dark on the deployment, or if issuing the
   * agent failed. The tenant is still usable then, minus the MCP part of the tour.
   */
  sandboxAgent: SandboxAgentDto | null;
}

export interface SandboxLaunchResponse extends SandboxLaunchData {
  success: boolean;
  message: string;
  data: SandboxLaunchData;
}
