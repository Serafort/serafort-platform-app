import { describe, it, expect } from 'vitest'
import { UNIMPLEMENTED_PATHS } from '@serafort/shared-types'
import { AuthModule } from '../index'

/**
 * A menu entry that leads to a screen with no route is a link to a 404. Screens whose backend routes are
 * gone are parked and listed in UNIMPLEMENTED_PATHS; the module must not advertise them.
 */
describe('AuthModule navigation', () => {
  it('has no menu entry for a screen that is not routed', () => {
    const dead = (AuthModule.navItems ?? [])
      .filter((item) => item.path && item.path in UNIMPLEMENTED_PATHS)
      .map((item) => `${item.id} -> ${item.path}`)
    expect(dead).toEqual([])
  })

  it('has no search entry for a screen that is not routed', () => {
    const dead = (AuthModule.searchItems ?? [])
      .filter((item) => item.url && item.url in UNIMPLEMENTED_PATHS)
      .map((item) => `${item.id} -> ${item.url}`)
    expect(dead).toEqual([])
  })

  it('still offers the account overview, where every sign-in lands', () => {
    expect((AuthModule.navItems ?? []).some((item) => item.id === 'auth-account-overview')).toBe(
      true,
    )
  })
})
