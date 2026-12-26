// @vitest-environment jsdom
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAppStore } from '@serafort/platform-store'

/**
 * The admin screens that sit on a plain `/api/v1` list. Each one runs its real hook and service against an
 * `apiClient` that answers with the shape the backend really sends (captured from the running API: a Lucid
 * paginator is `{ meta: { total, per_page, current_page, last_page }, data: [...] }` with camelCase rows).
 */
const api = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('@serafort/platform-core', async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>()
  return { ...original, apiClient: api }
})

import AlertTriageQueue from '../modules/platform-cluster/screens/monitoring/AlertTriageQueue'
import AnomalyDashboard from '../modules/platform-cluster/screens/monitoring/AnomalyDashboard'
import AdminSessionsOverview from '../modules/platform-cluster/screens/monitoring/AdminSessionsOverview'
import UserList from '../modules/user-directory/screens/admin/users/UserList'
import OrganizationListDashboard from '../modules/user-directory/screens/admin/organizations/OrganizationListDashboard'
import RoleList from '../modules/authorization-engine/screens/roles/RoleList'
import PermissionRegistry from '../modules/authorization-engine/screens/roles/PermissionRegistry'
import SCIMConfiguration from '../modules/identity-broker/screens/provisioning/SCIMConfiguration'
import { AdminCollectionTable } from '../modules/authentication-core/components/shared/admin'

const ok = <T,>(data: T) => ({ data, status: 200, ok: true })
const meta = (total: number, lastPage = 1) => ({
  total,
  per_page: 20,
  current_page: 1,
  last_page: lastPage,
})

const renderScreen = (ui: React.ReactElement) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

/** Answer `apiClient.get` by URL prefix. */
const answer = (routes: Record<string, unknown>) => {
  api.get.mockImplementation(async (url: string) => {
    const hit = Object.keys(routes).find((prefix) => url.startsWith(prefix))
    if (!hit) throw new Error(`unexpected GET ${url}`)
    const value = routes[hit]
    if (value instanceof Error) throw value
    return ok(value)
  })
}

describe('admin screens on /api/v1', () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset())
  })
  afterEach(() => cleanup())

  describe('AdminCollectionTable', () => {
    const columns = [{ key: 'name', header: 'Name', render: (row: { name: string }) => row.name }]

    it('shows the rows', () => {
      render(
        <AdminCollectionTable
          ariaLabel='things'
          rows={[{ name: 'alpha' }, { name: 'beta' }]}
          columns={columns}
          getRowId={(row) => row.name}
          emptyTitle='none'
        />,
      )
      expect(screen.getByText('alpha')).toBeTruthy()
      expect(screen.getByText('beta')).toBeTruthy()
    })

    it('says so when empty, and an error is not shown as empty', () => {
      const { rerender } = render(
        <AdminCollectionTable
          ariaLabel='things'
          rows={[]}
          columns={columns}
          getRowId={(row: { name: string }) => row.name}
          emptyTitle='Nothing here'
        />,
      )
      expect(screen.getByText('Nothing here')).toBeTruthy()

      rerender(
        <AdminCollectionTable
          ariaLabel='things'
          rows={[]}
          columns={columns}
          getRowId={(row: { name: string }) => row.name}
          emptyTitle='Nothing here'
          error={new Error('boom')}
        />,
      )
      expect(screen.queryByText('Nothing here')).toBeNull()
      expect(screen.getByRole('alert')).toBeTruthy()
    })
  })

  describe('AlertTriageQueue', () => {
    const alert = (overrides: Record<string, unknown>) => ({
      id: 'a1',
      title: 'Brute force',
      description: 'Many failed sign-ins',
      severity: 'high',
      status: 'open',
      category: 'SYSTEM',
      sourceModule: 'IdentityDefense',
      sourceDetector: 'HeuristicEngine',
      sourceEventType: 'LOGIN_FAILURE_THRESHOLD',
      anomalyId: null,
      createdAt: '2026-10-20T13:05:00.283+00:00',
      acknowledgedBy: null,
      ...overrides,
    })

    it('lists alerts, highest severity first, and dismisses one', async () => {
      answer({
        '/api/v1/admin/security/alerts': {
          meta: meta(2),
          data: [
            alert({ id: 'low', title: 'Minor thing', severity: 'low' }),
            alert({ id: 'crit', title: 'Critical thing', severity: 'critical' }),
          ],
        },
      })
      api.patch.mockResolvedValue(ok({ id: 'crit', status: 'suppressed' }))

      renderScreen(<AlertTriageQueue />)

      const first = await screen.findByText('Critical thing')
      const second = screen.getByText('Minor thing')
      expect(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

      fireEvent.click(screen.getAllByRole('button', { name: /dismiss/i })[0])
      await waitFor(() =>
        expect(api.patch).toHaveBeenCalledWith('/api/v1/admin/security/alerts/crit/dismiss'),
      )
    })

    it('offers no action on an alert that is already suppressed', async () => {
      answer({
        '/api/v1/admin/security/alerts': { meta: meta(1), data: [alert({ status: 'suppressed' })] },
      })
      renderScreen(<AlertTriageQueue />)
      await screen.findByText('Brute force')
      expect(screen.queryByRole('button', { name: /dismiss/i })).toBeNull()
    })

    it('shows a failed load as an error, not as an empty queue', async () => {
      answer({ '/api/v1/admin/security/alerts': new Error('500') })
      renderScreen(<AlertTriageQueue />)
      expect(await screen.findByRole('alert')).toBeTruthy()
      expect(screen.queryByText(/all alerts triaged/i)).toBeNull()
    })
  })

  describe('AnomalyDashboard', () => {
    it('lists detections with their baseline and resolves one', async () => {
      answer({
        '/api/v1/admin/security/anomalies': {
          meta: meta(1),
          data: [
            {
              id: 'an1',
              type: 'BRUTE_FORCE',
              score: 72,
              status: 'detected',
              affectedIp: '38.75.182.81',
              observedMetric: 'current_minute_requests',
              observedValue: 850,
              baselineExpectedValue: 120,
              baselineExpectedRangeMin: 80,
              baselineExpectedRangeMax: 160,
              deviationPercent: 531.25,
              detectedAt: '2026-10-20T13:05:00.272+00:00',
              affectedUser: { id: 'u1', email: 'melinda@example.com' },
            },
          ],
        },
      })
      api.patch.mockResolvedValue(ok({ id: 'an1', status: 'resolved' }))

      renderScreen(<AnomalyDashboard />)

      expect(await screen.findByText('BRUTE_FORCE')).toBeTruthy()
      expect(screen.getByText('melinda@example.com')).toBeTruthy()
      expect(screen.getByText(/531\.3%/)).toBeTruthy()

      fireEvent.click(screen.getByRole('button', { name: /resolve/i }))
      await waitFor(() =>
        expect(api.patch).toHaveBeenCalledWith('/api/v1/admin/security/anomalies/an1/resolve'),
      )
    })
  })

  describe('AdminSessionsOverview', () => {
    it('lists sessions with who, from where, and whether they are live', async () => {
      answer({
        '/api/v1/admin/sessions': {
          meta: meta(2),
          data: [
            {
              id: 's1',
              userId: 'u1',
              ipAddress: '10.0.0.1',
              userAgent: 'Mozilla/5.0',
              city: 'Paris',
              country: 'France',
              loginAt: '2026-10-20T13:00:00.000+00:00',
              loginSuccessful: true,
              logoutAt: null,
              forceLogout: false,
              lastTouchedAt: '2026-10-20T13:10:00.000+00:00',
              user: { id: 'u1', email: 'admin@example.com', name: 'Admin User' },
            },
            {
              id: 's2',
              userId: 'u2',
              ipAddress: '10.0.0.2',
              userAgent: 'curl/8',
              loginAt: '2026-10-20T12:00:00.000+00:00',
              loginSuccessful: false,
              logoutAt: null,
              forceLogout: false,
              lastTouchedAt: null,
              user: { id: 'u2', email: 'other@example.com' },
            },
          ],
        },
      })
      renderScreen(<AdminSessionsOverview />)

      expect(await screen.findByText('admin@example.com')).toBeTruthy()
      expect(screen.getByText(/Paris/)).toBeTruthy()
      expect(screen.getByText('active')).toBeTruthy()
      expect(screen.getByText('failed')).toBeTruthy()
    })
  })

  /**
   * Ending a session is an administrative change, so the backend wants a fresh second factor. The screen prompts
   * for an authenticator code, never trusts its own memory over the server's answer, and says plainly when an
   * admin has no second factor to prompt for.
   */
  describe('AdminSessionsOverview revoke', () => {
    const ELEVATION_KEY = 'cap_auth_elevation_state'
    const challenge = (code: string, status = 403) =>
      Object.assign(new Error('forbidden'), { response: { status, data: { code } } })
    const live = {
      id: 's1',
      userId: 'u1',
      loginAt: '2026-10-20T13:00:00.000+00:00',
      loginSuccessful: true,
      logoutAt: null,
      forceLogout: false,
      lastTouchedAt: null,
      user: { id: 'u1', email: 'ada@example.com' },
    }
    const failed = {
      ...live,
      id: 's2',
      loginSuccessful: false,
      user: { id: 'u2', email: 'bob@example.com' },
    }
    const code = (value = '123456') => {
      const box = screen.getAllByRole('textbox')[0]
      fireEvent.paste(box, { clipboardData: { getData: () => value } })
    }
    const revokeButton = () => screen.getByRole('button', { name: /revoke session of/i })
    /** A browser that already holds an elevation: it believes it can skip the prompt. */
    const believesElevated = () =>
      sessionStorage.setItem(
        ELEVATION_KEY,
        JSON.stringify({ token: 'earlier', expiresAt: Date.now() + 10 * 60 * 1000 }),
      )

    beforeEach(() => {
      sessionStorage.clear()
      answer({ '/api/v1/admin/sessions': { meta: meta(2), data: [live, failed] } })
      api.post.mockResolvedValue(ok({ success: true, verified: true }))
    })

    it('offers Revoke only on a live session', async () => {
      renderScreen(<AdminSessionsOverview />)
      expect(await screen.findByText('ada@example.com')).toBeTruthy()
      expect(screen.getAllByRole('button', { name: /revoke session of/i })).toHaveLength(1)
    })

    it('asks for an authenticator code only, then revokes and refreshes the list', async () => {
      api.delete.mockResolvedValue(ok({ success: true, message: 'revoked' }))
      renderScreen(<AdminSessionsOverview />)
      await screen.findByText('ada@example.com')

      fireEvent.click(revokeButton())
      expect(await screen.findByText('Elevated Access Required')).toBeTruthy()
      // A passkey option would take the user's touch and then be refused: it does not promote the server session.
      expect(screen.queryByText(/passkey/i)).toBeNull()
      expect(screen.queryByRole('tab')).toBeNull()
      expect(api.delete).not.toHaveBeenCalled()

      const listCallsBefore = api.get.mock.calls.length
      code()
      await waitFor(() =>
        expect(api.post).toHaveBeenCalledWith('/api/v1/auth/mfa/totp/verify', { code: '123456' }),
      )
      await waitFor(() =>
        expect(api.delete).toHaveBeenCalledWith('/api/v1/admin/sessions/s1'),
      )
      expect(await screen.findByText(/session revoked/i)).toBeTruthy()
      await waitFor(() => expect(api.get.mock.calls.length).toBeGreaterThan(listCallsBefore))
    })

    it('does not revoke on a wrong code, and says so', async () => {
      api.post.mockRejectedValue(Object.assign(new Error('Invalid verification code.'), { status: 401 }))
      renderScreen(<AdminSessionsOverview />)
      await screen.findByText('ada@example.com')

      fireEvent.click(revokeButton())
      await screen.findByText('Elevated Access Required')
      code('000000')

      expect(await screen.findByText(/invalid verification code/i)).toBeTruthy()
      expect(api.delete).not.toHaveBeenCalled()
      expect(screen.getByText('Elevated Access Required')).toBeTruthy()
    })

    it('trusts the server over its own memory: a lapsed verification prompts and retries once', async () => {
      believesElevated()
      api.delete
        .mockRejectedValueOnce(challenge('MFA_REQUIRED'))
        .mockResolvedValueOnce(ok({ success: true, message: 'revoked' }))
      renderScreen(<AdminSessionsOverview />)
      await screen.findByText('ada@example.com')

      fireEvent.click(revokeButton())
      // It believed it was elevated, so it tried straight away; the server disagreed, and only then was the user asked.
      await waitFor(() => expect(api.delete).toHaveBeenCalledTimes(1))
      expect(await screen.findByText('Elevated Access Required')).toBeTruthy()

      code()
      await waitFor(() => expect(api.delete).toHaveBeenCalledTimes(2))
      expect(api.post).toHaveBeenCalledTimes(1)
      expect(await screen.findByText(/session revoked/i)).toBeTruthy()
    })

    it('does not loop when the server keeps asking: it tries twice and reports', async () => {
      believesElevated()
      api.delete.mockRejectedValue(challenge('MFA_REQUIRED'))
      renderScreen(<AdminSessionsOverview />)
      await screen.findByText('ada@example.com')

      fireEvent.click(revokeButton())
      await screen.findByText('Elevated Access Required')
      code()

      expect(await screen.findByText(/still asks for a fresh verification/i)).toBeTruthy()
      expect(api.delete).toHaveBeenCalledTimes(2)
    })

    it('tells an admin with no second factor to set one up instead of prompting', async () => {
      believesElevated()
      api.delete.mockRejectedValue(challenge('MFA_ENROLLMENT_REQUIRED'))
      renderScreen(<AdminSessionsOverview />)
      await screen.findByText('ada@example.com')

      fireEvent.click(revokeButton())

      expect(await screen.findByText(/set up an authenticator app/i)).toBeTruthy()
      expect(screen.queryByText('Elevated Access Required')).toBeNull()
      expect(api.delete).toHaveBeenCalledTimes(1)
    })

    it('says to set up an authenticator, without prompting or calling the API, when the account has none', async () => {
      const previous = useAppStore.getState().user
      useAppStore.setState({ user: { id: 'u1', mfaEnabled: false } as never })
      try {
        renderScreen(<AdminSessionsOverview />)
        await screen.findByText('ada@example.com')

        fireEvent.click(revokeButton())

        expect(await screen.findByText(/set up an authenticator app/i)).toBeTruthy()
        expect(screen.queryByText('Elevated Access Required')).toBeNull()
        expect(api.post).not.toHaveBeenCalled()
        expect(api.delete).not.toHaveBeenCalled()
      } finally {
        useAppStore.setState({ user: previous })
      }
    })

    it('reports a failure that is not a challenge as a failure', async () => {
      believesElevated()
      api.delete.mockRejectedValue(
        Object.assign(new Error('boom'), { response: { status: 500, data: {} } }),
      )
      renderScreen(<AdminSessionsOverview />)
      await screen.findByText('ada@example.com')

      fireEvent.click(revokeButton())

      expect(await screen.findByText(/could not be revoked/i)).toBeTruthy()
      expect(screen.queryByText('Elevated Access Required')).toBeNull()
      expect(screen.queryByText(/session revoked/i)).toBeNull()
    })
  })

  describe('UserList', () => {
    const user = (id: string, email: string, status = 'ACTIVE') => ({
      id,
      email,
      name: email.split('@')[0],
      status,
      mfaEnabled: id === 'u1',
      lastLoginAt: null,
      role: { id: 'r1', name: 'Admin' },
      createdAt: '2026-10-20T13:00:00.000+00:00',
      updatedAt: '2026-10-20T13:00:00.000+00:00',
    })

    it('lists users and passes the search and status filters to the API', async () => {
      answer({
        '/api/v1/admin/users': {
          meta: meta(2),
          data: [user('u1', 'ada@example.com'), user('u2', 'bob@example.com', 'SUSPENDED')],
        },
      })
      renderScreen(<UserList />)

      expect(await screen.findByText('ada@example.com')).toBeTruthy()
      expect(screen.getByText('bob@example.com')).toBeTruthy()
      expect(screen.getAllByText('Admin').length).toBeGreaterThan(0)

      fireEvent.change(screen.getByLabelText(/search by name or email/i), {
        target: { value: 'ada' },
      })
      await waitFor(() =>
        expect(api.get.mock.calls.some(([url]) => String(url).includes('search=ada'))).toBe(true),
      )
    })

    it('says when nobody matches', async () => {
      answer({ '/api/v1/admin/users': { meta: meta(0), data: [] } })
      renderScreen(<UserList />)
      expect(await screen.findByText(/no users found/i)).toBeTruthy()
    })
  })

  describe('OrganizationListDashboard', () => {
    it('lists the organizations the API returns', async () => {
      answer({
        '/api/v1/b2b/organizations': {
          organizations: [{ id: 'o1', name: 'Acme', slug: 'acme', status: 'active' }],
        },
      })
      renderScreen(<OrganizationListDashboard />)
      expect(await screen.findByText('Acme')).toBeTruthy()
      expect(screen.getByText('acme')).toBeTruthy()
    })

    it('has an empty state for an account in no organization', async () => {
      answer({ '/api/v1/b2b/organizations': { organizations: [] } })
      renderScreen(<OrganizationListDashboard />)
      expect(await screen.findByText(/no organizations/i)).toBeTruthy()
    })
  })

  describe('RoleList and PermissionRegistry', () => {
    it('lists roles with their permissions', async () => {
      answer({
        '/api/v1/admin/roles': {
          meta: meta(1),
          data: [
            {
              id: 'r1',
              name: 'Auditor',
              description: 'Reads audit logs',
              permissions: [
                { id: 'p1', name: 'audit.view' },
                { id: 'p2', name: 'user.view' },
              ],
            },
          ],
        },
      })
      renderScreen(<RoleList />)
      expect(await screen.findByText('Auditor')).toBeTruthy()
      expect(screen.getByText('audit.view')).toBeTruthy()
    })

    it('lists permissions grouped by resource and filters them', async () => {
      answer({
        '/api/v1/admin/permissions': [
          { id: 'p1', name: 'user.view', slug: 'user-view', resource: 'Users', description: 'View users' },
          { id: 'p2', name: 'audit.view', slug: 'audit-view', resource: 'Audit', description: 'View audit' },
        ],
      })
      renderScreen(<PermissionRegistry />)

      await screen.findByText('audit.view')
      const table = screen.getByRole('table')
      const names = () => within(table).getAllByText(/\.view$/).map((node) => node.textContent)
      expect(names()).toEqual(['audit.view', 'user.view'])

      fireEvent.change(screen.getByLabelText(/search permissions/i), { target: { value: 'user' } })
      await waitFor(() => expect(names()).toEqual(['user.view']))
    })
  })

  describe('SCIMConfiguration', () => {
    const token = {
      id: 't1',
      label: 'Okta production',
      createdAt: '2026-10-20T13:00:00.000+00:00',
      isActive: true,
    }

    it('lists tokens and shows a newly created token exactly once', async () => {
      answer({ '/api/v1/admin/scim/tokens': { data: [token] } })
      api.post.mockResolvedValue(
        ok({ data: { id: 't2', label: 'Entra', token: 'scim_secret_value_123' } }),
      )

      renderScreen(<SCIMConfiguration />)
      expect(await screen.findByText('Okta production')).toBeTruthy()

      fireEvent.click(screen.getAllByRole('button', { name: /create token/i })[0])
      fireEvent.change(await screen.findByLabelText(/label/i), { target: { value: 'Entra' } })
      fireEvent.click(screen.getAllByRole('button', { name: /create token/i }).at(-1)!)

      expect(await screen.findByText('scim_secret_value_123')).toBeTruthy()
      expect(api.post).toHaveBeenCalledWith('/api/v1/admin/scim/tokens', { label: 'Entra' })
    })

    it('revokes a token after confirmation', async () => {
      answer({ '/api/v1/admin/scim/tokens': { data: [token] } })
      api.delete.mockResolvedValue(ok({ message: 'ok' }))

      renderScreen(<SCIMConfiguration />)
      await screen.findByText('Okta production')

      fireEvent.click(screen.getByRole('button', { name: /^revoke$/i }))
      const dialog = await screen.findByRole('dialog')
      expect(api.delete).not.toHaveBeenCalled()
      fireEvent.click(within(dialog).getByRole('button', { name: /^revoke$/i }))

      await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/api/v1/admin/scim/tokens/t1'))
    })

    it('shows the failure when SCIM is not available for the tenant', async () => {
      answer({ '/api/v1/admin/scim/tokens': new Error('tenant_required') })
      renderScreen(<SCIMConfiguration />)
      expect(await screen.findByRole('alert')).toBeTruthy()
    })
  })
})
