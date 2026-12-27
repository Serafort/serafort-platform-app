import React, { useState } from 'react'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material'
import SyncAltOutlined from '@mui/icons-material/SyncAltOutlined'
import { useTranslation } from 'react-i18next'
import {
  AdminCollectionTable,
  AdminPageHeader,
  AdminStatusBadge,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'
import { useCreateSCIMToken, useRevokeSCIMToken, useSCIMTokens } from '../../hooks/useSCIMQuery'
import type { CreateSCIMTokenResponse, SCIMToken } from '../../types/scim.types'

/**
 * SCIM provisioning credentials: the bearer tokens an identity provider uses against `/scim/v2`
 * (`GET/POST /api/v1/admin/scim/tokens`, `DELETE .../tokens/:id`).
 *
 * A token is shown once, when it is created, and never again; only its label and dates are stored in the clear.
 * The connector settings form and connection test that used to be here called `/api/admin/.../scim` routes that
 * are not on `/api/v1`, so they are gone rather than failing. SCIM needs an organization context and the
 * `scim` plan feature: without either the list answers an error, which the table shows with a retry.
 */
export const SCIMConfiguration: React.FC = () => {
  const { t } = useTranslation()
  const tokens = useSCIMTokens()
  const create = useCreateSCIMToken()
  const revoke = useRevokeSCIMToken()

  const [creating, setCreating] = useState(false)
  const [label, setLabel] = useState('')
  const [issued, setIssued] = useState<CreateSCIMTokenResponse | null>(null)
  const [toRevoke, setToRevoke] = useState<SCIMToken | null>(null)

  const submit = () => {
    create.mutate(
      { label: label.trim() },
      {
        onSuccess: (response) => {
          setIssued(response.data)
          setCreating(false)
          setLabel('')
        },
      },
    )
  }

  const columns: AdminColumn<SCIMToken>[] = [
    {
      key: 'label',
      header: t('scim.tokens.label', 'Label'),
      render: (row) => <Typography variant='body2'>{row.label}</Typography>,
    },
    {
      key: 'created',
      header: t('scim.tokens.created', 'Created'),
      render: (row) => new Date(row.createdAt).toLocaleString(),
    },
    {
      key: 'lastUsed',
      header: t('scim.tokens.lastUsed', 'Last used'),
      render: (row) => (row.lastUsedAt ? new Date(row.lastUsedAt).toLocaleString() : '—'),
    },
    {
      key: 'expires',
      header: t('scim.tokens.expires', 'Expires'),
      render: (row) => (row.expiresAt ? new Date(row.expiresAt).toLocaleString() : '—'),
    },
    {
      key: 'status',
      header: t('scim.tokens.status', 'Status'),
      render: (row) => (
        <AdminStatusBadge
          tone={row.isActive && !row.revokedAt ? 'success' : 'neutral'}
          label={
            row.isActive && !row.revokedAt
              ? t('scim.tokens.active', 'Active')
              : t('scim.tokens.revoked', 'Revoked')
          }
        />
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) =>
        row.isActive && !row.revokedAt ? (
          <Button size='small' color='error' onClick={() => setToRevoke(row)}>
            {t('scim.tokens.revoke', 'Revoke')}
          </Button>
        ) : null,
    },
  ]

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<SyncAltOutlined />}
        title={t('scim.title', 'SCIM provisioning')}
        description={t(
          'scim.subtitle',
          'Bearer tokens your identity provider uses to create, update and deactivate users.',
        )}
        actions={
          <Button variant='contained' onClick={() => setCreating(true)}>
            {t('scim.tokens.create', 'Create token')}
          </Button>
        }
      />

      {issued && (
        <Alert severity='success' sx={{ mb: 2 }} onClose={() => setIssued(null)}>
          <AlertTitle>{t('scim.tokens.issuedTitle', 'Copy this token now')}</AlertTitle>
          {t('scim.tokens.issuedBody', 'It is shown once and cannot be retrieved again.')}
          <Box
            component='code'
            sx={{ display: 'block', mt: 1, p: 1, wordBreak: 'break-all', bgcolor: 'action.hover' }}
          >
            {issued.token}
          </Box>
        </Alert>
      )}

      <AdminCollectionTable
        ariaLabel={t('scim.title', 'SCIM provisioning')}
        rows={tokens.data?.data ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        loading={tokens.isLoading}
        error={tokens.error}
        onRetry={() => tokens.refetch()}
        emptyIcon={<SyncAltOutlined />}
        emptyTitle={t('scim.tokens.empty', 'No tokens')}
        emptyDescription={t(
          'scim.tokens.empty_desc',
          'Create a token to let your identity provider provision users.',
        )}
      />

      <Dialog open={creating} onClose={() => setCreating(false)} fullWidth maxWidth='xs'>
        <DialogTitle>{t('scim.tokens.create', 'Create token')}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin='dense'
            label={t('scim.tokens.label', 'Label')}
            helperText={t('scim.tokens.labelHelp', 'Say what uses it, for example "Okta production".')}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
          {create.error && (
            <Alert severity='error' sx={{ mt: 1 }}>
              {t('scim.tokens.createFailed', 'The token could not be created.')}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreating(false)}>{t('common.cancel', 'Cancel')}</Button>
          <Button variant='contained' disabled={!label.trim() || create.isPending} onClick={submit}>
            {t('scim.tokens.create', 'Create token')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={toRevoke !== null} onClose={() => setToRevoke(null)} fullWidth maxWidth='xs'>
        <DialogTitle>{t('scim.tokens.revokeTitle', 'Revoke this token?')}</DialogTitle>
        <DialogContent>
          <Typography variant='body2'>
            {t(
              'scim.tokens.revokeBody',
              'Your identity provider stops being able to provision users with it straight away.',
            )}
          </Typography>
          {revoke.error && (
            <Alert severity='error' sx={{ mt: 1 }}>
              {t('scim.tokens.revokeFailed', 'The token could not be revoked.')}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setToRevoke(null)}>{t('common.cancel', 'Cancel')}</Button>
          <Button
            color='error'
            variant='contained'
            disabled={revoke.isPending}
            onClick={() =>
              toRevoke && revoke.mutate(toRevoke.id, { onSuccess: () => setToRevoke(null) })
            }
          >
            {t('scim.tokens.revoke', 'Revoke')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default SCIMConfiguration
