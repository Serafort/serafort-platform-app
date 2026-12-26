import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Stack,
  Chip,
  LinearProgress,
  Alert,
  AlertTitle,
  Divider,
  Paper,
} from '@mui/material'
import { AdminPageHeader } from '@auth/modules/authentication-core/components/shared/admin'
import { useTheme } from '@mui/material/styles'
import History from '@mui/icons-material/History'
import FileDownload from '@mui/icons-material/FileDownload'
import CloudDownload from '@mui/icons-material/CloudDownload'
import Analytics from '@mui/icons-material/Analytics'
import SpeedIcon from '@mui/icons-material/Speed'
import TimerIcon from '@mui/icons-material/Timer'
import StorageIcon from '@mui/icons-material/Storage'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { buildLayoutSurfaceEffect } from '@serafort/layout'
import { getTenantThemeEffects } from '@serafort/theme'
import { useNotifications } from '@serafort/platform-core'
import { useExportAuditLogs } from '../../../authorization-engine/hooks/useAdminQuery'
import { useChunkProgressTracker } from '../../../authentication-core/hooks/useChunkProgressTracker'
import logger from '../../../authentication-core/utils/logger'

export default function ExportAuditTrail() {
  const { t } = useTranslation('common')
  const theme = useTheme()
  const surfaceEffect = buildLayoutSurfaceEffect(getTenantThemeEffects(theme), theme)
  const { addNotification } = useNotifications()
  const tracker = useChunkProgressTracker({
    totalChunks: 36,
    chunkSize: 250,
    bytesPerChunk: 96 * 1024,
    updateIntervalMs: 120,
  })

  const [reportType, setReportType] = useState('security')
  const [format, setFormat] = useState('csv')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const exportMutation = useExportAuditLogs({
    onMutate: () => {
      tracker.start()
    },
    onSuccess: (response) => {
      try {
        tracker.finish()
        // Create a download link for the blob
        const url = window.URL.createObjectURL(response.data)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute(
          'download',
          `audit_logs_${reportType}_${new Date().toISOString().split('T')[0]}.${format}`,
        )
        document.body.appendChild(link)
        link.click()
        link.parentNode?.removeChild(link)
        window.URL.revokeObjectURL(url)
        addNotification({
          type: 'success',
          title: t('auth.admin.exportSuccessTitle', 'Export Completed'),
          message: t('auth.admin.exportSuccess', 'Audit log export downloaded successfully.'),
        })
      } catch (err: unknown) {
        logger.error('Failed to process export response', { error: err })
      }

      setTimeout(() => tracker.reset(), 1500)
    },
    onError: (error) => {
      logger.error('Audit log export failed', { error })
      addNotification({
        type: 'error',
        title: t('common.error', 'Error'),
        message: error.message || t('auth.admin.exportFailed', 'Failed to export audit logs.'),
      })
      tracker.reset()
    },
  })

  const handleExport = () => {
    exportMutation.mutate({
      format: format as 'json' | 'csv',
      type: reportType,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    })
  }

  const handleSetQuickRange = (range: 'today' | '7days' | 'month' | 'ytd') => {
    const today = new Date()
    const formatDate = (d: Date) => d.toISOString().split('T')[0]
    const endStr = formatDate(today)
    let startD = new Date()
    if (range === 'today') {
      startD = today
    } else if (range === '7days') {
      startD.setDate(today.getDate() - 7)
    } else if (range === 'month') {
      startD = new Date(today.getFullYear(), today.getMonth(), 1)
    } else if (range === 'ytd') {
      startD = new Date(today.getFullYear(), 0, 1)
    }
    setStartDate(formatDate(startD))
    setEndDate(endStr)
  }

  const exportHistory = [
    { id: '1', date: '2026-09-25 09:00', type: 'Full Audit', format: 'PDF', status: 'ready' },
    {
      id: '2',
      date: '2026-09-20 14:30',
      type: 'Security Events Only',
      format: 'CSV',
      status: 'expired',
    },
  ]

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      sx={{ p: { xs: 2, md: 4 }, maxWidth: 1000, mx: 'auto' }}
    >
      <AdminPageHeader
        icon={<CloudDownload />}
        title={t('auth.admin.exportAudit', 'Export audit trail')}
        description={t(
          'auth.admin.exportAudit_subtitle',
          'Generate a signed, tamper-evident export of the audit log for compliance review.',
        )}
      />

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 'var(--sf-radius-lg, 16px)',
              boxShadow: 'var(--sf-shadow-xs)',
              ...surfaceEffect,
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant='h6' sx={{ fontWeight: 800, mb: 3 }}>
                {t('auth.admin.exportParameters')}
              </Typography>

              <Stack spacing={3}>
                <FormControl fullWidth>
                  <InputLabel>{t('auth.admin.reportType')}</InputLabel>
                  <Select
                    label={t('auth.admin.reportType')}
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <MenuItem value='security'>
                      {t('auth.admin.exportScopeSecurity', 'Security & Access Events')}
                    </MenuItem>
                    <MenuItem value='iam'>
                      {t('auth.admin.exportScopeIam', 'IAM & Permission Change Logs')}
                    </MenuItem>
                    <MenuItem value='full'>
                      {t('auth.admin.exportScopeFull', 'Comprehensive System Audit')}
                    </MenuItem>
                  </Select>
                </FormControl>

                <Box>
                  <Stack direction='row' spacing={1} sx={{ mb: 1.5 }} flexWrap='wrap'>
                    <Typography
                      variant='caption'
                      sx={{
                        fontWeight: 700,
                        color: 'text.secondary',
                        alignSelf: 'center',
                        mr: 0.5,
                      }}
                    >
                      Quick ranges:
                    </Typography>
                    <Chip
                      label='Today'
                      size='small'
                      onClick={() => handleSetQuickRange('today')}
                      sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)', cursor: 'pointer' }}
                    />
                    <Chip
                      label='Last 7 Days'
                      size='small'
                      onClick={() => handleSetQuickRange('7days')}
                      sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)', cursor: 'pointer' }}
                    />
                    <Chip
                      label='This Month'
                      size='small'
                      onClick={() => handleSetQuickRange('month')}
                      sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)', cursor: 'pointer' }}
                    />
                    <Chip
                      label='Year to Date'
                      size='small'
                      onClick={() => handleSetQuickRange('ytd')}
                      sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)', cursor: 'pointer' }}
                    />
                  </Stack>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6 }}>
                      <TextField
                        fullWidth
                        label={t('auth.admin.startDate', 'Start Date')}
                        type='date'
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 'var(--sf-radius-md, 8px)',
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <TextField
                        fullWidth
                        label={t('auth.admin.endDate', 'End Date')}
                        type='date'
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 'var(--sf-radius-md, 8px)',
                          },
                        }}
                      />
                    </Grid>
                  </Grid>
                </Box>

                <FormControl fullWidth>
                  <InputLabel>{t('auth.admin.outputFormat')}</InputLabel>
                  <Select
                    label={t('auth.admin.outputFormat')}
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                  >
                    <MenuItem value='csv'>
                      {t('auth.admin.exportFormatCsv', 'Spreadsheet (.csv)')}
                    </MenuItem>
                    <MenuItem value='json'>
                      {t('auth.admin.exportFormatJson', 'JSON Data (.json)')}
                    </MenuItem>
                  </Select>
                </FormControl>

                <Box sx={{ mt: 2 }}>
                  <Button
                    fullWidth
                    variant='contained'
                    size='large'
                    startIcon={exportMutation.isPending ? undefined : <CloudDownload />}
                    disabled={exportMutation.isPending}
                    onClick={handleExport}
                    sx={{
                      minHeight: 56,
                      fontWeight: 800,
                      borderRadius: 'var(--sf-radius-md, 8px)',
                      textTransform: 'none',
                      fontSize: '1.1rem',
                      boxShadow: 'none',
                    }}
                  >
                    {exportMutation.isPending
                      ? `${t('auth.admin.generating')} ${tracker.progress}%`
                      : t('auth.admin.startExport')}
                  </Button>
                </Box>

                {exportMutation.isPending && (
                  <Paper
                    variant='outlined'
                    sx={{
                      p: 2.5,
                      borderRadius: 'var(--sf-radius-md, 8px)',
                      bgcolor: 'background.default',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1.5,
                      }}
                    >
                      <Typography variant='body2' sx={{ fontWeight: 800 }}>
                        {t('auth.admin.exportChunkProgress', {
                          processed: tracker.processedChunks,
                          total: tracker.totalChunks,
                          defaultValue: 'Exporting chunk {{processed}} of {{total}}',
                        })}
                      </Typography>
                      <Chip
                        label={`${tracker.progress}%`}
                        color='primary'
                        size='small'
                        sx={{ fontWeight: 800, borderRadius: 'var(--sf-radius-sm, 6px)' }}
                      />
                    </Box>

                    <LinearProgress
                      variant='determinate'
                      value={tracker.progress}
                      sx={{ height: 6, borderRadius: 'var(--sf-radius-xs, 4px)', mb: 2 }}
                    />

                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <StorageIcon
                            fontSize='small'
                            sx={{ color: 'text.secondary', fontSize: 16 }}
                          />
                          <Box>
                            <Typography
                              variant='caption'
                              sx={{ color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}
                            >
                              {t('auth.admin.exportStatPayload', 'Payload')}
                            </Typography>
                            <Typography variant='caption' sx={{ fontWeight: 700 }}>
                              {tracker.processedBytesFormatted} / {tracker.totalBytesFormatted}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <SpeedIcon
                            fontSize='small'
                            sx={{ color: 'text.secondary', fontSize: 16 }}
                          />
                          <Box>
                            <Typography
                              variant='caption'
                              sx={{ color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}
                            >
                              {t('auth.admin.exportStatThroughput', 'Throughput')}
                            </Typography>
                            <Typography variant='caption' sx={{ fontWeight: 700 }}>
                              {t('auth.admin.exportStatRate', {
                                rate: tracker.itemsPerSecond,
                                defaultValue: '{{rate}} logs/s',
                              })}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <TimerIcon
                            fontSize='small'
                            sx={{ color: 'text.secondary', fontSize: 16 }}
                          />
                          <Box>
                            <Typography
                              variant='caption'
                              sx={{ color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}
                            >
                              {t('auth.admin.exportStatEta', 'ETA')}
                            </Typography>
                            <Typography variant='caption' sx={{ fontWeight: 700 }}>
                              {tracker.etaFormatted}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                    </Grid>
                  </Paper>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={3}>
            <Alert
              severity='info'
              icon={<Analytics />}
              sx={{ borderRadius: 'var(--sf-radius-md, 8px)' }}
            >
              <AlertTitle sx={{ fontWeight: 700 }}>{t('auth.admin.complianceTitle')}</AlertTitle>
              {t('auth.admin.complianceDesc')}
            </Alert>

            <Card
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 'var(--sf-radius-lg, 16px)',
                boxShadow: 'var(--sf-shadow-xs)',
                ...surfaceEffect,
              }}
            >
              <CardContent>
                <Typography
                  variant='subtitle1'
                  sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center' }}
                >
                  <History sx={{ mr: 1, fontSize: 20 }} /> {t('auth.admin.recentExports')}
                </Typography>
                <Stack spacing={2}>
                  {exportHistory.map((item) => (
                    <Box key={item.id}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <Box>
                          <Typography variant='body2' sx={{ fontWeight: 700 }}>
                            {item.type}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {item.date}
                          </Typography>
                        </Box>
                        <Chip
                          label={
                            item.status === 'ready'
                              ? t('auth.admin.exportHistoryReady', 'Ready')
                              : t('auth.admin.exportHistoryExpired', 'Expired')
                          }
                          size='small'
                          color={item.status === 'ready' ? 'success' : 'default'}
                          sx={{
                            textTransform: 'uppercase',
                            fontWeight: 800,
                            fontSize: '0.55rem',
                            height: 16,
                          }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                        <Button
                          size='small'
                          startIcon={<FileDownload />}
                          disabled={item.status !== 'ready'}
                          sx={{
                            textTransform: 'none',
                            p: 0,
                            '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                          }}
                        >
                          {t('auth.admin.downloadFormat', {
                            format: item.format,
                            defaultValue: `Download ${item.format}`,
                          })}
                        </Button>
                      </Box>
                      <Divider sx={{ mt: 1 }} />
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  )
}
