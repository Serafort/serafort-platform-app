import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import auditChainService from '../services/audit-chain.service'
import type {
  AuditChainStatus,
  AuditChainCheckpointPage,
  AuditChainVerifyRequest,
  AuditChainVerifyResult,
  BlockchainAnchorPage,
  BlockchainAnchorState,
  BlockchainAnchorType,
} from '../types/auditChain.types'

export const AUDIT_CHAIN_KEYS = {
  all: ['admin', 'audit-chain'] as const,
  status: () => [...AUDIT_CHAIN_KEYS.all, 'status'] as const,
  checkpoints: (params?: Record<string, unknown>) =>
    [...AUDIT_CHAIN_KEYS.all, 'checkpoints', params] as const,
  anchors: (params?: Record<string, unknown>) =>
    [...AUDIT_CHAIN_KEYS.all, 'anchors', params] as const,
}
