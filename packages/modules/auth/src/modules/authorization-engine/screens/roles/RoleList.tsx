import React, { useState } from 'react'
import { Box, Chip, Stack, Typography } from '@mui/material'
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined'
import { useTranslation } from 'react-i18next'
import {
  AdminCollectionTable,
  AdminPager,
  AdminPageHeader,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'
import { useRoles } from '@auth/authorization-engine/hooks/useAdminQuery'

/**
 * Roles and the permissions each one grants: `GET /api/v1/admin/roles`. Read-only. Editing a role, its
 * permissions and parents, duplicating or deleting one, and per-member overrides were on routes that are not on
 * `/api/v1` (only listing and creating a role are), so those controls are gone rather than failing.
 */

interface RoleRow {
  id: string | number
  name: string
  description?: string | null
  permissions?: Array<{ id: string | number; name: string }>
}

const PAGE_SIZE = 20
/** Permission chips shown per role before the rest are summarised. */
const CHIP_LIMIT = 4

export const RoleList: React.FC = () => {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const roles = useRoles({ page, limit: PAGE_SIZE })

  const body = roles.data?.data as { data?: RoleRow[]; meta?: Record<string, number> } | undefined
  const rows = body?.data ?? []
  const lastPage = body?.meta?.last_page ?? body?.meta?.lastPage ?? 1
  const total = body?.meta?.total ?? rows.length

  const columns: AdminColumn<RoleRow>[] = [
    {
      key: 'name',
      header: t('admin.roles.name', 'Role'),
      render: (row) => (
        <>
          <Typography variant='body2'>{row.name}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {row.description ?? ''}
          </Typography>
        </>
      ),
    },
    {
      key: 'permissions',
      header: t('admin.roles.permissions', 'Permissions'),
      render: (row) => {
        const permissions = row.permissions ?? []
        if (permissions.length === 0) return '—'
        return (
          <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap>
            {permissions.slice(0, CHIP_LIMIT).map((permission) => (
              <Chip key={permission.id} size='small' label={permission.name} />
            ))}
            {permissions.length > CHIP_LIMIT && (
              <Chip size='small' variant='outlined' label={`+${permissions.length - CHIP_LIMIT}`} />
            )}
          </Stack>
        )
      },
    },
  ]

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<AdminPanelSettingsOutlined />}
        title={t('admin.roles.title', 'Roles')}
        description={t('admin.roles.subtitle', 'What each role is allowed to do.')}
      />
      <AdminCollectionTable
        ariaLabel={t('admin.roles.title', 'Roles')}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        loading={roles.isLoading}
        error={roles.error}
        onRetry={() => roles.refetch()}
        emptyIcon={<AdminPanelSettingsOutlined />}
        emptyTitle={t('admin.roles.empty', 'No roles')}
        emptyDescription={t('admin.roles.empty_desc', 'No roles have been defined.')}
        footer={<AdminPager page={page} lastPage={lastPage} total={total} onPageChange={setPage} />}
      />
    </Box>
  )
}

export default RoleList
