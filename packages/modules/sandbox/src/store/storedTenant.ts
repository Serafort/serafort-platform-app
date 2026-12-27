/**
 * What survives a page reload of a sandbox visit: when the tenant dies and what it is called, so the
 * countdown banner can come back. No token, no key, no identifier of the visitor; the session itself lives
 * in the HttpOnly refresh cookie, and the agent key is deliberately memory-only.
 */
export interface SandboxTenantInfo {
  /** ISO-8601: when the purge job deletes the tenant. */
  expiresAt: string
  organizationName: string
}

const STORAGE_KEY = 'serafort.sandbox.tenant'

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export function saveTenantInfo(info: SandboxTenantInfo): void {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(info))
  } catch {
    /* storage full or blocked: the banner just will not survive a reload */
  }
}

/** The stored tenant, or null when none, malformed, or already past its expiry (which is then forgotten). */
export function loadTenantInfo(now: number = Date.now()): SandboxTenantInfo | null {
  try {
    const raw = storage()?.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SandboxTenantInfo>
    if (typeof parsed.expiresAt !== 'string' || typeof parsed.organizationName !== 'string') {
      clearTenantInfo()
      return null
    }
    if (!(Date.parse(parsed.expiresAt) > now)) {
      clearTenantInfo()
      return null
    }
    return { expiresAt: parsed.expiresAt, organizationName: parsed.organizationName }
  } catch {
    return null
  }
}

export function clearTenantInfo(): void {
  try {
    storage()?.removeItem(STORAGE_KEY)
  } catch {
    /* nothing to do */
  }
}
