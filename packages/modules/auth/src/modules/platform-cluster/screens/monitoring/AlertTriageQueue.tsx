import React, { useMemo, useState } from 'react'
import { Alert, Box, Button, MenuItem, Select, Stack, Typography } from '@mui/material'
import Block from '@mui/icons-material/Block'
import GppGood from '@mui/icons-material/GppGood'
import NotificationsActive from '@mui/icons-material/NotificationsActive'
import { useTranslation } from 'react-i18next'
import {
  AdminCollectionTable,
  AdminPageHeader,
  AdminStatusBadge,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'
import { useAdminAlertsQuery } from '../../hooks/useAdminMonitoringQuery'
import { useDismissAlertMutation } from '../../hooks/useSecurityIntelQuery'
import { getErrorMessage } from '../../utils/errors'
import {
  ALERT_SEVERITY_ORDER,
  availableTriageActions,
  type AlertSeverity,
  type AlertStatus,
  type SecurityAlert,
} from '../../types/securityIntel.types'

/**
 * Alert triage queue: `GET /api/v1/admin/security/alerts`, worked from the highest severity down.
 *
 * Dismissing (`PATCH .../alerts/:id/dismiss`) is the one action `/api/v1` offers, so it is the one this screen
 * offers. Acknowledge, resolve and "false positive" feedback are not on the v1 API; the screen used to show them
 * and every click failed. They come back with their routes. Dismiss suppresses a single alert, which is real
 * signal with no action warranted; it is stored as `suppressed`.
 */

const SEVERITY_TONE: Record<AlertSeverity, 'error' | 'warning' | 'info' | 'neutral'> = {
  critical: 'error',
  high: 'error',
  medium: 'warning',
  low: 'info',
  info: 'neutral',
}

const STATUS_TONE: Record<AlertStatus, 'error' | 'warning' | 'success' | 'neutral'> = {
  open: 'error',
  acknowledged: 'warning',
  resolved: 'success',
  suppressed: 'neutral',
  expired: 'neutral',
}

export const AlertTriageQueue: React.FC = () => {
  const { t } = useTranslation()
  const [severity, setSeverity] = useState<AlertSeverity | ''>('')
  const [status, setStatus] = useState<AlertStatus | ''>('open')

  const alertsQuery = useAdminAlertsQuery({
    severity: severity || undefined,
    status: status || undefined,
    limit: 100,
  })
  const dismiss = useDismissAlertMutation()

  // Highest severity first: the queue is worked from the top, so ordering by date would bury a critical
  // alert under a morning of informational ones.
  const alerts = useMemo(
    () =>
      [...((alertsQuery.data ?? []) as unknown as SecurityAlert[])].sort(
        (a, b) => ALERT_SEVERITY_ORDER.indexOf(a.severity) - ALERT_SEVERITY_ORDER.indexOf(b.severity),
      ),
    [alertsQuery.data],
  )

  const columns: AdminColumn<SecurityAlert>[] = [
    {
      key: 'severity',
      header: t('monitoring.triage.severity', 'Severity'),
      render: (alert) => (
        <AdminStatusBadge tone={SEVERITY_TONE[alert.severity] ?? 'neutral'} label={alert.severity} />
      ),
    },
    {
      key: 'alert',
      header: t('monitoring.triage.alert', 'Alert'),
      render: (alert) => (
        <Box sx={{ maxWidth: 360 }}>
          <Typography variant='body2'>{alert.title}</Typography>
          <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
            {alert.description}
          </Typography>
        </Box>
      ),
    },
    {
      key: 'source',
      header: t('monitoring.triage.source', 'Source'),
      render: (alert) => (
        <>
          <Typography variant='body2'>{alert.sourceDetector}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {alert.sourceModule}
          </Typography>
        </>
      ),
    },
    {
      key: 'raised',
      header: t('monitoring.triage.raised', 'Raised'),
      render: (alert) => new Date(alert.createdAt).toLocaleString(),
    },
    {
      key: 'status',
      header: t('monitoring.triage.status', 'Status'),
      render: (alert) => (
        <AdminStatusBadge tone={STATUS_TONE[alert.status] ?? 'neutral'} label={alert.status} />
      ),
    },
    {
      key: 'actions',
      header: t('monitoring.triage.actions', 'Actions'),
      align: 'right',
      render: (alert) =>
        availableTriageActions(alert).includes('dismiss') ? (
          <Button
            size='small'
            variant='outlined'
            startIcon={<Block fontSize='small' />}
            disabled={dismiss.isPending}
            onClick={() => dismiss.mutate(alert.id)}
          >
            {t('monitoring.triage.dismiss', 'Dismiss')}
          </Button>
        ) : (
          <Typography variant='caption' color='text.secondary'>
            {t('monitoring.triage.closed', 'Closed')}
          </Typography>
        ),
    },
  ]

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<NotificationsActive />}
        title={t('monitoring.triage.title', 'Alert triage')}
        description={t(
          'monitoring.triage.subtitle',
          'Work the queue from the top. Dismissing suppresses one alert.',
        )}
      />

      {dismiss.error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {getErrorMessage(dismiss.error) ??
            t('monitoring.triage.failed', 'The alert could not be dismissed.')}
        </Alert>
      )}

      <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap' sx={{ mb: 2 }}>
        <Select
          size='small'
          value={status}
          onChange={(event) => setStatus(event.target.value as AlertStatus | '')}
          displayEmpty
          inputProps={{ 'aria-label': t('monitoring.triage.filter_status', 'Status') }}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value=''>{t('monitoring.triage.all_statuses', 'All statuses')}</MenuItem>
          {(Object.keys(STATUS_TONE) as AlertStatus[]).map((value) => (
            <MenuItem key={value} value={value}>
              {value}
            </MenuItem>
          ))}
        </Select>
        <Select
          size='small'
          value={severity}
          onChange={(event) => setSeverity(event.target.value as AlertSeverity | '')}
          displayEmpty
          inputProps={{ 'aria-label': t('monitoring.triage.filter_severity', 'Severity') }}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value=''>{t('monitoring.triage.all_severities', 'All severities')}</MenuItem>
          {ALERT_SEVERITY_ORDER.map((value) => (
            <MenuItem key={value} value={value}>
              {value}
            </MenuItem>
          ))}
        </Select>
      </Stack>

      <AdminCollectionTable
        ariaLabel={t('monitoring.triage.title', 'Alert triage')}
        rows={alerts}
        columns={columns}
        getRowId={(alert) => alert.id}
        loading={alertsQuery.isLoading}
        error={alertsQuery.error}
        onRetry={() => alertsQuery.refetch()}
        emptyIcon={<GppGood />}
        emptyTitle={t('monitoring.triage.all_triaged_title', 'All alerts triaged')}
        emptyDescription={t(
          'monitoring.triage.all_triaged_desc',
          'No security alerts match this filter.',
        )}
      />
    </Box>
  )
}

export default AlertTriageQueue
