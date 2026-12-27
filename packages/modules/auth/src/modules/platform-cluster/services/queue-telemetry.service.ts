import { apiClient, FetchResponse, ENDPOINTS } from '@serafort/platform-core'
import type {
  QueueTelemetryResponse,
  QueueJobsResponse,
  QueueJobState,
  QueueRetryJobResponse,
  QueueRetryFailedResponse,
} from '../types/queue.types'

/**
 * BullMQ queue telemetry.
 *
 * Like the audit chain, every route here is platform-scoped on the backend and
 * answers 403 `E_PLATFORM_SCOPE_REQUIRED` to a tenant-scoped admin — queues are
 * shared infrastructure carrying cross-tenant payloads.
 *
 * Note there is no "job detail" call: the backend never returns `job.data`,
 * because queue payloads hold recipient addresses, phone numbers and one-time
 * codes. What comes back is enough to diagnose a failure and nothing more.
 */
const queueTelemetryService = {
}

export default queueTelemetryService
