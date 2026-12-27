import { apiClient } from '@serafort/platform-store'

/** The API's origin: the configured base URL, or this page's own when the API is served same-origin. */
export function apiBaseUrl(): string {
  return apiClient.baseURL || (typeof window === 'undefined' ? '' : window.location.origin)
}
