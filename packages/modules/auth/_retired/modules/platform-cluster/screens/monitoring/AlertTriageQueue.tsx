import { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import NotificationsActive from '@mui/icons-material/NotificationsActive'
import CheckCircle from '@mui/icons-material/CheckCircle'
import GppGood from '@mui/icons-material/GppGood'
import RestartAlt from '@mui/icons-material/RestartAlt'
import DoneAll from '@mui/icons-material/DoneAll'
import Block from '@mui/icons-material/Block'
import ThumbDown from '@mui/icons-material/ThumbDown'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { buildLayoutSurfaceEffect } from '@serafort/layout'
import { getTenantThemeEffects } from '@serafort/theme'
import { useAdminAlertsQuery } from '../../hooks/useAdminMonitoringQuery'
import { useTriageAlertMutation } from '../../hooks/useSecurityIntelQuery'
import { extractRows } from '../../utils/errors'
import {
  ALERT_SEVERITY_ORDER,
  availableTriageActions,
  type AlertSeverity,
  type AlertStatus,
  type SecurityAlert,
  type TriageAction,
} from '../../types/securityIntel.types'
import { AdminPageHeader, AdminStatusBadge } from '@auth/modules/authentication-core/components/shared/admin'

/**
 * Alert Triage Queue.
 *
 * The alerts table previously listed alerts without offering any way to act on
 * them, so the backend's lifecycle — acknowledge, resolve, suppress, and
 * detector feedback — was reachable only through the API.
 *
 * The four actions are not interchangeable, and the UI keeps them distinct:
 *
 * - **Acknowledge** claims the alert. It stays open.
 * - **Resolve** closes it: the thing it warned about was handled.
 * - **Dismiss** suppresses it: real signal, no action warranted. Stored as
 *   `suppressed`.
 * - **False positive** is feedback about the *detector*, not the incident, so it
 *   is applied to the alert's underlying anomaly and is offered only for
 *   detector-raised alerts. Collapsing it into "dismiss" would quietly corrupt
 *   the signal the detector is tuned on.
 *
 * `availableTriageActions` owns which actions apply in which state, so this
 * table and its tests cannot drift apart on that question.
 */

const SEVERITY_COLOR: Record<AlertSeverity, 'error' | 'warning' | 'info' | 'neutral'> = {
  critical: 'error',
  high: 'error',
  medium: 'warning',
  low: 'info',
  info: 'neutral',
}

const STATUS_COLOR: Record<AlertStatus, 'error' | 'warning' | 'success' | 'neutral'> = {
  open: 'error',
  acknowledged: 'warning',
  resolved: 'success',
  suppressed: 'neutral',
  expired: 'neutral',
}

const ACTION_META: Record<
  TriageAction,
  { labelKey: string; fallback: string; icon: React.ReactNode; help: string }
> = {
  acknowledge: {
    labelKey: 'monitoring.triage.acknowledge',
    fallback: 'Acknowledge',
    icon: <CheckCircle fontSize='small' />,
    help: 'Claim this alert. It stays open.',
  },
  resolve: {
    labelKey: 'monitoring.triage.resolve',
    fallback: 'Resolve',
    icon: <DoneAll fontSize='small' />,
    help: 'Close it — what it warned about was handled.',
  },
  dismiss: {
    labelKey: 'monitoring.triage.dismiss',
    fallback: 'Dismiss',
    icon: <Block fontSize='small' />,
    help: 'Suppress it — real signal, no action warranted.',
  },
  falsePositive: {
    labelKey: 'monitoring.triage.false_positive',
    fallback: 'False positive',
    icon: <ThumbDown fontSize='small' />,
    help: 'Tell the detector it was wrong. Applies to the underlying anomaly.',
  },
}

export const AlertTriageQueue: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const effects = getTenantThemeEffects(theme)
  const surfaceEffect = buildLayoutSurfaceEffect(effects, theme)
  const [severity, setSeverity] = useState<AlertSeverity | ''>('')
  const [status, setStatus] = useState<AlertStatus | ''>('open')

  const alertsQuery = useAdminAlertsQuery({
    severity: severity || undefined,
    status: status || undefined,
    limit: 100,
  })
  const triage = useTriageAlertMutation()

  const alerts: SecurityAlert[] = useMemo(() => {
    const rows = extractRows<SecurityAlert>(alertsQuery.data)
    // Highest severity first — the queue is worked from the top, so ordering by
    // creation date would bury a critical under a morning of info alerts.
    return [...rows].sort(
      (a: SecurityAlert, b: SecurityAlert) =>
        ALERT_SEVERITY_ORDER.indexOf(a.severity) - ALERT_SEVERITY_ORDER.indexOf(b.severity),
    )
  }, [alertsQuery.data])

  const counts = useMemo(() => {
    const summary: Record<string, number> = {}
    for (const alert of alerts) {
      summary[alert.severity] = (summary[alert.severity] ?? 0) + 1
    }
    return summary
  }, [alerts])

  if (alertsQuery.isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
    <Container maxWidth='lg' sx={{ py: 4 }}>
      <AdminPageHeader
        icon={<NotificationsActive />}
        title={t('monitoring.triage.title', 'Alert triage')}
        description={t(
          'monitoring.triage.subtitle',
          'Work the queue from the top. Dismissing suppresses one alert; marking a false positive tells the detector it was wrong.',
        )}
      />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {ALERT_SEVERITY_ORDER.map((level) => (
          <Grid key={level} size={{ xs: 6, md: 12 / 5 }}>
            <Card variant='outlined' sx={{ ...surfaceEffect }}>
              <CardContent>
                <Typography variant='overline' color='text.secondary'>
                  {level}
                </Typography>
                <Typography
                  variant='h4'
                  color={level === 'critical' && counts[level] ? 'error.main' : 'text.primary'}
                >
                  {counts[level] ?? 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {triage.error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {(triage.error as Error).message ||
            t('monitoring.triage.failed', 'The triage action could not be applied.')}
        </Alert>
      )}

      <Card
        variant='outlined'
        sx={{ borderRadius: 'var(--sf-radius-lg, 16px)', ...surfaceEffect }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 2,
              mb: 3,
              pb: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 800 }}>
                {t('monitoring.triage.active_queue', 'Triage Queue')}
              </Typography>
              <Typography
                variant='caption'
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                  fontWeight: 800,
                  borderRadius: 1,
                  px: 1,
                  py: 0.25,
                }}
              >
                {alerts.length}
              </Typography>
            </Box>

            <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap'>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  {t('monitoring.triage.status_label', 'Status:')}
                </Typography>
                <Select
                  size='small'
                  value={status}
                  onChange={(event) => setStatus(event.target.value as AlertStatus | '')}
                  sx={{
                    minWidth: 120,
                    height: 36,
                    '& .MuiSelect-select': { py: 0.75, fontSize: '0.8125rem' },
                  }}
                  inputProps={{ 'aria-label': t('monitoring.triage.filter_status', 'Status') }}
                >
                  <MenuItem value=''>{t('monitoring.triage.all_statuses', 'All statuses')}</MenuItem>
                  {(Object.keys(STATUS_COLOR) as AlertStatus[]).map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </Select>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  {t('monitoring.triage.severity_label', 'Severity:')}
                </Typography>
                <Select
                  size='small'
                  value={severity}
                  onChange={(event) => setSeverity(event.target.value as AlertSeverity | '')}
                  sx={{
                    minWidth: 130,
                    height: 36,
                    '& .MuiSelect-select': { py: 0.75, fontSize: '0.8125rem' },
                  }}
                  inputProps={{ 'aria-label': t('monitoring.triage.filter_severity', 'Severity') }}
                >
                  <MenuItem value=''>
                    {t('monitoring.triage.all_severities', 'All severities')}
                  </MenuItem>
                  {ALERT_SEVERITY_ORDER.map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </Select>
              </Box>

              {(status !== 'open' || severity !== '') && (
                <Button
                  size='small'
                  startIcon={<RestartAlt />}
                  onClick={() => {
                    setStatus('open')
                    setSeverity('')
                  }}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    height: 36,
                    color: 'text.secondary',
                  }}
                >
                  {t('monitoring.triage.reset_filters', 'Reset')}
                </Button>
              )}
            </Stack>
          </Box>

          {alerts.length === 0 ? (
            <Box
              sx={{
                py: 8,
                px: 3,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  border: '1px solid',
                  borderColor: alpha(theme.palette.success.main, 0.2),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2,
                  color: 'success.main',
                }}
              >
                <GppGood sx={{ fontSize: 32 }} />
              </Box>
              <Typography variant='h6' sx={{ fontWeight: 800, color: 'text.primary', mb: 0.5 }}>
                {t('monitoring.triage.all_triaged_title', 'All Alerts Triaged')}
              </Typography>
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{ maxWidth: 440, mb: status !== 'open' || severity !== '' ? 2.5 : 0 }}
              >
                {t(
                  'monitoring.triage.all_triaged_desc',
                  'Zero security alerts currently require attention. Detector active.',
                )}
              </Typography>
              {(status !== 'open' || severity !== '') && (
                <Button
                  variant='outlined'
                  size='small'
                  startIcon={<RestartAlt />}
                  onClick={() => {
                    setStatus('open')
                    setSeverity('')
                  }}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 'var(--sf-radius-md, 8px)',
                  }}
                >
                  {t('monitoring.triage.view_open_alerts', 'View Open Queue')}
                </Button>
              )}
            </Box>
          ) : (
            <TableContainer component={Paper} variant='outlined'>
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('monitoring.triage.severity', 'Severity')}</TableCell>
                    <TableCell>{t('monitoring.triage.alert', 'Alert')}</TableCell>
                    <TableCell>{t('monitoring.triage.source', 'Source')}</TableCell>
                    <TableCell>{t('monitoring.triage.raised', 'Raised')}</TableCell>
                    <TableCell>{t('monitoring.triage.status', 'Status')}</TableCell>
                    <TableCell align='right'>{t('monitoring.triage.actions', 'Actions')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alerts.map((alert) => {
                    const actions = availableTriageActions(alert)
                    return (
                      <TableRow key={alert.id}>
                        <TableCell>
                          <AdminStatusBadge
                            tone={SEVERITY_COLOR[alert.severity] ?? 'neutral'}
                            label={alert.severity}
                          />
                        </TableCell>
                        <TableCell sx={{ maxWidth: 320 }}>
                          <Typography variant='body2'>{alert.title}</Typography>
                          <Tooltip title={alert.description ?? ''}>
                            <Typography variant='caption' color='text.secondary' noWrap>
                              {alert.description}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Typography variant='body2'>{alert.sourceDetector}</Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {alert.sourceModule}
                          </Typography>
                        </TableCell>
                        <TableCell>{new Date(alert.createdAt).toLocaleString()}</TableCell>
                        <TableCell>
                          <AdminStatusBadge
                            tone={STATUS_COLOR[alert.status] ?? 'neutral'}
                            label={alert.status}
                          />
                          {alert.acknowledgedBy && (
                            <Typography variant='caption' color='text.secondary' display='block'>
                              {alert.acknowledgedBy}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align='right'>
                          {actions.length === 0 ? (
                            <Typography variant='caption' color='text.secondary'>
                              {t('monitoring.triage.closed', 'Closed')}
                            </Typography>
                          ) : (
                            <ButtonGroup size='small' variant='outlined'>
                              {actions.map((action) => (
                                <Tooltip key={action} title={ACTION_META[action].help}>
                                  <Button
                                    startIcon={ACTION_META[action].icon}
                                    disabled={triage.isPending}
                                    onClick={() =>
                                      triage.mutate({
                                        id: alert.id,
                                        action,
                                        anomalyId: alert.anomalyId,
                                      })
                                    }
                                  >
                                    {t(
                                      ACTION_META[action].labelKey,
                                      ACTION_META[action].fallback,
                                    )}
                                  </Button>
                                </Tooltip>
                              ))}
                            </ButtonGroup>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Container>
    </motion.div>
  )
}

export default AlertTriageQueue
