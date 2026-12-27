import { describe, it, expect } from 'vitest'
import en from '../en.json'
import fr from '../fr.json'
import ar from '../ar.json'

function collectLeafKeys(obj: unknown, prefix = ''): string[] {
  if (obj === null || typeof obj !== 'object') {
    return prefix ? [prefix] : []
  }

  if (Array.isArray(obj)) {
    return obj.flatMap((item, index) => collectLeafKeys(item, `${prefix}[${index}]`))
  }

  const record = obj as Record<string, unknown>
  return Object.keys(record)
    .sort()
    .flatMap((key) => {
      const next = prefix ? `${prefix}.${key}` : key
      return collectLeafKeys(record[key], next)
    })
}

const FORBIDDEN_TOP_LEVEL_KEYS = [
  'auth',
  'general',
  'monitoring_dashboard',
  'email_test',
  'security_health',
]

describe('Landing i18n dictionary parity', () => {
  it('excludes leaked auth/module subtrees from all landing dictionaries', () => {
    for (const [locale, dict] of [
      ['en', en],
      ['fr', fr],
      ['ar', ar],
    ] as const) {
      for (const forbidden of FORBIDDEN_TOP_LEVEL_KEYS) {
        expect(forbidden in dict, `${locale}.json must not contain "${forbidden}"`).toBe(false)
      }
    }
  })

  it('maintains 100% recursive leaf-key parity across en, fr, and ar', () => {
    const enKeys = collectLeafKeys(en)
    const frKeys = collectLeafKeys(fr)
    const arKeys = collectLeafKeys(ar)

    const enSet = new Set(enKeys)
    const frSet = new Set(frKeys)
    const arSet = new Set(arKeys)

    const missingInFr = enKeys.filter((k) => !frSet.has(k))
    const extraInFr = frKeys.filter((k) => !enSet.has(k))
    const missingInAr = enKeys.filter((k) => !arSet.has(k))
    const extraInAr = arKeys.filter((k) => !enSet.has(k))

    expect({ missingInFr, extraInFr, missingInAr, extraInAr }).toEqual({
      missingInFr: [],
      extraInFr: [],
      missingInAr: [],
      extraInAr: [],
    })
  })
})
