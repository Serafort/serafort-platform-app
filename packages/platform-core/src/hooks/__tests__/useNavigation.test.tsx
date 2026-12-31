// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useNavigationMenu } from '../useNavigation'
import type { NavItemConfig } from '@serafort/shared-types'

const testNavItems: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    variant: ['vertical', 'horizontal'],
    order: 10,
  },
  {
    id: 'admin-users',
    label: 'User Directory',
    path: '/admin/users',
    roles: ['admin'],
    variant: ['vertical', 'horizontal'],
    order: 20,
  },
  {
    id: 'guest-signin',
    label: 'Sign In',
    path: '/auth/signin',
    guestOnly: true,
    variant: ['vertical', 'horizontal'],
    order: 30,
  },
  {
    id: 'public-home',
    label: 'Home',
    path: '/',
    variant: ['public'],
    order: 5,
  },
]

const { mockStore, mockApiGet } = vi.hoisted(() => {
  let currentState: any = {
    navItems: [],
    user: null,
    isAuthenticated: false,
    isAdmin: false,
  }
  const fn: any = vi.fn((selector: any) => {
    const state = fn.getState()
    return selector ? selector(state) : state
  })
  fn.getState = () => currentState
  fn.setState = (val: any) => {
    currentState = { ...currentState, ...val }
  }
  return { mockStore: fn, mockApiGet: vi.fn() }
})

vi.mock('@serafort/platform-store', () => ({
  useAppStore: mockStore,
  apiClient: { get: mockApiGet },
}))

const createQueryWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('useNavigationMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockStore.setState({
      navItems: testNavItems,
      user: null,
      isAuthenticated: false,
      isAdmin: false,
    })
  })

  it('admin variant resolves items marked with vertical variant for admin users', () => {
    mockStore.setState({
      user: { id: '1', role: 'admin', roles: ['admin'] },
      isAuthenticated: true,
      isAdmin: true,
    })

    const { result } = renderHook(() => useNavigationMenu('admin'))
    const ids = result.current.map((item) => item.id)

    expect(ids).toContain('dashboard')
    expect(ids).toContain('admin-users')
    expect(ids).not.toContain('guest-signin') // guestOnly should be filtered out
    expect(ids).not.toContain('public-home') // public variant only
  })

  it('vertical variant hides admin-only items when user is not admin', () => {
    mockStore.setState({
      user: { id: '2', role: 'user', roles: ['user'] },
      isAuthenticated: true,
      isAdmin: false,
    })

    const { result } = renderHook(() => useNavigationMenu('vertical'))
    const ids = result.current.map((item) => item.id)

    expect(ids).toContain('dashboard')
    expect(ids).not.toContain('admin-users')
    expect(ids).not.toContain('guest-signin')
  })

  it('guest-only items appear for unauthenticated visitors in vertical variant', () => {
    mockStore.setState({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
    })

    const { result } = renderHook(() => useNavigationMenu('vertical'))
    const ids = result.current.map((item) => item.id)

    expect(ids).toContain('dashboard')
    expect(ids).toContain('guest-signin')
    expect(ids).not.toContain('admin-users')
  })

  it('platform owner sees platformOnly and requiredFeature items without fetching entitlements', () => {
    mockStore.setState({
      navItems: [
        ...testNavItems,
        {
          id: 'saml-settings',
          label: 'SAML SSO',
          path: '/admin/sso/saml',
          variant: ['admin'],
          requiredFeature: 'allow_saml_sso',
          order: 40,
        },
        {
          id: 'scim-settings',
          label: 'SCIM',
          path: '/admin/scim',
          variant: ['admin'],
          requiredFeature: 'allow_scim',
          order: 50,
        },
        {
          id: 'platform-modules',
          label: 'Module Management',
          path: '/admin/modules',
          variant: ['admin'],
          platformOnly: true,
          order: 60,
        },
      ],
      user: { id: '0', role: 'super_admin', roles: ['super_admin'] },
      isAuthenticated: true,
      isAdmin: true,
    })

    const { result } = renderHook(() => useNavigationMenu('admin'), {
      wrapper: createQueryWrapper(),
    })
    const ids = result.current.map((item) => item.id)

    expect(ids).toContain('saml-settings')
    expect(ids).toContain('scim-settings')
    expect(ids).toContain('platform-modules')
    expect(mockApiGet).not.toHaveBeenCalled()
  })

  it('tenant admin on Free plan hides requiredFeature and platformOnly items', async () => {
    mockApiGet.mockResolvedValue({
      data: {
        is_platform_owner: false,
        features: { allow_saml_sso: false, allow_scim: false },
      },
    })
    mockStore.setState({
      navItems: [
        ...testNavItems,
        {
          id: 'saml-settings',
          label: 'SAML SSO',
          path: '/admin/sso/saml',
          variant: ['admin'],
          requiredFeature: 'allow_saml_sso',
          order: 40,
        },
        {
          id: 'scim-settings',
          label: 'SCIM',
          path: '/admin/scim',
          variant: ['admin'],
          requiredFeature: 'allow_scim',
          order: 50,
        },
        {
          id: 'platform-modules',
          label: 'Module Management',
          path: '/admin/modules',
          variant: ['admin'],
          platformOnly: true,
          order: 60,
        },
      ],
      user: { id: '10', role: 'admin', roles: ['admin'], organizationId: 'org-free' },
      isAuthenticated: true,
      isAdmin: true,
    })

    const { result } = renderHook(() => useNavigationMenu('admin'), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/api/v1/billing/entitlements')
    })

    const ids = result.current.map((item) => item.id)
    expect(ids).toContain('dashboard')
    expect(ids).toContain('admin-users')
    expect(ids).not.toContain('saml-settings')
    expect(ids).not.toContain('scim-settings')
    expect(ids).not.toContain('platform-modules')
  })

  it('tenant admin on Pro plan sees allow_saml_sso items and hides allow_scim and platformOnly items', async () => {
    mockApiGet.mockResolvedValue({
      data: {
        is_platform_owner: false,
        features: { allow_saml_sso: true, allow_scim: false },
      },
    })
    mockStore.setState({
      navItems: [
        ...testNavItems,
        {
          id: 'saml-settings',
          label: 'SAML SSO',
          path: '/admin/sso/saml',
          variant: ['admin'],
          requiredFeature: 'allow_saml_sso',
          order: 40,
        },
        {
          id: 'scim-settings',
          label: 'SCIM',
          path: '/admin/scim',
          variant: ['admin'],
          requiredFeature: 'allow_scim',
          order: 50,
        },
        {
          id: 'platform-modules',
          label: 'Module Management',
          path: '/admin/modules',
          variant: ['admin'],
          platformOnly: true,
          order: 60,
        },
      ],
      user: { id: '11', role: 'admin', roles: ['admin'], organizationId: 'org-pro' },
      isAuthenticated: true,
      isAdmin: true,
    })

    const { result } = renderHook(() => useNavigationMenu('admin'), {
      wrapper: createQueryWrapper(),
    })

    await waitFor(() => {
      expect(result.current.map((item) => item.id)).toContain('saml-settings')
    })

    const ids = result.current.map((item) => item.id)
    expect(ids).toContain('saml-settings')
    expect(ids).not.toContain('scim-settings')
    expect(ids).not.toContain('platform-modules')
  })
})
