import React, { useMemo, useState } from 'react'
import { Box, Typography } from '@mui/material'
import KeyOutlined from '@mui/icons-material/KeyOutlined'
import { useTranslation } from 'react-i18next'
import {
  AdminCollectionTable,
  AdminPageHeader,
  AdminSearchField,
  type AdminColumn,
} from '@auth/modules/authentication-core/components/shared/admin'
import { usePermissions } from '@auth/authorization-engine/hooks/useAdminQuery'

/**
 * Every permission the platform defines: `GET /api/v1/admin/permissions`, grouped by the resource it protects.
 * Read-only. Creating, renaming and deleting permissions, and granting or revoking them per role, were on routes
 * that are not on `/api/v1`, so those controls are gone rather than failing.
 */

interface PermissionRow {
  id: string | number
  name: string
  slug?: string
  resource?: string | null
  description?: string | null
}

export const PermissionRegistry: React.FC = () => {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const permissions = usePermissions()

  const rows = useMemo(() => {
    const all = (permissions.data?.data ?? []) as unknown as PermissionRow[]
    const needle = search.trim().toLowerCase()
    const matching = needle
      ? all.filter((row) =>
          [row.name, row.resource, row.description].some((field) =>
            (field ?? '').toLowerCase().includes(needle),
          ),
        )
      : all
    // By resource, then name, so related permissions sit together.
    return [...matching].sort(
      (a, b) =>
        (a.resource ?? '').localeCompare(b.resource ?? '') || a.name.localeCompare(b.name),
    )
  }, [permissions.data, search])

  const columns: AdminColumn<PermissionRow>[] = [
    {
      key: 'name',
      header: t('admin.permissions.name', 'Permission'),
      render: (row) => <Typography variant='body2' sx={{ fontFamily: 'monospace' }}>{row.name}</Typography>,
    },
    {
      key: 'resource',
      header: t('admin.permissions.resource', 'Resource'),
      render: (row) => row.resource ?? '—',
    },
    {
      key: 'description',
      header: t('admin.permissions.description', 'Description'),
      render: (row) => row.description ?? '',
    },
  ]

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<KeyOutlined />}
        title={t('admin.permissions.title', 'Permissions')}
        description={t('admin.permissions.subtitle', 'Everything a role can be allowed to do.')}
      />
      <Box sx={{ mb: 2 }}>
        <AdminSearchField
          value={search}
          onChange={setSearch}
          placeholder={t('admin.permissions.search', 'Search permissions')}
          ariaLabel={t('admin.permissions.search', 'Search permissions')}
        />
      </Box>
      <AdminCollectionTable
        ariaLabel={t('admin.permissions.title', 'Permissions')}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        loading={permissions.isLoading}
        error={permissions.error}
        onRetry={() => permissions.refetch()}
        emptyIcon={<KeyOutlined />}
        emptyTitle={t('admin.permissions.empty', 'No permissions found')}
        emptyDescription={t('admin.permissions.empty_desc', 'Nothing matches this search.')}
        footer={t('admin.pager.total', '{{count}} total', { count: rows.length })}
      />
    </Box>
  )
}

export default PermissionRegistry
