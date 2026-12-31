import React, { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AddOutlined from '@mui/icons-material/AddOutlined'
import BusinessOutlined from '@mui/icons-material/BusinessOutlined'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient, ENDPOINTS } from '@serafort/platform-core'
import {
  AdminCollectionTable,
  AdminPageHeader,
  AdminStatusBadge,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'

/**
 * The organizations the signed-in user belongs to or administers: `GET /api/v1/b2b/organizations`, which
 * answers `{ organizations }`. Read-only: creating, editing and deleting organizations, invitations and domain
 * verification were on routes that are not on `/api/v1` (only list, create, show, tree and portal config are),
 * so those buttons are gone rather than failing.
 */

interface OrganizationRow {
  id: string
  name: string
  slug?: string | null
  status?: string | null
  environment?: string | null
  parentId?: string | null
}

const ORGANIZATIONS_KEY = ['b2b', 'organizations'] as const

const STATUS_TONE: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
  active: 'success',
  suspended: 'error',
  pending: 'warning',
}

export const OrganizationListDashboard: React.FC = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [createError, setCreateError] = useState<string | null>(null)

  const organizations = useQuery({
    queryKey: ORGANIZATIONS_KEY,
    queryFn: async () => {
      const response = await apiClient.get<{ organizations?: OrganizationRow[] }>(
        ENDPOINTS.b2b.organizations,
      )
      return response.data?.organizations ?? []
    },
    staleTime: 30000,
  })

  const createOrg = useMutation({
    mutationFn: async (payload: { name: string; slug?: string }) => {
      return apiClient.post(ENDPOINTS.b2b.organizations, payload)
    },
    onSuccess: () => {
      setCreateOpen(false)
      setName('')
      setSlug('')
      setCreateError(null)
      void queryClient.invalidateQueries({ queryKey: ORGANIZATIONS_KEY })
    },
    onError: (err: unknown) => {
      setCreateError(
        err instanceof Error
          ? err.message
          : t('admin.organizations.createFailed', 'Failed to create organization.'),
      )
    },
  })

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault()
    setCreateError(null)
    if (!name.trim()) {
      setCreateError(t('admin.organizations.nameRequired', 'Organization name is required.'))
      return
    }
    createOrg.mutate({
      name: name.trim(),
      slug: slug.trim() || undefined,
    })
  }

  const columns: AdminColumn<OrganizationRow>[] = [
    {
      key: 'name',
      header: t('admin.organizations.name', 'Organization'),
      render: (row) => (
        <>
          <Typography variant='body2'>{row.name}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {row.slug ?? ''}
          </Typography>
        </>
      ),
    },
    {
      key: 'environment',
      header: t('admin.organizations.environment', 'Environment'),
      render: (row) => row.environment ?? '—',
    },
    {
      key: 'status',
      header: t('admin.organizations.status', 'Status'),
      render: (row) => {
        const status = (row.status ?? 'active').toLowerCase()
        return <AdminStatusBadge tone={STATUS_TONE[status] ?? 'neutral'} label={status} />
      },
    },
  ]

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<BusinessOutlined />}
        title={t('admin.organizations.title', 'Organizations')}
        description={t(
          'admin.organizations.subtitle',
          'The organizations you belong to or administer.',
        )}
        actions={
          <Button
            variant='contained'
            startIcon={<AddOutlined />}
            onClick={() => {
              setCreateError(null)
              setCreateOpen(true)
            }}
            sx={{ minHeight: 40, textTransform: 'none', fontWeight: 700 }}
          >
            {t('admin.organizations.create', 'Create organization')}
          </Button>
        }
      />
      <AdminCollectionTable
        ariaLabel={t('admin.organizations.title', 'Organizations')}
        rows={organizations.data ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        loading={organizations.isLoading}
        error={organizations.error}
        onRetry={() => organizations.refetch()}
        emptyIcon={<BusinessOutlined />}
        emptyTitle={t('admin.organizations.empty', 'No organizations')}
        emptyDescription={t(
          'admin.organizations.empty_desc',
          'You are not a member of any organization yet.',
        )}
      />

      <Dialog
        open={createOpen}
        onClose={() => !createOrg.isPending && setCreateOpen(false)}
        fullWidth
        maxWidth='xs'
      >
        <form onSubmit={handleCreate} noValidate>
          <DialogTitle>{t('admin.organizations.createTitle', 'Create organization')}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {createError && <Alert severity='error'>{createError}</Alert>}
              <TextField
                label={t('admin.organizations.name', 'Organization name')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                fullWidth
                size='small'
              />
              <TextField
                label={t('admin.organizations.slug', 'Slug (optional)')}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder='acme-corp'
                fullWidth
                size='small'
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setCreateOpen(false)} disabled={createOrg.isPending}>
              {t('common.cancel', 'Cancel')}
            </Button>
            <Button type='submit' variant='contained' disabled={createOrg.isPending}>
              {createOrg.isPending
                ? t('admin.organizations.creating', 'Creating...')
                : t('admin.organizations.create', 'Create organization')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

export default OrganizationListDashboard
