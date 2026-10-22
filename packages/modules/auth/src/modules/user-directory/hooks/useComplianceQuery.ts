import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import complianceService from '../services/compliance.service'
import type {
  ConsentStatus,
  ErasureRequestPayload,
  ErasureRequestResponse,
  ProcessingActivitiesResponse,
  RetentionReport,
  UpdateConsentPayload,
  UserConsent,
} from '../types/compliance.types'

export const COMPLIANCE_KEYS = {
  all: ['gdpr'] as const,
  consents: () => [...COMPLIANCE_KEYS.all, 'consents'] as const,
  consentStatus: () => [...COMPLIANCE_KEYS.all, 'consent-status'] as const,
  processingActivities: () => [...COMPLIANCE_KEYS.all, 'processing-activities'] as const,
  retentionReport: () => [...COMPLIANCE_KEYS.all, 'retention-report'] as const,
}
