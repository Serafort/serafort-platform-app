import React, { useState } from 'react'
import { Alert, Box, Button, MenuItem, Select, Stack, Typography } from '@mui/material'
import CheckCircle from '@mui/icons-material/CheckCircle'
import Insights from '@mui/icons-material/Insights'
import { useTranslation } from 'react-i18next'
import {
  AdminCollectionTable,
  AdminPager,
  AdminPageHeader,
  AdminStatusBadge,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'
import { useAnomaliesQuery, useResolveAnomalyMutation } from '../../hooks/useSecurityIntelQuery'
import { getErrorMessage } from '../../utils/errors'
import type { Anomaly, AnomalyStatus } from '../../types/securityIntel.types'

/**
 * Anomaly detection: the persisted detections from `GET /api/v1/admin/security/anomalies`, each with the
 * baseline it was scored against and what was observed. Resolving (`PATCH .../anomalies/:id/resolve`) is the one
 * state change the API offers. Re-running the detectors, refreshing baselines, and the geographic view are not on
 * `/api/v1`; the geographic view would also have had to be built from session statistics rather than the
 * threat-intel heatmap, which answers an empty list unconditionally.
 */

const STATUS_TONE: Record<AnomalyStatus, 'error' | 'warning' | 'success' | 'neutral'> = {
  detected: 'error',
  investigating: 'warning',
  confirmed: 'error',
  false_positive: 'neutral',
  resolved: 'success',
}

const STATUS_OPTIONS = Object.keys(STATUS_TONE) as AnomalyStatus[]

const formatNumber = (value: number | null | undefined, digits = 0) =>
  typeof value === 'number' ? value.toFixed(digits) : '—'

export const AnomalyDashboard: React.FC = () => {
  const { t } = useTranslation()
  const [status, setStatus] = useState<AnomalyStatus | ''>('')
  const [page, setPage] = useState(1)

  const anomalies = useAnomaliesQuery({ status: status || undefined, page, limit: 20 })
  const resolve = useResolveAnomalyMutation()

  const columns: AdminColumn<Anomaly>[] = [
    {
      key: 'type',
      header: t('monitoring.anomalies.type', 'Detector'),
      render: (row) => (
        <>
          <Typography variant='body2'>{row.type}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {t('monitoring.anomalies.score', 'Score')} {formatNumber(row.score)}
          </Typography>
        </>
      ),
    },
    {
      key: 'subject',
      header: t('monitoring.anomalies.subject', 'Subject'),
      render: (row) => (
        <>
          <Typography variant='body2'>
            {row.affectedUser?.email ?? row.affectedUser?.fullName ?? '—'}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {row.affectedIp ?? ''}
          </Typography>
        </>
      ),
    },
    {
      key: 'baseline',
      header: t('monitoring.anomalies.observed', 'Observed vs expected'),
      render: (row) => (
        <>
          <Typography variant='body2'>
            {row.observedMetric ?? '—'}: {formatNumber(row.observedValue)}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {t('monitoring.anomalies.expected', 'expected')} {formatNumber(row.baselineExpectedValue)}{' '}
            ({formatNumber(row.baselineExpectedRangeMin)}–{formatNumber(row.baselineExpectedRangeMax)}),{' '}
            {formatNumber(row.deviationPercent, 1)}%
          </Typography>
        </>
      ),
    },
    {
      key: 'detected',
      header: t('monitoring.anomalies.detected', 'Detected'),
      render: (row) => new Date(row.detectedAt).toLocaleString(),
    },
    {
      key: 'status',
      header: t('monitoring.anomalies.status', 'Status'),
      render: (row) => (
        <AdminStatusBadge tone={STATUS_TONE[row.status] ?? 'neutral'} label={row.status} />
      ),
    },
    {
      key: 'actions',
      header: t('monitoring.anomalies.actions', 'Actions'),
      align: 'right',
      render: (row) =>
        row.status === 'resolved' ? null : (
          <Button
            size='small'
            variant='outlined'
            startIcon={<CheckCircle fontSize='small' />}
            disabled={resolve.isPending}
            onClick={() => resolve.mutate(row.id)}
          >
            {t('monitoring.anomalies.resolve', 'Resolve')}
          </Button>
        ),
    },
  ]

  const data = anomalies.data

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<Insights />}
        title={t('monitoring.anomalies.title', 'Anomaly detection')}
        description={t(
          'monitoring.anomalies.subtitle',
          'What the detectors flagged, the baseline each finding was scored against, and what was observed.',
        )}
      />

      {resolve.error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {getErrorMessage(resolve.error) ??
            t('monitoring.anomalies.failed', 'The anomaly could not be resolved.')}
        </Alert>
      )}

      <Stack direction='row' spacing={2} alignItems='center' sx={{ mb: 2 }}>
        <Select
          size='small'
          value={status}
          displayEmpty
          onChange={(event) => {
            setStatus(event.target.value as AnomalyStatus | '')
            setPage(1)
          }}
          inputProps={{ 'aria-label': t('monitoring.anomalies.filter_status', 'Status') }}
          sx={{ minWidth: 170 }}
        >
          <MenuItem value=''>{t('monitoring.anomalies.all_statuses', 'All statuses')}</MenuItem>
          {STATUS_OPTIONS.map((value) => (
            <MenuItem key={value} value={value}>
              {value}
            </MenuItem>
          ))}
        </Select>
      </Stack>

      <AdminCollectionTable
        ariaLabel={t('monitoring.anomalies.title', 'Anomaly detection')}
        rows={data?.rows ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        loading={anomalies.isLoading}
        error={anomalies.error}
        onRetry={() => anomalies.refetch()}
        emptyIcon={<Insights />}
        emptyTitle={t('monitoring.anomalies.empty', 'No anomalies')}
        emptyDescription={t(
          'monitoring.anomalies.empty_desc',
          'Nothing the detectors flagged matches this filter.',
        )}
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
    </Box>
  )
}

export default AnomalyDashboard
