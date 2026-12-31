import React, { useState, useMemo } from 'react'
import {
  Alert,
  Box,
  Typography,
  Button,
  Grid,
  Paper,
  Avatar,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Tooltip,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  useTheme,
  alpha,
  Pagination,
} from '@mui/material'
import History from '@mui/icons-material/History'
import ArrowBack from '@mui/icons-material/ArrowBack'
import Refresh from '@mui/icons-material/Refresh'
import CheckCircle from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import Download from '@mui/icons-material/Download'
import FilterList from '@mui/icons-material/FilterList'
import ChevronRight from '@mui/icons-material/ChevronRight'
import Hub from '@mui/icons-material/Hub'
import Settings from '@mui/icons-material/Settings'
import Storage from '@mui/icons-material/Storage'
import Info from '@mui/icons-material/Info'
import PlayArrow from '@mui/icons-material/PlayArrow'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Path from '../path'
import type { DirectoryConnector, SyncLog } from '../../types/provisioning.types'
import { unwrapList, unwrapMeta } from '../../utils/unwrapList'
import {
  useProvisioningConnectors,
  useProvisioningConnectorLogs,
  useSyncProvisioningConnector,
} from '../../hooks/useProvisioningQuery'

const SyncLogsView: React.FC = () => {
  const theme = useTheme()
  const navigate = useNavigate()
  const { t } = useTranslation('auth')

  const [page, setPage] = useState(1)

  const {
    data: connectorsData,
    isLoading: isConnectorsLoading,
    isError: isConnectorsError,
    error: connectorsError,
    refetch: refetchConnectors,
  } = useProvisioningConnectors()
  const connectors = useMemo(() => unwrapList<DirectoryConnector>(connectorsData?.data), [connectorsData])

  const [selectedConnectorId, setSelectedConnectorId] = useState<string | number | null>(null)

  // Auto-select first connector if none selected
  React.useEffect(() => {
    if (!selectedConnectorId && connectors.length > 0) {
      setSelectedConnectorId(connectors[0].id)
    }
  }, [connectors, selectedConnectorId])

  const {
    data: logsData,
    isLoading: isLogsLoading,
    refetch,
  } = useProvisioningConnectorLogs(selectedConnectorId || 0)

  const syncMutation = useSyncProvisioningConnector({
    onSuccess: () => {
      toast.success(t('auth.admin.provisioning.connectors.sync_success', 'Manual sync completed'))
      refetch()
    },
    onError: () => {
      toast.error(t('auth.admin.provisioning.connectors.sync_failed', 'Manual sync failed'))
    },
  })

  const logs = unwrapList<SyncLog>(logsData?.data)
  // AdonisJS's `.paginate()` meta uses `lastPage` (camelCase), not `last_page`.
  const pagination = unwrapMeta<{ total: number; lastPage: number }>(logsData?.data) ?? {
    total: 0,
    lastPage: 1,
  }

  const handleRefresh = () => {
    refetch()
    toast.info(t('auth.admin.provisioning.logs.messages.refreshed'))
  }

  const handleExport = () => {
    toast.info(t('auth.admin.provisioning.logs.messages.exporting'))
  }

  const getEventChip = (event: string) => {
    if (!event) return null
    const eventStr = String(event)
    const isError =
      eventStr.toLowerCase().includes('error') || eventStr.toLowerCase().includes('fail')
    const isUpdate = eventStr.toLowerCase().includes('update')
    return (
      <Chip
        label={(eventStr || '').replace(/_/g, ' ').toUpperCase()}
        size='small'
        sx={{
          fontWeight: 800,
          fontSize: 10,
          bgcolor: isError
            ? alpha(theme.palette.error.main, 0.1)
            : isUpdate
              ? alpha(theme.palette.info.main, 0.1)
              : alpha(theme.palette.success.main, 0.1),
          color: isError ? 'error.main' : isUpdate ? 'info.main' : 'success.main',
          borderRadius: 'var(--sf-radius-xs, 4px)',
          px: 0.5,
        }}
      />
    )
  }

  if (isConnectorsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
        <CircularProgress thickness={4} size={40} />
      </Box>
    )
  }

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      sx={{ maxWidth: 1200, mx: 'auto', p: { xs: 2, md: 4 } }}
    >
      {/* ── Top Navigation / Back Button ──────────────────────────── */}
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(Path.provisioning)}
          sx={{
            p: 1,
            minHeight: 44,
            color: 'text.secondary',
            textTransform: 'none',
            fontWeight: 700,
            borderRadius: 'var(--sf-radius-md, 8px)',
            '&:hover': { color: 'primary.main', bgcolor: 'transparent' },
          }}
        >
          {t('auth.common.back', 'Back to Provisioning')}
        </Button>
      </Box>

      {/* ── Header ────────────────────────────────────────────────── */}
      <Box
        sx={{
          mb: 4,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              borderRadius: 'var(--sf-radius-lg, 24px)',
              bgcolor: alpha(theme.palette.secondary.main, 0.12),
              color: 'secondary.main',
              boxShadow: `0 12px 24px ${alpha(theme.palette.secondary.main, 0.18)}`,
            }}
          >
            <History sx={{ fontSize: 32 }} />
          </Avatar>
          <Box>
            <Typography variant='h4' sx={{ fontWeight: 800, letterSpacing: '-0.027em' }}>
              {t('auth.admin.provisioning.logs.title')}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500 }}>
              {t('auth.admin.provisioning.logs.subtitle')}
            </Typography>
          </Box>
        </Box>

        <Stack direction='row' spacing={2} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant='outlined'
            startIcon={<Download />}
            onClick={handleExport}
            sx={{
              minHeight: 44,
              px: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              fontWeight: 800,
              textTransform: 'none',
              borderColor: 'divider',
              color: 'text.primary',
              flex: { xs: 1, sm: 'none' },
            }}
          >
            {t('auth.admin.provisioning.logs.export')}
          </Button>
          <Button
            variant='contained'
            startIcon={<Refresh />}
            onClick={handleRefresh}
            sx={{
              bgcolor: 'info.main',
              boxShadow: (th) => `0 4px 14px 0 ${alpha(th.palette.info.main, 0.35)}`,
              minHeight: 44,
              px: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              fontWeight: 800,
              textTransform: 'none',
              '&:hover': { bgcolor: 'info.dark' },
              flex: { xs: 1, sm: 'none' },
            }}
          >
            {t('auth.admin.provisioning.logs.refresh')}
          </Button>
        </Stack>
      </Box>

      {/* ── Filters & Connectors Bar ───────────────────────────────── */}
      <Box sx={{ mb: 4, display: 'flex', gap: 2, alignItems: 'center' }}>
        <Paper
          sx={{
            p: 1.5,
            flex: 1,
            borderRadius: 'var(--sf-radius-md, 12px)',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            bgcolor: alpha(theme.palette.background.paper, 0.8),
          }}
        >
          <FormControl variant='outlined' size='small' sx={{ minWidth: 260 }}>
            <InputLabel id='connector-label' shrink>
              {t('auth.admin.provisioning.logs.connector_label', 'Connector')}
            </InputLabel>
            <Select
              labelId='connector-label'
              label={t('auth.admin.provisioning.logs.connector_label', 'Connector')}
              displayEmpty
              value={selectedConnectorId || ''}
              onChange={(e) => {
                setSelectedConnectorId(Number(e.target.value))
                setPage(1)
              }}
              sx={{
                fontWeight: 700,
                fontSize: 14,
                borderRadius: 'var(--sf-radius-md, 8px)',
              }}
            >
              {connectors.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Hub sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant='body2' sx={{ fontWeight: 800 }}>
                      {c.name}
                    </Typography>
                    <Chip
                      label={c.type}
                      size='small'
                      sx={{
                        height: 18,
                        fontSize: 9,
                        fontWeight: 800,
                        ml: 1,
                        borderRadius: 'var(--sf-radius-xs, 4px)',
                      }}
                    />
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Paper>

        <Tooltip title={t('auth.admin.provisioning.logs.filters')}>
          <IconButton
            aria-label='Filter logs'
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 'var(--sf-radius-md, 8px)',
              width: 44,
              height: 44,
              minWidth: 44,
              minHeight: 44,
            }}
          >
            <FilterList />
          </IconButton>
        </Tooltip>
      </Box>

      {isConnectorsError && (
        <Alert
          severity='warning'
          sx={{ mb: 3, borderRadius: 'var(--sf-radius-md, 10px)' }}
          action={
            <Button color='inherit' size='small' onClick={() => void refetchConnectors()}>
              {t('auth.common.retry', 'Retry')}
            </Button>
          }
        >
          {(() => {
            const errObj = connectorsError as { data?: { error?: string }; response?: { data?: { error?: string } } } | null
            const code = errObj?.data?.error ?? errObj?.response?.data?.error
            return code === 'tenant_required'
              ? t(
                  'auth.admin.provisioning.tenant_required',
                  'An active organization is required to view provisioning sync logs.',
                )
              : t(
                  'auth.admin.provisioning.logs.load_error',
                  'Could not load directory connectors for sync logs.',
                )
          })()}
        </Alert>
      )}

      {/* ── Stat Cards ────────────────────────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          {
            label: t('auth.admin.provisioning.logs.stats.sync_count'),
            value: selectedConnectorId
              ? (connectors.find((c) => c.id === selectedConnectorId)?.sync_count ?? 0)
              : 0,
            icon: <Storage />,
            color: 'primary',
          },
          {
            label: t('auth.admin.provisioning.logs.stats.success_rate'),
            value:
              logs.length === 0
                ? '—'
                : `${Math.round((logs.filter((l) => l.status !== 'error').length / logs.length) * 100)}%`,
            icon: <CheckCircle />,
            color: 'success',
          },
          {
            label: t('auth.admin.provisioning.logs.stats.errors'),
            value: logs.filter((l) => l.status === 'error').length,
            icon: <ErrorIcon />,
            color: 'error',
          },
        ].map((stat, i) => (
          <Grid key={i} size={{ xs: 12, md: 4 }}>
            <Card
              sx={{
                p: 3,
                borderRadius: 'var(--sf-radius-lg, 16px)',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 2.5,
                transition: 'transform 0.2s',
                '&:hover': { transform: 'translateY(-4px)' },
              }}
            >
              <Avatar
                sx={{
                  bgcolor: alpha(
                    theme.palette[stat.color as 'primary' | 'success' | 'error'].main,
                    0.1,
                  ),
                  color: `${stat.color}.main`,
                  width: 56,
                  height: 56,
                  borderRadius: 'var(--sf-radius-md, 12px)',
                }}
              >
                {stat.icon}
              </Avatar>
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.075em',
                    color: 'text.secondary',
                    display: 'block',
                    mb: 0.5,
                  }}
                >
                  {stat.label}
                </Typography>
                <Typography variant='h5' sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}>
                  {stat.value}
                </Typography>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ── Table Card ────────────────────────────────────────────── */}
      <Card
        sx={{
          borderRadius: 'var(--sf-radius-lg, 16px)',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 'none',
        }}
      >
        <Box
          sx={{
            p: 3,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Settings color='primary' sx={{ fontSize: 24 }} />
          <Typography
            variant='h6'
            sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            {t('auth.admin.provisioning.logs.event_logs')}
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          {isLogsLoading ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <CircularProgress thickness={5} size={32} />
              <Typography variant='body2' color='text.secondary' sx={{ mt: 2, fontWeight: 700 }}>
                {t('auth.admin.provisioning.logs.messages.fetching')}
              </Typography>
            </Box>
          ) : logs.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  borderRadius: 'var(--sf-radius-lg, 24px)',
                }}
              >
                <History sx={{ color: 'primary.main', fontSize: 32 }} />
              </Avatar>
              <Typography variant='h6' sx={{ fontWeight: 800, mb: 0.5 }}>
                {t('auth.admin.provisioning.logs.no_logs_title')}
              </Typography>
              <Typography
                color='text.secondary'
                sx={{ fontWeight: 500, mb: 3, maxWidth: 400, mx: 'auto' }}
              >
                {t('auth.admin.provisioning.logs.no_logs_desc')}
              </Typography>
              <Button
                variant='contained'
                color='primary'
                startIcon={<PlayArrow />}
                disabled={syncMutation.isPending || !selectedConnectorId}
                onClick={() => selectedConnectorId && syncMutation.mutate(selectedConnectorId)}
                sx={{
                  borderRadius: 'var(--sf-radius-md, 8px)',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 3,
                  minHeight: 44,
                  boxShadow: (th) => `0 4px 14px 0 ${alpha(th.palette.primary.main, 0.35)}`,
                }}
              >
                {syncMutation.isPending
                  ? t('auth.admin.provisioning.logs.syncing', 'Syncing...')
                  : t('auth.admin.provisioning.logs.trigger_sync', 'Trigger Manual Sync Now')}
              </Button>
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 'var(--sf-radius-md, 12px)',
                  overflow: 'hidden',
                }}
              >
                <Table size='small'>
                  <TableHead sx={{ bgcolor: alpha(theme.palette.action.hover, 0.6) }}>
                    <TableRow>
                      <TableCell
                        sx={{
                          fontWeight: 800,
                          py: 2,
                          letterSpacing: '0.05em',
                          color: 'text.secondary',
                        }}
                      >
                        {t('auth.admin.provisioning.logs.table.timestamp').toUpperCase()}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 800,
                          py: 2,
                          letterSpacing: '0.05em',
                          color: 'text.secondary',
                        }}
                      >
                        {t('auth.admin.provisioning.logs.table.event').toUpperCase()}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 800,
                          py: 2,
                          letterSpacing: '0.05em',
                          color: 'text.secondary',
                        }}
                      >
                        {t('auth.admin.provisioning.logs.table.target').toUpperCase()}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 800,
                          py: 2,
                          letterSpacing: '0.05em',
                          color: 'text.secondary',
                        }}
                      >
                        {t('auth.admin.provisioning.logs.table.status').toUpperCase()}
                      </TableCell>
                      <TableCell
                        align='right'
                        sx={{
                          fontWeight: 800,
                          py: 2,
                          letterSpacing: '0.05em',
                          color: 'text.secondary',
                        }}
                      >
                        {t('auth.admin.provisioning.logs.table.details').toUpperCase()}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow
                        key={log.id}
                        hover
                        sx={{ '& td': { py: 2.5 }, '&:last-child td': { borderBottom: 'none' } }}
                      >
                        <TableCell>
                          <Typography variant='body2' sx={{ fontWeight: 700 }}>
                            {new Date(log.createdAt ?? log.created_at ?? log.timestamp ?? 0).toLocaleString()}
                          </Typography>
                        </TableCell>
                        <TableCell>{getEventChip(log.event || log.action || '')}</TableCell>
                        <TableCell>
                          <Typography
                            variant='body2'
                            sx={{
                              fontWeight: 800,
                              fontFamily: 'monospace',
                              bgcolor: alpha(theme.palette.action.hover, 0.8),
                              px: 1.25,
                              py: 0.5,
                              borderRadius: 'var(--sf-radius-xs, 4px)',
                              display: 'inline-block',
                              fontSize: '0.8rem',
                            }}
                          >
                            {log.target || t('auth.common.not_available') || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {log.status === 'success' ? (
                              <CheckCircle sx={{ color: 'success.main', fontSize: 18 }} />
                            ) : (
                              <ErrorIcon sx={{ color: 'error.main', fontSize: 18 }} />
                            )}
                            <Typography
                              variant='body2'
                              sx={{
                                fontWeight: 800,
                                color: log.status === 'success' ? 'success.dark' : 'error.dark',
                                textTransform: 'uppercase',
                                fontSize: 11,
                                letterSpacing: '0.02em',
                              }}
                            >
                              {t(String(log.status)).toUpperCase()}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align='right'>
                          <IconButton
                            size='small'
                            aria-label={t('auth.admin.provisioning.logs.actions.view_details', 'View log details')}
                            sx={{
                              width: 44,
                              height: 44,
                              minWidth: 44,
                              minHeight: 44,
                              borderRadius: 'var(--sf-radius-md, 8px)',
                              bgcolor: alpha(theme.palette.action.hover, 0.5),
                            }}
                          >
                            <ChevronRight fontSize='small' />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {pagination.lastPage > 1 && (
                <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
                  <Pagination
                    count={pagination.lastPage}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    sx={{
                      '& .MuiPaginationItem-root': {
                        fontWeight: 800,
                        borderRadius: 'var(--sf-radius-xs, 4px)',
                        minWidth: 36,
                        height: 36,
                      },
                      '& .Mui-selected': {
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: 'primary.main',
                        '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) },
                      },
                    }}
                  />
                </Box>
              )}
            </>
          )}
        </Box>
      </Card>

      {/* ── Troubleshooting Alert Section ──────────────────────────── */}
      <Card
        sx={{
          mt: 4,
          p: 3,
          borderRadius: 'var(--sf-radius-lg, 16px)',
          border: '1px solid',
          borderColor: alpha(theme.palette.info.main, 0.2),
          bgcolor: alpha(theme.palette.info.main, 0.03),
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          boxShadow: 'none',
        }}
      >
        <Avatar
          sx={{
            bgcolor: alpha(theme.palette.info.main, 0.1),
            color: 'info.main',
            width: 52,
            height: 52,
            borderRadius: 'var(--sf-radius-md, 12px)',
          }}
        >
          <Info />
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 800, mb: 0.5 }}>
            {t('auth.admin.provisioning.logs.helper_title')}
          </Typography>
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ fontWeight: 500, lineHeight: 1.5 }}
          >
            {t('auth.admin.provisioning.logs.helper_desc')}
          </Typography>
        </Box>
        <Button
          variant='outlined'
          color='info'
          sx={{
            fontWeight: 800,
            textTransform: 'none',
            borderRadius: 'var(--sf-radius-md, 8px)',
            px: 4,
            minHeight: 44,
          }}
        >
          {t('auth.common.documentation') || 'Documentation'}
        </Button>
      </Card>
    </Box>
  )
}

export default SyncLogsView
