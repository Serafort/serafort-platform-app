/**
 * Shared "Policy & Receipt" contract correlating Sentinel proposals,
 * SeraFort HITL approvals/audit hashes, and Arelis worker execution receipts.
 */

export type PolicyReceiptDecision =
  | 'PENDING'
  | 'APPROVED'
  | 'DENIED'
  | 'EXPIRED'
  | 'CONTAINED'
  | 'CONSUMED'
  | 'EXECUTED'

export type ContainmentState =
  | 'NORMAL'
  | 'CONTAINED'
  | 'QUARANTINED'
  | 'KILL_SWITCH_ACTIVE'

export interface PolicyAndReceipt {
  correlationId: string
  simulationDigest: string | null
  changesetId: string | null
  approvalId: string | null
  decision: PolicyReceiptDecision
  actorDid: string | null
  auditHash: string | null
  containmentState: ContainmentState
  tenantId?: string | null
  tool?: string | null
  recordedAt?: string | null
}

/**
 * Draft 2020-12 JSON Schema mirrored in Sentinel (`connectors/sdk/policy_receipt.ts`)
 * and Arelis (`src/schemas/policy_receipt.py`).
 */
export const POLICY_RECEIPT_JSON_SCHEMA = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'PolicyAndReceipt',
  type: 'object',
  additionalProperties: false,
  required: [
    'correlationId',
    'simulationDigest',
    'changesetId',
    'approvalId',
    'decision',
    'actorDid',
    'auditHash',
    'containmentState',
  ],
  properties: {
    correlationId: { type: 'string', minLength: 1, maxLength: 128 },
    simulationDigest: { type: ['string', 'null'], maxLength: 128 },
    changesetId: { type: ['string', 'null'], maxLength: 128 },
    approvalId: { type: ['string', 'null'], maxLength: 128 },
    decision: {
      type: 'string',
      enum: ['PENDING', 'APPROVED', 'DENIED', 'EXPIRED', 'CONTAINED', 'CONSUMED', 'EXECUTED'],
    },
    actorDid: { type: ['string', 'null'], maxLength: 256 },
    auditHash: { type: ['string', 'null'], maxLength: 128 },
    containmentState: {
      type: 'string',
      enum: ['NORMAL', 'CONTAINED', 'QUARANTINED', 'KILL_SWITCH_ACTIVE'],
    },
    tenantId: { type: ['string', 'null'], maxLength: 128 },
    tool: { type: ['string', 'null'], maxLength: 128 },
    recordedAt: { type: ['string', 'null'] },
  },
} as const
