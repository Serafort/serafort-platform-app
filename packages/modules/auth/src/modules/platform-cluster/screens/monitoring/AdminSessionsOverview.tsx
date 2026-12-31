import React, { useState } from 'react'
import { Alert, Box, Button, Typography } from '@mui/material'
import DevicesOutlined from '@mui/icons-material/DevicesOutlined'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '@serafort/platform-store'
import {
  AdminCollectionTable,
  AdminPager,
  AdminPageHeader,
  AdminStatusBadge,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'
import { StepUpAuthDialog } from '@auth/modules/mfa-orchestrator/components/StepUpAuthDialog'
import { useStepUpAuth } from '@auth/modules/mfa-orchestrator/hooks/useStepUpAuth'
import { stepUpChallengeOf } from '@auth/modules/mfa-orchestrator/utils/stepUpChallenge'
import {
  useAdminSessionsQuery,
  useRevokeAdminSessionMutation,
} from '../../hooks/useSecurityIntelQuery'
import type { AdminSessionRow } from '../../services/admin-monitoring.service'

/**
 * Sign-in sessions across the organization: `GET /api/v1/admin/sessions`, newest first, and ending one.
 *
 * Revoking (`DELETE /api/v1/admin/sessions/:id`) is an administrative change, so the backend wants a fresh
 * second factor (SOC 2 CC6.1/CC6.3, ISO 27001 A.8.5). The screen prompts for an authenticator code and offers
 * nothing else: a passkey assertion does not promote the session on the server, so a passkey option here would
 * take the user's touch and then be refused. It does not trust its own memory of an earlier verification: if
 * the server says the step-up has lapsed (`MFA_REQUIRED`), it prompts and tries once more. An admin with no
 * second factor is told to set one up rather than shown a prompt that can never succeed.
 */

type Notice = { severity: 'success' | 'info' | 'error'; text: string }

const sessionState = (row: AdminSessionRow): { tone: 'success' | 'neutral' | 'error'; key: string } => {
  if (!row.loginSuccessful) return { tone: 'error', key: 'failed' }
  if (row.forceLogout) return { tone: 'neutral', key: 'revoked' }
  if (row.logoutAt) return { tone: 'neutral', key: 'ended' }
  return { tone: 'success', key: 'active' }
}

export const AdminSessionsOverview: React.FC = () => {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const sessions = useAdminSessionsQuery({ page, limit: 25 })
  const data = sessions.data
  const revoke = useRevokeAdminSessionMutation()
  const stepUp = useStepUpAuth()
  const [notice, setNotice] = useState<Notice | null>(null)
  // Known only once the profile has loaded. An explicit `false` means there is no authenticator to prompt for.
  const mfaEnabled = useAppStore((state) => (state.user as { mfaEnabled?: boolean } | null)?.mfaEnabled)

  const enrolFirst: Notice = {
    severity: 'info',
    text: t(
      'monitoring.sessions.enrollFirst',
      'Set up an authenticator app before making administrative changes, then try again.',
    ),
  }

  const stepUpMetadata = {
    actionName: t('monitoring.sessions.revokeAction', 'Revoke session'),
    actionDescription: t(
      'monitoring.sessions.revokeConfirm',
      'Confirm it is you with a code from your authenticator app to sign this device out.',
    ),
    icon: 'delete' as const,
  }

  const attemptRevoke = async (row: AdminSessionRow, retried = false): Promise<void> => {
    try {
      await revoke.mutateAsync(row.id)
      setNotice({
        severity: 'success',
        text: t('monitoring.sessions.revoked', 'Session revoked. That device is signed out.'),
      })
    } catch (error) {
      const challenge = stepUpChallengeOf(error)
      if (challenge === 'MFA_REQUIRED' && !retried) {
        // The server says the verification this browser remembers is not good any more. Ask again, once.
        stepUp.challengeStepUp(() => attemptRevoke(row, true), stepUpMetadata)
        return
      }
      if (challenge === 'MFA_ENROLLMENT_REQUIRED') {
        setNotice(enrolFirst)
        return
      }
      setNotice({
        severity: 'error',
        text: challenge
          ? t(
              'monitoring.sessions.stepUpFailed',
              'The code was accepted but the server still asks for a fresh verification. Try again.',
            )
          : t('monitoring.sessions.revokeFailed', 'The session could not be revoked.'),
      })
    }
  }

  const requestRevoke = (row: AdminSessionRow) => {
    setNotice(null)
    // No second factor on this account: a code prompt could never succeed, so say what to do instead.
    if (mfaEnabled === false) {
      setNotice(enrolFirst)
      return
    }
    void stepUp.requireStepUp(() => attemptRevoke(row), stepUpMetadata)
  }

  const columns: AdminColumn<AdminSessionRow>[] = [
    {
      key: 'user',
      header: t('monitoring.sessions.user', 'User'),
      render: (row) => (
        <>
          <Typography variant='body2'>{row.user?.email ?? row.userId}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {row.user?.name ?? ''}
          </Typography>
        </>
      ),
    },
    {
      key: 'device',
      header: t('monitoring.sessions.device', 'Device'),
      render: (row) => (
        <Box sx={{ maxWidth: 200 }}>
          <Typography variant='body2' noWrap title={row.userAgent ?? ''}>
            {row.userAgent ?? '—'}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {[row.ipAddress, row.city, row.country].filter(Boolean).join(' · ')}
          </Typography>
        </Box>
      ),
    },
    {
      key: 'login',
      header: t('monitoring.sessions.signedIn', 'Signed in'),
      render: (row) => (
        <Typography variant='body2' sx={{ whiteSpace: 'nowrap' }}>
          {new Date(row.loginAt).toLocaleString(undefined, {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </Typography>
      ),
    },
    {
      key: 'last',
      header: t('monitoring.sessions.lastActive', 'Last active'),
      render: (row) => (
        <Typography variant='body2' sx={{ whiteSpace: 'nowrap' }}>
          {row.lastTouchedAt
            ? new Date(row.lastTouchedAt).toLocaleString(undefined, {
                dateStyle: 'short',
                timeStyle: 'short',
              })
            : '—'}
        </Typography>
      ),
    },
    {
      key: 'state',
      header: t('monitoring.sessions.state', 'State'),
      render: (row) => {
        const state = sessionState(row)
        return (
          <AdminStatusBadge
            tone={state.tone}
            label={t(`monitoring.sessions.state_${state.key}`, state.key)}
          />
        )
      },
    },
    {
      key: 'actions',
      header: t('monitoring.sessions.actions', 'Actions'),
      render: (row) =>
        sessionState(row).key === 'active' ? (
          <Button
            size='small'
            color='error'
            variant='outlined'
            disabled={revoke.isPending}
            onClick={() => requestRevoke(row)}
            sx={{ whiteSpace: 'nowrap' }}
            aria-label={t('monitoring.sessions.revokeFor', {
              defaultValue: 'Revoke session of {{who}}',
              who: row.user?.email ?? row.userId,
            })}
          >
            {t('monitoring.sessions.revoke', 'Revoke')}
          </Button>
        ) : null,
    },
  ]

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<DevicesOutlined />}
        title={t('monitoring.sessions.title', 'Sessions')}
        description={t(
          'monitoring.sessions.subtitle',
          'Every sign-in to this organization, newest first.',
        )}
      />
      {notice && (
        <Alert severity={notice.severity} onClose={() => setNotice(null)} sx={{ mb: 2 }}>
          {notice.text}
        </Alert>
      )}
      <AdminCollectionTable
        ariaLabel={t('monitoring.sessions.title', 'Sessions')}
        rows={data?.rows ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        loading={sessions.isLoading}
        error={sessions.error}
        onRetry={() => sessions.refetch()}
        emptyIcon={<DevicesOutlined />}
        emptyTitle={t('monitoring.sessions.empty', 'No sessions')}
        emptyDescription={t('monitoring.sessions.empty_desc', 'Nobody has signed in yet.')}
        footer={
          data ? (
            <AdminPager
              page={data.page}
              lastPage={data.lastPage}
              total={data.total}
              onPageChange={setPage}
            />
          ) : undefined
        }
      />
      <StepUpAuthDialog
        open={stepUp.isPromptOpen}
        onClose={stepUp.closePrompt}
        onVerifyTotp={stepUp.verifyTotp}
        isVerifying={stepUp.isVerifying}
        error={stepUp.error}
        metadata={stepUp.actionMetadata}
      />
    </Box>
  )
}

export default AdminSessionsOverview
