import React, { useState, useMemo } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Avatar,
  alpha,
  Stack,
  IconButton,
  Chip,
  Divider,
  Alert,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
} from '@mui/material'
import Add from '@mui/icons-material/Add'
import Sync from '@mui/icons-material/Sync'
import History from '@mui/icons-material/History'
import CheckCircle from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import CloudDone from '@mui/icons-material/CloudDone'
import Security from '@mui/icons-material/Security'
import Settings from '@mui/icons-material/Settings'
import ArrowForward from '@mui/icons-material/ArrowForward'
import CloudQueue from '@mui/icons-material/CloudQueue'
import Close from '@mui/icons-material/Close'
import Hub from '@mui/icons-material/Hub'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import {
  useProvisioningConnectors,
  useSyncProvisioningConnector,
  useCreateProvisioningConnector,
  useProvisioningConnectorLogs,
} from '../../hooks/useProvisioningQuery'
import type { Connector, ConnectorLog } from '@auth/authorization-engine/services/adminService'
import { AdminStatusBadge } from '@auth/authentication-core/components/shared/admin'
import logger from '@idaas/authentication-core/utils/logger'
import Path from '../path'
import { unwrapList } from '../../utils/unwrapList'

// ─── Skeleton Loader ──────────────────────────────────────────────────
function ConnectorSkeleton() {
  return (
    <Card
      sx={{
        borderRadius: 'var(--sf-radius-lg, 16px)',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
          <Skeleton variant='rounded' width={48} height={48} sx={{ borderRadius: 'var(--sf-radius-md, 8px)' }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton width='60%' height={24} />
            <Skeleton width='30%' height={16} />
          </Box>
        </Box>
        <Skeleton width='100%' height={32} sx={{ mb: 2 }} />
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 6 }}>
            <Skeleton variant='rounded' height={64} />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Skeleton variant='rounded' height={64} />
          </Grid>
        </Grid>
        <Divider sx={{ mb: 2 }} />
        <Skeleton width='40%' height={20} />
      </CardContent>
    </Card>
  )
}

// ─── Status Chip ──────────────────────────────────────────────────────
function StatusChip({ status }: { status: string }) {
  const { t } = useTranslation('auth')
  const map: Record<
    string,
    { label: string; color: 'success' | 'error' | 'warning' | 'default'; icon: React.ReactElement }
  > = {
    active: {
      label: t('auth.admin.provisioning.scim.status_active'),
      color: 'success',
      icon: <CheckCircle sx={{ fontSize: 14 }} />,
    },
    error: {
      label: t('auth.common.error') || 'ERROR',
      color: 'error',
      icon: <ErrorIcon sx={{ fontSize: 14 }} />,
    },
    inactive: {
      label: t('auth.admin.provisioning.scim.status_inactive'),
      color: 'default',
      icon: <CloudQueue sx={{ fontSize: 14 }} />,
    },
  }
  const cfg = map[status] ?? map.inactive
  return (
    <Chip
      label={cfg.label}
      size='small'
      color={cfg.color}
      variant='outlined'
      icon={cfg.icon}
      sx={{ fontWeight: 800, height: 22, borderRadius: 'var(--sf-radius-xs, 4px)' }}
    />
  )
}

// ─── Sync Logs Dialog ─────────────────────────────────────────────────
function SyncLogsDialog({
  open,
  onClose,
  connectorId,
  connectorName,
}: {
  open: boolean
  onClose: () => void
  connectorId: number
  connectorName: string
}) {
  const { t } = useTranslation('auth')
  const { data, isLoading } = useProvisioningConnectorLogs(connectorId)
  const logs: ConnectorLog[] = unwrapList<ConnectorLog>(data?.data)

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='md'
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 'var(--sf-radius-lg, 16px)' } } }}
    >
      <DialogTitle
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <History color='primary' sx={{ fontSize: 24 }} />
          <Typography variant='h6' sx={{ fontWeight: 800 }}>
            {t('auth.admin.provisioning.dashboard.dialogs.logs.title')} &ldquo;{connectorName}
            &rdquo;
          </Typography>
        </Box>
        <IconButton
          aria-label='Close sync logs'
          onClick={onClose}
          size='small'
          sx={{ minWidth: 44, minHeight: 44 }}
        >
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 0 }}>
        {isLoading ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CircularProgress size={32} thickness={5} />
          </Box>
        ) : logs.length === 0 ? (
          <Box sx={{ p: 4 }}>
            <Alert severity='info' sx={{ borderRadius: 'var(--sf-radius-md, 10px)', fontWeight: 600 }}>
              {t('auth.admin.provisioning.dashboard.dialogs.logs.no_logs')}
            </Alert>
          </Box>
        ) : (
          <TableContainer>
            <Table size='small'>
              <TableHead sx={{ bgcolor: (theme) => alpha(theme.palette.action.hover, 0.6) }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, py: 2 }}>
                    {t('auth.admin.provisioning.logs.table.event').toUpperCase()}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>
                    {t('auth.admin.provisioning.logs.table.target').toUpperCase()}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>
                    {t('auth.admin.provisioning.logs.table.status').toUpperCase()}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>
                    {t('auth.admin.provisioning.logs.table.timestamp').toUpperCase()}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant='body2' sx={{ fontWeight: 700 }}>
                        {(log.action || '').toUpperCase()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant='body2'
                        sx={{ fontWeight: 800, fontFamily: 'monospace', fontSize: 13 }}
                      >
                        {log.details || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <AdminStatusBadge
                        tone={log.status === 'success' ? 'success' : 'error'}
                        label={log.status.toUpperCase()}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant='caption'
                        sx={{ fontWeight: 600, color: 'text.secondary' }}
                      >
                        {new Date(log.created_at).toLocaleString()}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={onClose}
          sx={{
            minHeight: 44,
            px: 3,
            textTransform: 'none',
            fontWeight: 800,
            borderRadius: 'var(--sf-radius-md, 8px)',
          }}
        >
          {t('auth.admin.provisioning.dashboard.dialogs.logs.close')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

// ─── Add Connector Dialog ─────────────────────────────────────────────
function AddConnectorDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: () => void
}) {
  const { t } = useTranslation('auth')
  const [name, setName] = useState('')
  const [type, setType] = useState<Connector['type']>('azure_ad')
  const [orgId, setOrgId] = useState('')

  const createMutation = useCreateProvisioningConnector({
    onSuccess: () => {
      toast.success(t('auth.admin.provisioning.dashboard.dialogs.add.success'))
      setName('')
      setType('azure_ad')
      setOrgId('')
      onCreated()
      onClose()
    },
    onError: (error: unknown) => {
      logger.error('Failed to create connector', { error })
      toast.error(t('auth.admin.provisioning.dashboard.dialogs.add.error'))
    },
  })

  const handleSubmit = () => {
    if (!name.trim() || !orgId.trim()) return
    createMutation.mutate({
      name: name.trim(),
      type,
      organizationId: parseInt(orgId, 10),
      config: {},
    })
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 'var(--sf-radius-lg, 16px)' } } }}
    >
      <DialogTitle
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Add color='primary' sx={{ fontSize: 24 }} />
          <Typography variant='h6' sx={{ fontWeight: 800 }}>
            {t('auth.admin.provisioning.dashboard.dialogs.add.title')}
          </Typography>
        </Box>
        <IconButton
          aria-label='Close add connector'
          onClick={onClose}
          size='small'
          sx={{ minWidth: 44, minHeight: 44 }}
        >
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 3 }}>
        <Stack spacing={3.5} sx={{ mt: 1 }}>
          <TextField
            label={t('auth.admin.provisioning.dashboard.dialogs.add.name_label')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            placeholder={t('auth.admin.provisioning.dashboard.dialogs.add.name_placeholder')}
            required
            slotProps={{
              input: { sx: { borderRadius: 'var(--sf-radius-md, 8px)', fontWeight: 600 } },
              inputLabel: { sx: { fontWeight: 700 } },
            }}
          />
          <FormControl fullWidth>
            <InputLabel sx={{ fontWeight: 700 }}>
              {t('auth.admin.provisioning.dashboard.dialogs.add.type_label')}
            </InputLabel>
            <Select
              value={type}
              label={t('auth.admin.provisioning.dashboard.dialogs.add.type_label')}
              onChange={(e) => setType(e.target.value as Connector['type'])}
              sx={{ borderRadius: 'var(--sf-radius-md, 8px)', fontWeight: 700 }}
            >
              <MenuItem value='azure_ad' sx={{ fontWeight: 700 }}>
                {t('auth.admin.provisioning.dashboard.dialogs.add.types.azure')}
              </MenuItem>
              <MenuItem value='okta' sx={{ fontWeight: 700 }}>
                {t('auth.admin.provisioning.dashboard.dialogs.add.types.okta')}
              </MenuItem>
              <MenuItem value='google' sx={{ fontWeight: 700 }}>
                {t('auth.admin.provisioning.dashboard.dialogs.add.types.google')}
              </MenuItem>
              <MenuItem value='ldap' sx={{ fontWeight: 700 }}>
                {t('auth.admin.provisioning.dashboard.dialogs.add.types.ldap')}
              </MenuItem>
              <MenuItem value='scim' sx={{ fontWeight: 700 }}>
                {t('auth.admin.provisioning.dashboard.dialogs.add.types.scim')}
              </MenuItem>
            </Select>
          </FormControl>
          <TextField
            label={t('auth.admin.provisioning.dashboard.dialogs.add.org_label')}
            value={orgId}
            onChange={(e) => setOrgId(e.target.value)}
            fullWidth
            type='number'
            placeholder={t('auth.admin.provisioning.dashboard.dialogs.add.org_placeholder')}
            required
            helperText={t('auth.admin.provisioning.dashboard.dialogs.add.org_helper')}
            slotProps={{
              input: { sx: { borderRadius: 'var(--sf-radius-md, 8px)', fontWeight: 600 } },
              inputLabel: { sx: { fontWeight: 700 } },
            }}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2.5 }}>
        <Button
          onClick={onClose}
          sx={{
            minHeight: 48,
            px: 3,
            textTransform: 'none',
            fontWeight: 800,
            borderRadius: 'var(--sf-radius-md, 8px)',
          }}
        >
          {t('auth.admin.provisioning.dashboard.dialogs.add.cancel')}
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={!name.trim() || !orgId.trim() || createMutation.isPending}
          sx={{
            bgcolor: 'primary.main',
            boxShadow: (theme) => `0 8px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
            fontWeight: 800,
            textTransform: 'none',
            px: 4,
            height: 48,
            minHeight: 48,
            borderRadius: 'var(--sf-radius-md, 8px)',
          }}
        >
          {createMutation.isPending
            ? t('auth.admin.provisioning.dashboard.dialogs.add.submitting')
            : t('auth.admin.provisioning.dashboard.dialogs.add.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

// ─── Main Component ───────────────────────────────────────────────────
export default function DirectorySyncDashboard() {
  const navigate = useNavigate()
  const { t } = useTranslation('auth')
  const { data: connectorsData, isLoading, isError, error, refetch } = useProvisioningConnectors()
  const [syncingId, setSyncingId] = useState<number | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [logsOpen, setLogsOpen] = useState(false)
  const [logsConnector, setLogsConnector] = useState<{ id: number; name: string } | null>(null)

  const syncMutation = useSyncProvisioningConnector({
    onSuccess: () => {
      toast.success(t('auth.admin.provisioning.dashboard.messages.sync_started'))
      setSyncingId(null)
      refetch()
    },
    onError: (error: unknown) => {
      logger.error('Directory sync failed', { error })
      toast.error(t('auth.admin.provisioning.dashboard.messages.sync_failed'))
      setSyncingId(null)
    },
  })

  const connectors = useMemo<Connector[]>(
    () => unwrapList<Connector>(connectorsData?.data),
    [connectorsData],
  )

  const handleSync = (id: number) => {
    setSyncingId(id)
    syncMutation.mutate(id)
  }

  // ── Derived stats ─────────────────────────────────────────────────
  const statsValues = useMemo(() => {
    const activeCount = connectors.filter((c: Connector) => c.status === 'active').length
    const totalSynced = connectors.reduce(
      (sum: number, c: Connector) => sum + (c.sync_count ?? 0),
      0,
    )
    // With no connectors there is nothing to rate: "0%" reads as a failure,
    // so show an em dash until at least one connector exists.
    const successRate =
      connectors.length > 0
        ? `${Math.round((activeCount / connectors.length) * 100)}%`
        : '—'
    return {
      totalSynced: totalSynced.toLocaleString(),
      activeRatio: `${activeCount}/${connectors.length}`,
      successRate,
    }
  }, [connectors])

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}
    >
      <style>
        {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
      </style>

      {/* ── Dialogs ──────────────────────────────────────────────────── */}
      <AddConnectorDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => refetch()}
      />
      {logsConnector && (
        <SyncLogsDialog
          open={logsOpen}
          onClose={() => {
            setLogsOpen(false)
            setLogsConnector(null)
          }}
          connectorId={logsConnector.id}
          connectorName={logsConnector.name}
        />
      )}

      {/* ── Pattern 1: Page Header ───────────────────────────────────── */}
      <Box
        sx={{
          mb: 5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              borderRadius: 'var(--sf-radius-lg, 24px)',
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
              color: 'primary.main',
              boxShadow: (theme) => `0 12px 24px ${alpha(theme.palette.primary.main, 0.18)}`,
            }}
          >
            <CloudDone sx={{ fontSize: 32 }} />
          </Avatar>
          <Box>
            <Typography
              variant='h4'
              sx={{
                fontWeight: 800,
                mb: 0.5,
                letterSpacing: '-0.027em',
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              {t('auth.admin.provisioning.dashboard.title')}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ fontWeight: 500 }}>
              {t('auth.admin.provisioning.dashboard.subtitle')}
            </Typography>
          </Box>
        </Box>
        <Stack direction='row' spacing={2} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant='outlined'
            startIcon={<History />}
            onClick={() => navigate(Path.syncLogs)}
            sx={{
              height: 48,
              minHeight: 48,
              px: 3.5,
              borderRadius: 'var(--sf-radius-md, 8px)',
              fontWeight: 800,
              textTransform: 'none',
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
              },
              flex: { xs: 1, sm: 'none' },
            }}
          >
            {t('auth.admin.provisioning.dashboard.sync_logs')}
          </Button>
          <Button
            variant='contained'
            startIcon={<Add />}
            onClick={() => setAddOpen(true)}
            sx={{
              bgcolor: 'primary.main',
              boxShadow: (theme) => `0 8px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
              '&:hover': { bgcolor: 'primary.dark' },
              height: 48,
              minHeight: 48,
              px: 4,
              borderRadius: 'var(--sf-radius-md, 8px)',
              fontWeight: 800,
              textTransform: 'none',
              flex: { xs: 1, sm: 'none' },
            }}
          >
            {t('auth.admin.provisioning.dashboard.add_connector')}
          </Button>
        </Stack>
      </Box>

      <Grid container spacing={3} sx={{ mb: 6 }}>
        {[
          {
            label: t('auth.admin.provisioning.dashboard.stats.total_users'),
            value: statsValues.totalSynced,
            icon: <CheckCircle />,
            color: 'success' as const,
          },
          {
            label: t('auth.admin.provisioning.dashboard.stats.active_connectors'),
            value: statsValues.activeRatio,
            icon: <Sync />,
            color: 'primary' as const,
          },
          {
            label: t('auth.admin.provisioning.dashboard.stats.success_rate'),
            value: statsValues.successRate,
            icon: <Security />,
            color: 'info' as const,
          },
        ].map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, md: 4 }}>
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
              }}
            >
              <Avatar
                sx={{
                  bgcolor: (theme) => alpha(theme.palette[stat.color].main, 0.1),
                  color: `${stat.color}.main`,
                  width: 60,
                  height: 60,
                  borderRadius: 'var(--sf-radius-md, 12px)',
                }}
              >
                {stat.icon}
              </Avatar>
              <Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.075em',
                    display: 'block',
                    mb: 0.5,
                  }}
                >
                  {stat.label}
                </Typography>
                <Typography variant='h5' sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}>
                  {isLoading ? <Skeleton width={60} /> : stat.value}
                </Typography>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3.5 }}>
        <Sync color='primary' sx={{ fontSize: 24 }} />
        <Typography
          variant='h6'
          sx={{
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          {t('auth.admin.provisioning.connectors.title')}
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 6 }}>
        {isLoading ? (
          <>
            <Grid size={{ xs: 12, md: 6 }}>
              <ConnectorSkeleton />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <ConnectorSkeleton />
            </Grid>
          </>
        ) : isError ? (
          <Grid size={{ xs: 12 }}>
            <Alert
              severity='warning'
              sx={{ borderRadius: 'var(--sf-radius-md, 10px)', p: 2, fontWeight: 600 }}
              action={
                <Button color='inherit' size='small' onClick={() => void refetch()}>
                  {t('auth.common.retry', 'Retry')}
                </Button>
              }
            >
              {(() => {
                const errObj = error as { data?: { error?: string }; response?: { data?: { error?: string } } } | null
                const code = errObj?.data?.error ?? errObj?.response?.data?.error
                return code === 'tenant_required'
                  ? t(
                      'auth.admin.provisioning.tenant_required',
                      'An active organization is required to manage directory connectors.',
                    )
                  : t(
                      'auth.admin.provisioning.load_error',
                      'Could not load directory connectors. Please try again.',
                    )
              })()}
            </Alert>
          </Grid>
        ) : connectors.length === 0 ? (
          <Grid size={{ xs: 12 }}>
            <Alert severity='info' sx={{ borderRadius: 'var(--sf-radius-md, 10px)', p: 2, fontWeight: 600 }}>
              {t('auth.admin.provisioning.dashboard.empty')}
            </Alert>
          </Grid>
        ) : (
          connectors.map((conn: Connector) => {
            const isSyncing = syncingId === conn.id && syncMutation.isPending
            return (
              <Grid key={conn.id} size={{ xs: 12, md: 6 }}>
                <Card
                  sx={{
                    borderRadius: 'var(--sf-radius-lg, 16px)',
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: 'none',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      borderColor: 'primary.main',
                      transform: 'translateY(-6px)',
                      boxShadow: (theme) =>
                        `0 14px 44px -10px ${alpha(theme.palette.primary.main, 0.12)}`,
                    },
                  }}
                >
                  <CardContent sx={{ p: 3.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3.5 }}>
                      <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'center' }}>
                        <Avatar
                          sx={{
                            width: 52,
                            height: 52,
                            borderRadius: 'var(--sf-radius-md, 10px)',
                            bgcolor: (theme) => alpha(theme.palette.action.hover, 0.7),
                            color: 'primary.main',
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          <Hub sx={{ fontSize: 26 }} />
                        </Avatar>
                        <Box>
                          <Typography variant='h6' sx={{ fontWeight: 800, mb: 0.25 }}>
                            {conn.name}
                          </Typography>
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {conn.type.replace('_', ' ')}
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton
                        aria-label={`Sync ${conn.name}`}
                        onClick={() => handleSync(conn.id)}
                        disabled={isSyncing}
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 'var(--sf-radius-md, 8px)',
                          width: 44,
                          height: 44,
                          bgcolor: (theme) => alpha(theme.palette.action.hover, 0.4),
                        }}
                      >
                        <Sync
                          sx={{
                            fontSize: 22,
                            animation: isSyncing ? 'spin 1.5s linear infinite' : 'none',
                          }}
                        />
                      </IconButton>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 3.5,
                      }}
                    >
                      <Typography
                        variant='caption'
                        sx={{
                          fontWeight: 800,
                          color: 'text.secondary',
                          textTransform: 'uppercase',
                          letterSpacing: '0.075em',
                        }}
                      >
                        {t('auth.admin.provisioning.dashboard.connector_card.status_label')}
                      </Typography>
                      <StatusChip status={conn.status} />
                    </Box>

                    <Grid container spacing={2.5} sx={{ mb: 4 }}>
                      <Grid size={{ xs: 6 }}>
                        <Card
                          variant='outlined'
                          sx={{
                            p: 2,
                            borderRadius: 'var(--sf-radius-md, 8px)',
                            bgcolor: (theme) => alpha(theme.palette.action.hover, 0.3),
                            borderStyle: 'dashed',
                          }}
                        >
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{
                              display: 'block',
                              mb: 0.5,
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {t('auth.admin.provisioning.dashboard.connector_card.last_sync')}
                          </Typography>
                          <Typography variant='body2' sx={{ fontWeight: 800, fontSize: 13 }}>
                            {conn.last_sync_at
                              ? new Date(conn.last_sync_at).toLocaleDateString()
                              : t('auth.admin.provisioning.dashboard.connector_card.never')}
                          </Typography>
                        </Card>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <Card
                          variant='outlined'
                          sx={{
                            p: 2,
                            borderRadius: 'var(--sf-radius-md, 8px)',
                            bgcolor: (theme) => alpha(theme.palette.action.hover, 0.3),
                            borderStyle: 'dashed',
                          }}
                        >
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{
                              display: 'block',
                              mb: 0.5,
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {t('auth.admin.provisioning.dashboard.connector_card.sync_count')}
                          </Typography>
                          <Typography variant='h6' sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                            {conn.sync_count ?? 0}
                          </Typography>
                        </Card>
                      </Grid>
                    </Grid>

                    <Divider sx={{ mb: 2.5, borderStyle: 'dotted' }} />

                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircle
                          sx={{
                            color: conn.status === 'active' ? 'success.main' : 'text.disabled',
                            fontSize: 16,
                          }}
                        />
                        <Typography
                          variant='caption'
                          sx={{ fontWeight: 800, color: 'text.secondary' }}
                        >
                          {conn.status === 'active'
                            ? t('auth.admin.provisioning.dashboard.connector_card.healthy')
                            : conn.error_message ||
                              t('auth.admin.provisioning.dashboard.connector_card.standby') ||
                              'STANDBY'}
                        </Typography>
                      </Box>
                      <Button
                        size='small'
                        endIcon={<ArrowForward />}
                        onClick={() =>
                          navigate(Path.connectorDetail.replace(':id', String(conn.id)))
                        }
                        sx={{
                          textTransform: 'none',
                          fontWeight: 800,
                          borderRadius: 'var(--sf-radius-md, 8px)',
                          minHeight: 44,
                          px: 2,
                        }}
                      >
                        {t('auth.admin.provisioning.dashboard.connector_card.manage')}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )
          })
        )}

        <Grid size={{ xs: 12 }}>
          <Card
            sx={{
              p: 4,
              borderRadius: 'var(--sf-radius-lg, 16px)',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
              display: 'flex',
              alignItems: { xs: 'flex-start', md: 'center' },
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              gap: 4,
            }}
          >
            <Box sx={{ display: 'flex', gap: 3.5, alignItems: 'center' }}>
              <Avatar
                sx={{
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                  color: 'primary.main',
                  width: 64,
                  height: 64,
                  borderRadius: 'var(--sf-radius-md, 14px)',
                  boxShadow: (theme) => `0 8px 20px ${alpha(theme.palette.primary.main, 0.15)}`,
                }}
              >
                <Settings sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography
                  variant='h6'
                  sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.01em' }}
                >
                  {t('auth.admin.provisioning.dashboard.scim_promo.title')}
                </Typography>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{ maxWidth: 600, fontWeight: 500, lineHeight: 1.6 }}
                >
                  {t('auth.admin.provisioning.dashboard.scim_promo.subtitle')}
                </Typography>
              </Box>
            </Box>
            <Button
              variant='contained'
              color='primary'
              onClick={() => navigate(Path.scim)}
              sx={{
                height: 48,
                minHeight: 48,
                px: 4,
                borderRadius: 'var(--sf-radius-md, 8px)',
                fontWeight: 800,
                textTransform: 'none',
                bgcolor: 'primary.main',
                color: '#FFFFFF',
                boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.primary.main, 0.25)}`,
                whiteSpace: 'nowrap',
                minWidth: 180,
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              }}
            >
              {t('auth.admin.provisioning.dashboard.scim_promo.configure')}
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
