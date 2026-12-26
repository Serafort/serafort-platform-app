import { describe, it, expect } from 'vitest'
import type { Breadcrumb, ErrorEvent } from '@sentry/react'
import {
  scrubUrl,
  scrubBreadcrumb,
  scrubEvent,
  scrubTransaction,
  type TransactionEvent,
} from './sentryScrub'

describe('scrubUrl', () => {
  it('removes a lone token and drops the dangling "?"', () => {
    expect(scrubUrl('https://app.example.com/auth/verify-email?token=abc123')).toBe(
      'https://app.example.com/auth/verify-email',
    )
  })

  it('removes token and signature but keeps other params byte-for-byte', () => {
    expect(
      scrubUrl('https://app.example.com/auth/reset-password?a=1&token=abc&b=x%20y&signature=s&c='),
    ).toBe('https://app.example.com/auth/reset-password?a=1&b=x%20y&c=')
  })

  it('keeps the fragment', () => {
    expect(scrubUrl('https://app.example.com/p?token=abc&a=1#section')).toBe(
      'https://app.example.com/p?a=1#section',
    )
    expect(scrubUrl('/p?token=abc#section')).toBe('/p#section')
  })

  it('handles relative URLs', () => {
    expect(scrubUrl('/auth/verify-email?token=abc')).toBe('/auth/verify-email')
    expect(scrubUrl('?token=abc&x=1')).toBe('?x=1')
  })

  it('matches keys case-insensitively and percent-encoded', () => {
    expect(scrubUrl('/p?TOKEN=abc&%74oken=def&keep=1')).toBe('/p?keep=1')
  })

  it('does not touch params that merely contain the word', () => {
    expect(scrubUrl('/p?tokenizer=1&mytoken=2')).toBe('/p?tokenizer=1&mytoken=2')
  })

  it('returns URLs without a query, malformed input and non-strings unchanged without throwing', () => {
    expect(scrubUrl('https://app.example.com/path')).toBe('https://app.example.com/path')
    expect(scrubUrl('ht!tp://%%% not a url')).toBe('ht!tp://%%% not a url')
    expect(scrubUrl('http://[bad/p?x=%E0%A4%A')).toBe('http://[bad/p?x=%E0%A4%A')
    expect(scrubUrl('')).toBe('')
    expect(scrubUrl(undefined)).toBeUndefined()
    expect(scrubUrl(null)).toBeNull()
    expect(() => scrubUrl('/p?%E0%A4%A=1&token=z')).not.toThrow()
    expect(scrubUrl('/p?%E0%A4%A=1&token=z')).toBe('/p?%E0%A4%A=1')
  })
})

describe('scrubBreadcrumb', () => {
  it('scrubs fetch/xhr url and navigation from/to', () => {
    const nav: Breadcrumb = {
      category: 'navigation',
      data: { from: '/a?token=1', to: '/auth/reset-password?token=2&x=1' },
    }
    expect(scrubBreadcrumb(nav).data).toEqual({ from: '/a', to: '/auth/reset-password?x=1' })

    const fetchCrumb: Breadcrumb = {
      category: 'fetch',
      data: { url: 'https://api.example.com/v1/x?signature=s', status_code: 200 },
    }
    expect(scrubBreadcrumb(fetchCrumb).data).toEqual({
      url: 'https://api.example.com/v1/x',
      status_code: 200,
    })
  })

  it('tolerates breadcrumbs without data', () => {
    expect(scrubBreadcrumb({ message: 'hi' })).toEqual({ message: 'hi' })
  })
})

describe('scrubEvent', () => {
  it('scrubs request url, query_string, referer, transaction and breadcrumbs', () => {
    const event = {
      request: {
        url: 'https://app.example.com/auth/verify-email?token=abc',
        query_string: 'token=abc&x=1',
        headers: { Referer: 'https://app.example.com/auth/reset-password?token=abc', Accept: '*/*' },
      },
      transaction: '/auth/reset-password?token=abc',
      breadcrumbs: [{ category: 'navigation', data: { to: '/x?token=abc' } }],
    } as unknown as ErrorEvent

    const out = scrubEvent(event)
    expect(out.request?.url).toBe('https://app.example.com/auth/verify-email')
    expect(out.request?.query_string).toBe('x=1')
    expect(out.request?.headers).toEqual({
      Referer: 'https://app.example.com/auth/reset-password',
      Accept: '*/*',
    })
    expect(out.transaction).toBe('/auth/reset-password')
    expect(out.breadcrumbs?.[0].data).toEqual({ to: '/x' })
    expect(JSON.stringify(out)).not.toContain('abc')
  })

  it('tolerates an event with no request', () => {
    const event = { message: 'boom' } as unknown as ErrorEvent
    expect(scrubEvent(event)).toEqual({ message: 'boom' })
  })
})

describe('scrubTransaction', () => {
  it('scrubs request, name and span urls', () => {
    const event = {
      type: 'transaction',
      transaction: '/auth/reset-password?token=abc',
      request: { url: 'https://app.example.com/auth/reset-password?token=abc' },
      spans: [
        { description: 'GET /v1/x?signature=s', data: { 'http.url': 'https://api/x?token=t' } },
      ],
    } as unknown as TransactionEvent

    const out = scrubTransaction(event)
    expect(JSON.stringify(out)).not.toMatch(/token=|signature=/)
  })
})
