import React, { useState } from 'react'
import { Box, MenuItem, Select, Stack, Typography } from '@mui/material'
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

  const users = useUsersQuery({ search: search.trim() || undefined, status, page, perPage: PAGE_SIZE })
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
      />

      <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap' sx={{ mb: 2 }}>
        <AdminSearchField
          value={search}
          onChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          placeholder={t('admin.users.search', 'Search by name or email')}
          ariaLabel={t('admin.users.search', 'Search by name or email')}
        />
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
    </Box>
  )
}

export default UserList
