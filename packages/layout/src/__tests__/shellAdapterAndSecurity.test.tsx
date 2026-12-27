// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18next from 'i18next'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import {
  ShellAdapterProvider,
  DEFAULT_SHELL_ADAPTER,
  UserMenu,
  LayoutRouteWrapper,
  VerticalLayout,
  StepUpAuthDialog,
  TenantSwitcher,
  PolicyStatusChip,
  SanitizedLogViewer,
  sanitizeLogText,
  type ShellAdapter,
} from '../index'

const i18n = i18next.createInstance()
void i18n.init({ lng: 'en', resources: { en: { translation: {} } } })
const theme = createTheme()

const Wrapper: React.FC<{ adapter?: ShellAdapter; children: React.ReactNode }> = ({
  adapter = DEFAULT_SHELL_ADAPTER,
  children,
}) => (
  <I18nextProvider i18n={i18n}>
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <ShellAdapterProvider adapter={adapter}>{children}</ShellAdapterProvider>
      </MemoryRouter>
    </ThemeProvider>
  </I18nextProvider>
)

describe('ShellAdapterContext & Security Primitives (standalone harness)', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders VerticalLayout and UserMenu using only a mock ShellAdapter', () => {
    const adapter: ShellAdapter = {
      ...DEFAULT_SHELL_ADAPTER,
      auth: {
        user: { fullName: 'Ada Lovelace', email: 'ada@example.com' },
        isAuthenticated: true,
        isAdmin: true,
        signOut: vi.fn(),
      },
    }
    render(
      <Wrapper adapter={adapter}>
        <VerticalLayout navbar={<UserMenu />}>
          <div>Shell Body</div>
        </VerticalLayout>
      </Wrapper>,
    )
    expect(screen.getByText('Shell Body')).toBeTruthy()
    expect(screen.getByLabelText(/user menu/i)).toBeTruthy()
  })

  it('renders LayoutRouteWrapper cleanly with explicit layout prop', () => {
    render(
      <Wrapper>
        <LayoutRouteWrapper layout='vertical' label='Dashboard'>
          <div>Route Content</div>
        </LayoutRouteWrapper>
      </Wrapper>,
    )
    expect(screen.getByText('Route Content')).toBeTruthy()
  })

  it('renders StepUpAuthDialog and submits passkey verification', () => {
    const onVerify = vi.fn()
    const onCancel = vi.fn()
    render(
      <Wrapper>
        <StepUpAuthDialog open onVerify={onVerify} onCancel={onCancel} />
      </Wrapper>,
    )
    fireEvent.click(screen.getByRole('button', { name: /verify/i }))
    expect(onVerify).toHaveBeenCalledWith({ method: 'passkey' })
  })

  it('calls onClearCache strictly before onSwitchTenant in TenantSwitcher', async () => {
    const order: string[] = []
    const onClearCache = vi.fn(async () => {
      order.push('clear')
    })
    const onSwitchTenant = vi.fn(async (id: string) => {
      order.push(`switch:${id}`)
    })
    render(
      <Wrapper>
        <TenantSwitcher
          tenants={[
            { id: 't1', name: 'Tenant One' },
            { id: 't2', name: 'Tenant Two' },
          ]}
          activeTenantId='t1'
          onClearCache={onClearCache}
          onSwitchTenant={onSwitchTenant}
        />
      </Wrapper>,
    )
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(await screen.findByText('Tenant Two'))
    await waitFor(() => expect(order).toEqual(['clear', 'switch:t2']))
  })

  it('renders PolicyStatusChip with semantic labels', () => {
    render(
      <Wrapper>
        <PolicyStatusChip status='KILL_SWITCH_ACTIVE' />
        <PolicyStatusChip status='APPROVED' />
      </Wrapper>,
    )
    expect(screen.getByText('Kill-switch active')).toBeTruthy()
    expect(screen.getByText('Approved')).toBeTruthy()
  })

  it('redacts secrets, JWTs, agent tokens, and ANSI escapes in SanitizedLogViewer', () => {
    const dirty =
      '\u001b[31mAuthorization: Bearer secret123 token=abc sft_agt_ro_xyz987 eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig12345678 {"password":"pw"}\u001b[0m'
    const clean = sanitizeLogText(dirty)
    expect(clean).not.toContain('secret123')
    expect(clean).not.toContain('sft_agt_ro_xyz987')
    expect(clean).not.toContain('eyJhbGciOiJIUzI1NiJ9')
    expect(clean).not.toContain('"pw"')
    expect(clean).not.toContain('\u001b[31m')

    render(
      <Wrapper>
        <SanitizedLogViewer lines={[dirty, 'health check ok']} title='Security Logs' />
      </Wrapper>,
    )
    const logText = screen.getByRole('log').textContent ?? ''
    expect(logText).toContain('[REDACTED]')
    expect(logText).toContain('[REDACTED_AGENT_TOKEN]')
    expect(logText).toContain('[REDACTED_JWT]')
    expect(logText).toContain('health check ok')
  })
})
