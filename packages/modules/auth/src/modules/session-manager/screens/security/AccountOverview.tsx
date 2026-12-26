import React, { useMemo } from 'react'
import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Skeleton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined'
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline'
import Refresh from '@mui/icons-material/Refresh'
import { useAppStore } from '@serafort/platform-store'
import { useGetUser } from '../../../user-directory/hooks'
import type { UserDTO } from '../../../authentication-core/types/api.types'

/**
 * The page a user lands on after signing in (`AppPaths.session.overview`, `/auth/account`).
 *
 * It shows who is signed in, from `GET /api/v1/auth/me`, and nothing the v1 API cannot back. The previous
 * screen also summarised sessions, personal tokens, linked accounts, passkeys, MFA methods and recent
 * activity; none of those routes exist on /api/v1 any more, so each card failed and the page that every
 * sign-in redirects to was an error. That version is parked in `_retired/` with the other screens that
 * need those routes, and the cards come back with them.
 */

/** `/auth/me` answers `{ success, data: <user> }`; the legacy route answered the user directly. */
const unwrapUser = (body: unknown): UserDTO | null => {
  if (!body || typeof body !== 'object') return null
  const envelope = body as { data?: unknown }
  const candidate = envelope.data && typeof envelope.data === 'object' ? envelope.data : body
  return candidate as UserDTO
}

const roleName = (user: UserDTO): string => {
  const raw: unknown = user.role ?? (user.roles && user.roles[0])
  if (!raw) return ''
  if (typeof raw === 'string' || typeof raw === 'number') return String(raw)
  const named = raw as { name?: unknown }
  return typeof named.name === 'string' ? named.name : ''
}

export const AccountOverview: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const storeUser = useAppStore((state) => state.user)
  const { data: response, isLoading, isError, isFetching, refetch } = useGetUser()

  const user = useMemo<UserDTO>(
    () => unwrapUser(response?.data) ?? ((storeUser || {}) as unknown as UserDTO),
    [response, storeUser],
  )

  const displayName = useMemo(() => {
    if (user.name) return user.name
    const combined = `${user.firstName || user.firstname || ''} ${user.lastName || user.lastname || ''}`.trim()
    return combined || user.email || t('auth.account.user', 'User')
  }, [user, t])

  const status = (user.status || 'ACTIVE').toUpperCase()
  const statusLabel =
    {
      ACTIVE: t('auth.account.statusLabel.active', 'Active'),
      INACTIVE: t('auth.account.statusLabel.inactive', 'Inactive'),
      SUSPENDED: t('auth.account.statusLabel.suspended', 'Suspended'),
      BANNED: t('auth.account.statusLabel.banned', 'Banned'),
    }[status] ?? status
  const role = roleName(user)
  const avatarUrl = user.avatarUrl || user.avatar || undefined
  const statusColor = status === 'ACTIVE' ? theme.palette.success : theme.palette.error

  return (
    <Box component='main' sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: 'auto' }}>
      <Stack
        direction='row'
        justifyContent='space-between'
        alignItems='center'
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant='h5' component='h1' sx={{ fontWeight: 700 }}>
            {t('auth.account.title', 'My account')}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {t('auth.account.subtitle', 'The account you are signed in with.')}
          </Typography>
        </Box>
        <Button
          variant='outlined'
          size='small'
          startIcon={<Refresh />}
          onClick={() => refetch()}
          disabled={isFetching}
        >
          {t('common.refresh', 'Refresh')}
        </Button>
      </Stack>

      {isError && !user.email && (
        <Alert severity='error' sx={{ mb: 2 }}>
          <AlertTitle>{t('auth.account.loadErrorTitle', 'Could not load your account')}</AlertTitle>
          {t('auth.account.loadError', 'Try again in a moment.')}
        </Alert>
      )}

      <Card
        variant='outlined'
        sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: 'var(--sf-radius-lg, 16px)',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent='space-between'
        >
          <Stack direction='row' spacing={2} alignItems='center' sx={{ minWidth: 0 }}>
            {isLoading ? (
              <Skeleton variant='circular' width={56} height={56} />
            ) : (
              <Avatar
                src={avatarUrl}
                alt={displayName}
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  fontWeight: 700,
                  fontSize: '1.25rem',
                }}
              >
                {displayName.charAt(0).toUpperCase()}
              </Avatar>
            )}
            <Box sx={{ minWidth: 0 }}>
              {isLoading ? (
                <>
                  <Skeleton width={180} height={28} />
                  <Skeleton width={240} height={20} />
                </>
              ) : (
                <>
                  <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
                    <Typography variant='h6' component='h2' sx={{ fontWeight: 700 }} noWrap>
                      {displayName}
                    </Typography>
                    <Chip
                      label={statusLabel}
                      size='small'
                      sx={{
                        height: 20,
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        bgcolor: alpha(statusColor.main, 0.12),
                        color: statusColor.dark,
                      }}
                    />
                    {Boolean(user.emailVerified) && (
                      <Chip
                        icon={<CheckCircleOutline sx={{ fontSize: '14px !important' }} />}
                        label={t('auth.account.verified', 'Verified')}
                        size='small'
                        sx={{
                          height: 20,
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          bgcolor: alpha(theme.palette.info.main, 0.1),
                          color: theme.palette.info.dark,
                        }}
                      />
                    )}
                  </Stack>
                  <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.25 }} noWrap>
                    {user.email || t('auth.account.no_email', 'No email address on file')}
                  </Typography>
                </>
              )}
            </Box>
          </Stack>

          <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap'>
            {role && (
              <Chip
                icon={<AdminPanelSettingsOutlined sx={{ fontSize: '15px !important' }} />}
                label={role.toUpperCase()}
                variant='outlined'
                size='small'
                sx={{ fontWeight: 600, borderColor: 'divider' }}
              />
            )}
            {user.mfaEnabled !== undefined && (
              <Chip
                label={
                  user.mfaEnabled
                    ? t('auth.account.mfaOn', 'Two-step verification on')
                    : t('auth.account.mfaOff', 'Two-step verification off')
                }
                variant='outlined'
                size='small'
                color={user.mfaEnabled ? 'success' : 'default'}
                sx={{ fontWeight: 500 }}
              />
            )}
          </Stack>
        </Stack>
      </Card>
    </Box>
  )
}

export default AccountOverview
