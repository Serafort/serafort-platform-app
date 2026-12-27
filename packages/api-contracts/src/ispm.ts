/**
 * ISPM (shadow-AI discovery) wire types.
 *
 * Mirrors `GET /api/v1/ispm/apps` and `PATCH /api/v1/ispm/apps/:id`
 * (`Authentication/packages/core-auth/app/controllers/governance/ispm_controller.ts`, rows shaped by
 * `toDiscoveredAppDto`). Flat bodies, no `successResponse` envelope. Only the fields the sandbox tour reads
 * are typed.
 *
 * No React dependencies - pure TypeScript only.
 */

export type IspmGovernanceStatus = "discovered" | "sanctioned" | "quarantined" | "prohibited";

export interface IspmAppDto {
  id: string;
  name: string;
  domain: string | null;
  category: string | null;
  riskScore: number | null;
  riskTier: string | null;
  status: IspmGovernanceStatus;
}

export interface IspmAppListResponse {
  totalCount: number;
  highRiskCount: number;
  aiAppsCount: number;
  apps: IspmAppDto[];
}

/** Body of `PATCH /api/v1/ispm/apps/:id`. A tenant administrator with a fresh MFA step-up only. */
export interface IspmAppStatusRequest {
  status: IspmGovernanceStatus;
}

export interface IspmAppStatusResponse {
  message: string;
  app: IspmAppDto;
}
