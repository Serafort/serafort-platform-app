import React, { Suspense, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Backdrop, CircularProgress, Alert, AlertTitle, Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material'
import LockOutlined from '@mui/icons-material/LockOutlined'
import RocketLaunchOutlined from '@mui/icons-material/RocketLaunchOutlined'
import { useTranslation } from 'react-i18next'
import { isPlatformRole } from '@serafort/shared-types'
import { isObjectEmpty, normalizeRole, Roles, type LayoutOverride } from '@serafort/platform-core'
import { useSessionGuard } from '../../session-manager/middlewares/useSessionGuard'
import Page403Forbidden from '../../platform-cluster/screens/system/Page403Forbidden'
import { Path } from '../../../routes/path'
import { useCan } from '@serafort/authorization'
import { useEntitlementsQuery } from '../../billing/hooks/useBillingQuery'
import BillingPath from '../../billing/screens/path'

type BillingFeatureKey =
  | 'allow_scim'
  | 'allow_saml_sso'
  | 'allow_jit'
  | 'allow_audit_anchoring'

const FEATURE_META: Record<BillingFeatureKey, { label: string; requiredPlan: 'pro' | 'enterprise'; requiredPlanLabel: string }> = {
  allow_saml_sso: { label: 'SAML Single Sign-On (SSO)', requiredPlan: 'pro', requiredPlanLabel: 'Pro' },
  allow_jit: { label: 'Just-in-Time (JIT) Provisioning', requiredPlan: 'pro', requiredPlanLabel: 'Pro' },
  allow_scim: { label: 'SCIM Directory Provisioning', requiredPlan: 'enterprise', requiredPlanLabel: 'Enterprise' },
  allow_audit_anchoring: { label: 'Audit Chain Anchoring', requiredPlan: 'enterprise', requiredPlanLabel: 'Enterprise' },
}

interface AdminRouteProps {
  element: ReactNode
  minimumRole?: Roles
  layout?: LayoutOverride
  requiredFeature?: BillingFeatureKey
  platformOnly?: boolean
}

/**
 * Full-viewport veil shown while the session resolves. Painted with the theme
 * background token (not a hardcoded white) so dark mode never flashes white.
 */
const RouteVeil = ({ label, children }: { label?: string; children?: ReactNode }) => (
  <Backdrop
    open
    role={label ? 'status' : undefined}
    aria-label={label}
    sx={{ bgcolor: 'background.default', zIndex: 1400 }}
  >
    {children}
  </Backdrop>
)

const PlanUpgradeGate: React.FC<{
  feature: BillingFeatureKey
  currentPlanName: string
}> = ({ feature, currentPlanName }) => {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const meta = FEATURE_META[feature]
  const upgradeUrl = `${BillingPath.upgrade}?feature=${encodeURIComponent(feature)}&required_plan=${encodeURIComponent(meta.requiredPlan)}`

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        p: 3,
      }}
      data-testid='plan-upgrade-gate'
    >
      <Card variant='outlined' sx={{ maxWidth: 520, width: '100%', borderRadius: 3 }}>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Stack spacing={2.5} alignItems='center'>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'warning.light',
                color: 'warning.contrastText',
              }}
            >
              <LockOutlined fontSize='large' />
            </Box>
            <Stack spacing={0.5}>
              <Typography variant='h5' fontWeight={700}>
                {t('billing.gate.title', 'Upgrade required to access {{feature}}', {
                  feature: meta.label,
                })}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t(
                  'billing.gate.description',
                  'Your organization is currently on the {{currentPlan}} plan. {{feature}} is included starting on the {{requiredPlan}} plan.',
                  {
                    currentPlan: currentPlanName,
                    feature: meta.label,
                    requiredPlan: meta.requiredPlanLabel,
                  },
                )}
              </Typography>
            </Stack>
            <Stack direction='row' spacing={1}>
              <Chip label={`Current: ${currentPlanName}`} size='small' variant='outlined' />
              <Chip label={`Requires: ${meta.requiredPlanLabel}`} size='small' color='primary' />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: '100%', justifyContent: 'center', pt: 1 }}>
              <Button
                variant='contained'
                startIcon={<RocketLaunchOutlined />}
                sx={{ minHeight: 44 }}
                onClick={() => navigate(upgradeUrl)}
              >
                {t('billing.gate.upgrade_cta', 'View plans & upgrade')}
              </Button>
              <Button
                variant='outlined'
                sx={{ minHeight: 44 }}
                onClick={() => navigate('/dashboard')}
              >
                {t('billing.gate.back_dashboard', 'Back to dashboard')}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}

const AdminRouteEntitlementGate: React.FC<{
  element: ReactNode
  requiredFeature: BillingFeatureKey
}> = ({ element, requiredFeature }) => {
  const { t } = useTranslation('auth')
  const entitlementsQuery = useEntitlementsQuery()

  if (entitlementsQuery.isLoading) {
    return (
      <RouteVeil label={t('auth.admin_route.loading', 'Loading')}>
        <CircularProgress color='primary' />
      </RouteVeil>
    )
  }

  const data = entitlementsQuery.data
  if (data?.is_platform_owner || data?.features?.[requiredFeature] === true) {
    return (
      <Suspense
        fallback={
          <RouteVeil label={t('auth.admin_route.loading', 'Loading')}>
            <CircularProgress color='primary' />
          </RouteVeil>
        }
      >
        {element}
      </Suspense>
    )
  }

  return (
    <PlanUpgradeGate
      feature={requiredFeature}
      currentPlanName={data?.plan_name ?? 'Free'}
    />
  )
}

const AdminRoute = ({
  element,
  minimumRole = Roles.ADMIN,
  requiredFeature,
  platformOnly = false,
}: AdminRouteProps) => {
  const { t } = useTranslation('auth')
  const { isLoading, sessionError, isAuthenticated, user } = useSessionGuard()
  const location = useLocation()
  const navigate = useNavigate()

  const canAccessAdminPage = useCan('access', { type: 'admin_route' })
  const hasMinimumRolePermission = useCan('access', {
    type: 'admin_route',
    attributes: { minimumRole },
  })

  const userData = user && typeof user === 'object' ? (user as any).user || user : null
  const normalizedRole = userData
    ? normalizeRole(userData.role) ||
      normalizeRole(userData.roleId) ||
      normalizeRole(userData.role_id) ||
      normalizeRole(userData.roleName) ||
      normalizeRole(userData.role_name)
    : null
  const isPlatformOwner = Boolean(
    userData &&
      (userData.isSuperAdmin ||
        (user as any)?.isSuperAdmin ||
        (normalizedRole &&
          isPlatformRole(normalizedRole) &&
          (normalizedRole === 'platform_owner' || normalizedRole === 'super_admin'))),
  )

  if (isLoading) {
    return (
      <RouteVeil label={t('auth.admin_route.loading', 'Loading')}>
        <CircularProgress color='primary' />
      </RouteVeil>
    )
  }

  if (sessionError) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: 2,
          p: 3,
        }}
      >
        <Alert severity='warning' sx={{ maxWidth: 500, borderRadius: 'var(--sf-radius-lg, 12px)' }}>
          {sessionError}
        </Alert>
        <Button
          variant='contained'
          sx={{ minHeight: 44 }}
          onClick={() => navigate(Path.auth.signin)}
        >
          {t('auth.admin_route.go_to_login', 'Go to Login')}
        </Button>
      </Box>
    )
  }

  const isUserAuthenticated =
    isAuthenticated && user && typeof user !== 'string' && !isObjectEmpty(user)

  if (!isUserAuthenticated) {
    return (
      <React.Fragment>
        <RouteVeil />
        <Navigate to={Path.auth.signin} replace state={{ from: location }} />
      </React.Fragment>
    )
  }

  if (!canAccessAdminPage) {
    return <Page403Forbidden />
  }

  if (platformOnly && !isPlatformOwner) {
    return <Page403Forbidden />
  }

  if (!hasMinimumRolePermission) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: 2,
          p: 3,
          textAlign: 'center',
        }}
      >
        <Alert severity='error' sx={{ maxWidth: 500, borderRadius: 'var(--sf-radius-lg, 12px)' }}>
          <AlertTitle sx={{ fontWeight: 700 }}>
            {t('auth.admin_route.insufficient_title', 'Insufficient Permissions')}
          </AlertTitle>
          {t(
            'auth.admin_route.insufficient_desc',
            'This admin feature requires higher privileges.',
          )}
        </Alert>
        <Button
          variant='contained'
          sx={{ minHeight: 44 }}
          onClick={() => navigate(Path.admin.users)}
        >
          {t('auth.admin_route.go_to_admin', 'Go to Admin Dashboard')}
        </Button>
      </Box>
    )
  }

  if (requiredFeature && !isPlatformOwner) {
    return <AdminRouteEntitlementGate element={element} requiredFeature={requiredFeature} />
  }

  return (
    <Suspense
      fallback={
        <RouteVeil label={t('auth.admin_route.loading', 'Loading')}>
          <CircularProgress color='primary' />
        </RouteVeil>
      }
    >
      {element}
    </Suspense>
  )
}

export default AdminRoute
