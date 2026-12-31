import React, { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PeopleOutlined from '@mui/icons-material/PeopleOutlined'
import { useTranslation } from 'react-i18next'
import {
  AdminCollectionTable,
  AdminPager,
  AdminPageHeader,
  AdminSearchField,
  AdminStatusBadge,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'
import { useCreateUser } from '@auth/authorization-engine/hooks/useAdminQuery'
import { useUsersQuery } from '../../../hooks/useUserDirectoryQuery'
import type { UserDirectoryItemDTO, UserStatus } from '../../../types/userDirectory.types'

/**
 * The people in the organization: `GET /api/v1/admin/users`, searchable and filterable by status, a page at a
 * time. Read-only. The edit drawer, role assignment, bulk actions, suspension and password-reset buttons that
 * used to sit on this screen called routes that are not on `/api/v1` (only listing and creating a user are), so
 * they are gone rather than failing; they return with their routes.
 */

const STATUS_TONE: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
  ACTIVE: 'success',
  INACTIVE: 'neutral',
  SUSPENDED: 'error',
  BANNED: 'error',
}

const PAGE_SIZE = 20

export const UserList: React.FC = () => {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<UserStatus | 'ALL'>('ALL')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ firstname: '', lastname: '', email: '', password: '' })
  const [createError, setCreateError] = useState<string | null>(null)

  const users = useUsersQuery({ search: search.trim() || undefined, status, page, perPage: PAGE_SIZE })
  const createUser = useCreateUser({
    onSuccess: () => {
      setCreateOpen(false)
      setForm({ firstname: '', lastname: '', email: '', password: '' })
      setCreateError(null)
      void users.refetch()
    },
    onError: (err) => {
      setCreateError(err.message || t('admin.users.createFailed', 'Failed to create user.'))
    },
  })

  const handleCreateSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setCreateError(null)
    if (!form.firstname.trim() || !form.lastname.trim() || !form.email.trim() || form.password.length < 8) {
      setCreateError(t('admin.users.createValidation', 'Please fill all fields (password min. 8 characters).'))
      return
    }
    createUser.mutate({
      firstname: form.firstname.trim(),
      lastname: form.lastname.trim(),
      email: form.email.trim(),
      password: form.password,
    })
  }
  const rows = users.data?.data?.data ?? []
  // The backend's paginator meta is snake_case; the service passes it through as it came.
  const meta = (users.data?.data?.meta ?? {}) as Record<string, number | undefined>
  const lastPage = meta.last_page ?? meta.lastPage ?? 1
  const total = meta.total ?? rows.length

  const columns: AdminColumn<UserDirectoryItemDTO>[] = [
    {
      key: 'user',
      header: t('admin.users.user', 'User'),
      render: (row) => (
        <>
          <Typography variant='body2'>{row.fullName}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {row.email}
          </Typography>
        </>
      ),
    },
    {
      key: 'role',
      header: t('admin.users.role', 'Role'),
      render: (row) => row.roles[0]?.name ?? '—',
    },
    {
      key: 'status',
      header: t('admin.users.status', 'Status'),
      render: (row) => (
        <AdminStatusBadge tone={STATUS_TONE[row.status] ?? 'neutral'} label={row.status.toLowerCase()} />
      ),
    },
    {
      key: 'mfa',
      header: t('admin.users.mfa', 'MFA'),
      render: (row) => (
        <AdminStatusBadge
          tone={row.mfaEnabled ? 'success' : 'neutral'}
          label={row.mfaEnabled ? t('admin.users.mfaOn', 'On') : t('admin.users.mfaOff', 'Off')}
        />
      ),
    },
    {
      key: 'lastLogin',
      header: t('admin.users.lastLogin', 'Last sign-in'),
      render: (row) => (row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString() : '—'),
    },
  ]

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<PeopleOutlined />}
        title={t('admin.users.title', 'Users')}
        description={t('admin.users.subtitle', 'Everyone with an account in this organization.')}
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
            {t('admin.users.create', 'Create user')}
          </Button>
        }
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        sx={{ mb: 2 }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <AdminSearchField
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder={t('admin.users.search', 'Search by name or email')}
            ariaLabel={t('admin.users.search', 'Search by name or email')}
          />
        </Box>
        <Select
          size='small'
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as UserStatus | 'ALL')
            setPage(1)
          }}
          inputProps={{ 'aria-label': t('admin.users.filterStatus', 'Status') }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value='ALL'>{t('admin.users.allStatuses', 'All statuses')}</MenuItem>
          <MenuItem value='ACTIVE'>{t('admin.users.statusActive', 'Active')}</MenuItem>
          <MenuItem value='INACTIVE'>{t('admin.users.statusInactive', 'Inactive')}</MenuItem>
          <MenuItem value='SUSPENDED'>{t('admin.users.statusSuspended', 'Suspended')}</MenuItem>
        </Select>
      </Stack>

      <AdminCollectionTable
        ariaLabel={t('admin.users.title', 'Users')}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        loading={users.isLoading}
        error={users.error}
        onRetry={() => users.refetch()}
        emptyIcon={<PeopleOutlined />}
        emptyTitle={t('admin.users.empty', 'No users found')}
        emptyDescription={t('admin.users.empty_desc', 'Nobody matches this search.')}
        footer={<AdminPager page={page} lastPage={lastPage} total={total} onPageChange={setPage} />}
      />

      <Dialog
        open={createOpen}
        onClose={() => !createUser.isPending && setCreateOpen(false)}
        fullWidth
        maxWidth='xs'
      >
        <form onSubmit={handleCreateSubmit} noValidate>
          <DialogTitle>{t('admin.users.createTitle', 'Create user')}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {createError && <Alert severity='error'>{createError}</Alert>}
              <Stack direction='row' spacing={2}>
                <TextField
                  label={t('admin.users.firstName', 'First name')}
                  value={form.firstname}
                  onChange={(e) => setForm((f) => ({ ...f, firstname: e.target.value }))}
                  required
                  fullWidth
                  size='small'
                />
                <TextField
                  label={t('admin.users.lastName', 'Last name')}
                  value={form.lastname}
                  onChange={(e) => setForm((f) => ({ ...f, lastname: e.target.value }))}
                  required
                  fullWidth
                  size='small'
                />
              </Stack>
              <TextField
                label={t('admin.users.email', 'Email')}
                type='email'
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
                fullWidth
                size='small'
              />
              <TextField
                label={t('admin.users.password', 'Temporary password')}
                type='password'
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
                fullWidth
                size='small'
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setCreateOpen(false)} disabled={createUser.isPending}>
              {t('common.cancel', 'Cancel')}
            </Button>
            <Button type='submit' variant='contained' disabled={createUser.isPending}>
              {createUser.isPending
                ? t('admin.users.creating', 'Creating...')
                : t('admin.users.create', 'Create user')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}

export default UserList
