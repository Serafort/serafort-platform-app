import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiClient } from '@serafort/platform-core'
import complianceService from './compliance.service'
import {
  CONSENT_PURPOSES,
  ERASURE_CONFIRMATION_PHRASE,
  canSubmitErasure,
} from '../types/compliance.types'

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

describe('CONSENT_PURPOSES', () => {
  it('matches the union the backend validator accepts', () => {
    // `UserConsent.purpose` is a fixed union and `updateConsentValidator`
    // enforces it. Offering a purpose outside this list would render a toggle
    // whose every use is rejected.
    expect([...CONSENT_PURPOSES]).toEqual([
      'marketing',
      'analytics',
      'data_sharing',
      'newsletter',
    ])
  })
})

describe('canSubmitErasure', () => {
  const valid = {
    confirmationPhrase: ERASURE_CONFIRMATION_PHRASE,
    password: 'secret',
    acknowledged: true,
  }

  it('accepts only when all three are satisfied', () => {
    expect(canSubmitErasure(valid)).toBe(true)
  })

  it('requires the typed phrase', () => {
    // The phrase proves intent: a stray click or an autofilled form cannot
    // produce it.
    expect(canSubmitErasure({ ...valid, confirmationPhrase: '' })).toBe(false)
    expect(canSubmitErasure({ ...valid, confirmationPhrase: 'delete my data' })).toBe(false)
    expect(canSubmitErasure({ ...valid, confirmationPhrase: 'DELETE MY DATA PLEASE' })).toBe(false)
  })

  it('tolerates surrounding whitespace in the phrase', () => {
    // A trailing space from a copy-paste is not a different intent.
    expect(canSubmitErasure({ ...valid, confirmationPhrase: '  DELETE MY DATA  ' })).toBe(true)
  })

  it('requires the password', () => {
    // The password proves identity. The phrase alone would let anyone at an
    // unlocked screen destroy the account.
    expect(canSubmitErasure({ ...valid, password: '' })).toBe(false)
  })

  it('requires the acknowledgement', () => {
    expect(canSubmitErasure({ ...valid, acknowledged: false })).toBe(false)
  })
})
