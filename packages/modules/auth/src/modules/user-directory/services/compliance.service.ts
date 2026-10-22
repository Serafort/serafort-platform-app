import { apiClient, FetchResponse, ENDPOINTS } from '@serafort/platform-core'
import type {
  ConsentStatus,
  ErasureRequestPayload,
  ErasureRequestResponse,
  ProcessingActivitiesResponse,
  RetentionReport,
  UpdateConsentPayload,
  UserConsent,
} from '../types/compliance.types'

/**
 * GDPR self-service and compliance reporting.
 *
 * Split out from `user.service` because these are the data-subject rights
 * endpoints rather than profile management, and because two of them are
 * destructive or evidentiary and warrant being findable in one place.
 */
const complianceService = {
}

export default complianceService
