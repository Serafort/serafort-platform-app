import { describe, it, expect } from 'vitest'
import { createBasePlatformStore } from '../createBasePlatformStore'

describe('createBasePlatformStore', () => {
  it('exposes only the 6 generic slices without auth, guest, profile, or widgetStudio state', () => {
    const store = createBasePlatformStore({ persist: false })
    const state = store.getState() as Record<string, unknown>

    // Generic slices present
    expect(state.settings).toBeDefined()
    expect(state.preferences).toBeDefined()
    expect(state.notifications).toBeDefined()
    expect(typeof state.isOnline).toBe('boolean')
    expect(state.offlineQueue).toBeDefined()
    expect(state.navItems).toBeDefined()

    // App-specific slices absent
    expect('user' in state).toBe(false)
    expect('isAuthenticated' in state).toBe(false)
    expect('guestSession' in state).toBe(false)
    expect('profiles' in state).toBe(false)
    expect('widgetDrafts' in state).toBe(false)
  })

  it('supports composing custom host-app extraSlices', () => {
    const store = createBasePlatformStore({
      persist: false,
      extraSlices: (set) => ({
        tenantTag: 'sentinel',
        setTenantTag: (tag: string) => set({ tenantTag: tag }),
      }),
    })
    expect(store.getState().tenantTag).toBe('sentinel')
    store.getState().setTenantTag('arelis')
    expect(store.getState().tenantTag).toBe('arelis')
  })
})
