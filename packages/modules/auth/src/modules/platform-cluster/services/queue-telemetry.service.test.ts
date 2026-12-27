import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiClient } from '@serafort/platform-core'
import queueTelemetryService from './queue-telemetry.service'
import { queueSeverity, type QueueSummary } from '../types/queue.types'

vi.mock('@serafort/platform-core', async () => {
  const actual = await vi.importActual('@serafort/platform-core')
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  }
})

const createMockResponse = (data: any) => ({
  data,
  status: 200,
  statusText: 'OK',
  ok: true,
  headers: new Headers(),
  config: {} as any,
})

describe('queueSeverity', () => {
  const base: QueueSummary = {
    name: 'email-otp',
    description: 'Email one-time passcodes',
    featureFlag: null,
    workerEnabled: true,
    reachable: true,
    paused: false,
    counts: { waiting: 0, active: 0, completed: 10, failed: 0, delayed: 0, paused: 0 },
    error: null,
  }

  it('is healthy when nothing is waiting or failed', () => {
    expect(queueSeverity(base)).toBe('healthy')
  })

  it('is an error when a job has failed', () => {
    expect(queueSeverity({ ...base, counts: { ...base.counts!, failed: 1 } })).toBe('error')
  })

  it('is an error when the queue cannot be reached', () => {
    expect(queueSeverity({ ...base, reachable: false, counts: null })).toBe('error')
  })

  it('is a warning on a backlog behind a running worker', () => {
    expect(queueSeverity({ ...base, counts: { ...base.counts!, waiting: 5 } })).toBe('warning')
  })

  it('is a warning when the queue is paused', () => {
    expect(queueSeverity({ ...base, paused: true })).toBe('warning')
  })

  it('is idle — not a warning — when a backlog sits behind a disabled worker', () => {
    // A dark subsystem's queue still accepts jobs and nothing drains it. That
    // is the configured state; flagging it would make every feature-flagged
    // subsystem look broken and train operators to ignore this column.
    expect(
      queueSeverity({
        ...base,
        workerEnabled: false,
        featureFlag: 'scim',
        counts: { ...base.counts!, waiting: 250 },
      }),
    ).toBe('idle')
  })

  it('still reports failures on a disabled worker', () => {
    // A failure predates the worker being switched off, or came from a manual
    // dispatch. Either way it is real and must not be hidden by the idle rule.
    expect(
      queueSeverity({
        ...base,
        workerEnabled: false,
        counts: { ...base.counts!, failed: 3, waiting: 10 },
      }),
    ).toBe('error')
  })
})
