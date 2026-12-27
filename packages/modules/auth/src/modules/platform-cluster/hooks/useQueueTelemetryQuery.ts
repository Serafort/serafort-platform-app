import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import queueTelemetryService from '../services/queue-telemetry.service'
import type {
  QueueTelemetryResponse,
  QueueJobsResponse,
  QueueJobState,
  QueueRetryJobResponse,
  QueueRetryFailedResponse,
} from '../types/queue.types'

export const QUEUE_TELEMETRY_KEYS = {
  all: ['admin', 'queues'] as const,
  index: () => [...QUEUE_TELEMETRY_KEYS.all, 'index'] as const,
  jobs: (queue: string, state: QueueJobState) =>
    [...QUEUE_TELEMETRY_KEYS.all, queue, 'jobs', state] as const,
}
