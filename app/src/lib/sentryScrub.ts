/**
 * Sentry payload scrubbing.
 *
 * Emailed verify-email / reset-password links carry a one-time `token` (and
 * deprecated signed links a `signature`) in the query string. Sentry records
 * the page URL on every event, breadcrumb and transaction, so those values
 * must be removed before anything leaves the browser.
 *
 * Pure functions with no Sentry runtime dependency apart from types, so they
 * are unit-testable in isolation.
 */
import type { Breadcrumb, BrowserOptions, ErrorEvent } from '@sentry/react'

export type TransactionEvent = Parameters<NonNullable<BrowserOptions['beforeSendTransaction']>>[0]

/** Query parameters that are credentials and must never reach telemetry. */
export const SENSITIVE_QUERY_PARAMS: readonly string[] = ['token', 'signature']

const isSensitiveKey = (rawKey: string): boolean => {
  let key = rawKey
  try {
    key = decodeURIComponent(rawKey)
  } catch {
    // Undecodable key: compare it as written.
  }
  return SENSITIVE_QUERY_PARAMS.includes(key.toLowerCase())
}

const scrubQueryString = (query: string): string =>
  query
    .split('&')
    .filter((pair) => pair !== '' && !isSensitiveKey(pair.split('=')[0]))
    .join('&')

/**
 * Remove `token` / `signature` query parameters from a URL string. Absolute
 * and relative URLs and fragments are supported; every other parameter is kept
 * byte-for-byte (no re-encoding or reordering). Anything that is not a string,
 * or has nothing to remove, is returned unchanged. Never throws.
 */
export function scrubUrl<T>(url: T): T | string {
  if (typeof url !== 'string' || url === '') return url

  const hashIndex = url.indexOf('#')
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex)
  const hash = hashIndex === -1 ? '' : url.slice(hashIndex)

  const queryIndex = beforeHash.indexOf('?')
  if (queryIndex === -1) return url

  const base = beforeHash.slice(0, queryIndex)
  const query = beforeHash.slice(queryIndex + 1)
  const scrubbed = scrubQueryString(query)
  if (scrubbed === query) return url

  return `${base}${scrubbed ? `?${scrubbed}` : ''}${hash}`
}

const scrubRecordUrls = (
  data: Record<string, unknown> | undefined,
  keys: readonly string[],
): void => {
  if (!data) return
  for (const key of keys) {
    if (typeof data[key] === 'string') data[key] = scrubUrl(data[key])
  }
}

/** `beforeBreadcrumb`: scrubs fetch/xhr (`url`) and navigation (`from`/`to`) breadcrumbs. */
export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  scrubRecordUrls(breadcrumb.data, ['url', 'from', 'to'])
  return breadcrumb
}

const scrubRequest = (request: ErrorEvent['request'] | TransactionEvent['request']): void => {
  if (!request) return
  if (typeof request.url === 'string') request.url = scrubUrl(request.url)
  if (typeof request.query_string === 'string') {
    request.query_string = scrubQueryString(request.query_string.replace(/^\?/, ''))
  }
  const headers = request.headers as Record<string, string> | undefined
  if (headers) {
    for (const name of Object.keys(headers)) {
      if (name.toLowerCase() === 'referer') headers[name] = scrubUrl(headers[name]) as string
    }
  }
}

/** `beforeSend`: scrubs the request URL, transaction name and recorded breadcrumbs. */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  scrubRequest(event.request)
  if (typeof event.transaction === 'string') event.transaction = scrubUrl(event.transaction)
  event.breadcrumbs?.forEach(scrubBreadcrumb)
  return event
}

/** `beforeSendTransaction`: tracing transactions and their spans carry the page URL too. */
export function scrubTransaction(event: TransactionEvent): TransactionEvent {
  scrubRequest(event.request)
  if (typeof event.transaction === 'string') event.transaction = scrubUrl(event.transaction)
  event.breadcrumbs?.forEach(scrubBreadcrumb)
  event.spans?.forEach((span) => {
    if (typeof span.description === 'string') span.description = scrubUrl(span.description)
    scrubRecordUrls(span.data, ['url', 'http.url', 'http.query', 'url.full'])
  })
  scrubRecordUrls(event.contexts?.trace?.data, ['url', 'http.url', 'url.full'])
  return event
}
