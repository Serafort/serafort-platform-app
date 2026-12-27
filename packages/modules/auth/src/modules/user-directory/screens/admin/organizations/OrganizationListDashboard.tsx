import React from 'react'
import { Box, Typography } from '@mui/material'
import BusinessOutlined from '@mui/icons-material/BusinessOutlined'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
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
    </Box>
  )
}

export default OrganizationListDashboard
