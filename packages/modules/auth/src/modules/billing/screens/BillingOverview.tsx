import React from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Alert, Box, Button, Card, CardContent, Stack, Tooltip, Typography } from '@mui/material'
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline'
import HighlightOff from '@mui/icons-material/HighlightOff'
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined'
import { useTranslation } from 'react-i18next'
import { useCan } from '@serafort/authorization'
import { AdminDataState, AdminPageHeader } from '../../authentication-core/components/shared/admin'
import { BILLING_FEATURES, BILLING_METRICS } from '../types/billing.types'
import type { BillingEntitlements } from '../types/billing.types'
import { useEntitlementsQuery, usePortalMutation, useUsageQuery } from '../hooks/useBillingQuery'
import { describeBillingError, formatBillingDate } from '../utils/billingFormat'
import PlanStatusChip from './components/PlanStatusChip'
import UsageMeter from './components/UsageMeter'
import Path from './path'

import LaunchOutlined from '@mui/icons-material/LaunchOutlined'
import OpenInNew from '@mui/icons-material/OpenInNew'
import ShieldOutlined from '@mui/icons-material/ShieldOutlined'

const FEATURE_DEFAULTS: Record<(typeof BILLING_FEATURES)[number], string> = {
  allow_scim: 'SCIM provisioning',
  allow_saml_sso: 'SAML single sign-on',
  allow_jit: 'Just-in-time provisioning',
  allow_audit_anchoring: 'Audit chain anchoring',
}

const METRIC_DEFAULTS: Record<(typeof BILLING_METRICS)[number], string> = {
  mau: 'Monthly active users',
  m2m: 'Machine-to-machine tokens',
  sms: 'SMS messages',
}

const PlanNotices: React.FC<{ entitlements: BillingEntitlements; locale: string }> = ({
  entitlements,
  locale,
}) => {
  const { t } = useTranslation()
  const grace = formatBillingDate(entitlements.grace_ends_at, locale)
  const periodEnd = formatBillingDate(entitlements.current_period_end, locale)

  return (
    <Stack gap={1.5}>
      {entitlements.status === 'past_due' && (
        <Alert severity='warning' data-testid='past-due-banner'>
          {grace
            ? t(
                'billing.notice.past_due',
                'Your last payment failed. Paid features stay on until {{date}}. Update your payment method in Manage billing to avoid losing them.',
                { date: grace },
              )
            : t(
                'billing.notice.past_due_no_date',
                'Your last payment failed. Update your payment method in Manage billing to keep your paid features.',
              )}
        </Alert>
      )}
      {entitlements.downgraded && entitlements.status !== 'past_due' && (
        <Alert severity='info'>
          {t(
            'billing.notice.downgraded',
            'Your paid plan is no longer active, so paid features are switched off. Upgrade to restore them.',
          )}
        </Alert>
      )}
      {periodEnd && (
        <Typography variant='body2' color='text.secondary'>
          {entitlements.cancel_at_period_end
            ? t('billing.notice.cancels', 'Your plan ends on {{date}}.', { date: periodEnd })
            : t('billing.notice.renews', 'Renews on {{date}}.', { date: periodEnd })}
        </Typography>
      )}
    </Stack>
  )
}

export const BillingOverview: React.FC = () => {
  const { t, i18n } = useTranslation()
  const isAdmin = useCan('access', { type: 'admin_route' })
  const entitlementsQuery = useEntitlementsQuery()
  const usageQuery = useUsageQuery()
  const portal = usePortalMutation()

  const entitlements = entitlementsQuery.data
  const usage = usageQuery.data
  const portalError = portal.error ? describeBillingError(portal.error) : null

  const manageButton = (
    <Button
      variant='outlined'
      startIcon={<CreditCardOutlined />}
      endIcon={<LaunchOutlined sx={{ fontSize: '1rem !important' }} />}
      onClick={() => portal.mutate()}
      disabled={!isAdmin || portal.isPending}
      sx={{ minHeight: 44 }}
    >
      {t('billing.actions.manage', 'Manage billing')}
    </Button>
  )

  const enabledFeatures = entitlements
    ? BILLING_FEATURES.filter((feature) => entitlements.features[feature])
    : []
  const availableFeatures = entitlements
    ? BILLING_FEATURES.filter((feature) => !entitlements.features[feature])
    : []

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <AdminPageHeader
        title={t('billing.overview.title', 'Billing & plan')}
        description={t(
          'billing.overview.subtitle',
          'Your plan, its status and how much of each limit you have used this period.',
        )}
        icon={<CreditCardOutlined />}
        actions={
          isAdmin ? (
            manageButton
          ) : (
            <Tooltip
              title={t(
                'billing.actions.manage_admin_only',
                'Only organization admins can manage billing.',
              )}
            >
              <span>{manageButton}</span>
            </Tooltip>
          )
        }
      />

      {portalError && (
        <Alert severity='error' sx={{ mb: 2 }} data-testid='portal-error'>
          {t(portalError.key, portalError.defaultValue)}
          {portalError.code === 'no_stripe_customer' && (
            <Button
              component={RouterLink}
              to={Path.upgrade}
              size='small'
              sx={{ marginInlineStart: 1 }}
            >
              {t('billing.actions.upgrade', 'Upgrade plan')}
            </Button>
          )}
        </Alert>
      )}

      <AdminDataState
        loading={entitlementsQuery.isLoading}
        error={entitlementsQuery.error}
        onRetry={() => entitlementsQuery.refetch()}
      >
        {entitlements && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' },
              gap: 3,
              alignItems: 'start',
            }}
          >
            {/* Left Column: Current Plan Summary & Capabilities */}
            <Card variant='outlined' sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Stack direction='row' alignItems='center' justifyContent='space-between' gap={2}>
                  <Box>
                    <Typography variant='overline' color='text.secondary'>
                      {t('billing.overview.current_plan', 'Current plan')}
                    </Typography>
                    <Typography variant='h5' data-testid='current-plan-name'>
                      {entitlements.plan_name}
                    </Typography>
                  </Box>
                  <PlanStatusChip status={entitlements.status} />
                </Stack>

                <PlanNotices entitlements={entitlements} locale={i18n.language} />

                {entitlements.is_platform_owner && (
                  <Alert severity='success' icon={<ShieldOutlined fontSize='small' />} data-testid='platform-owner-banner'>
                    {t(
                      'billing.notice.platform_owner',
                      'Platform Owner — Unrestricted access to all features and tenants regardless of plan.',
                    )}
                  </Alert>
                )}

                {/* Positive Capability Framing */}
                <Box sx={{ mt: 1 }}>
                  <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', mb: 1 }}>
                    {t('billing.overview.included_heading', 'Included in your plan')}
                  </Typography>
                  <Stack component='ul' gap={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                    <Stack component='li' direction='row' alignItems='center' gap={1}>
                      <CheckCircleOutline fontSize='small' color='success' />
                      <Typography variant='body2'>
                        {entitlements.limits.max_mau === null
                          ? t('billing.overview.users_unlimited', 'Unlimited Monthly Active Users')
                          : t(
                              'billing.overview.users_included',
                              'Up to {{maxUsers}} Monthly Active Users',
                              {
                                maxUsers: entitlements.limits.max_mau.toLocaleString(),
                              },
                            )}
                      </Typography>
                    </Stack>
                    <Stack component='li' direction='row' alignItems='center' gap={1}>
                      <CheckCircleOutline fontSize='small' color='success' />
                      <Typography variant='body2'>
                        {t('billing.overview.m2m_included', 'Unlimited Machine-to-Machine Tokens')}
                      </Typography>
                    </Stack>
                    <Stack component='li' direction='row' alignItems='center' gap={1}>
                      <CheckCircleOutline fontSize='small' color='success' />
                      <Typography variant='body2'>
                        {t('billing.overview.community_auth', 'Standard Identity & Authenticator Directory')}
                      </Typography>
                    </Stack>
                    {enabledFeatures.map((feature) => (
                      <Stack component='li' key={feature} direction='row' alignItems='center' gap={1}>
                        <CheckCircleOutline fontSize='small' color='success' />
                        <Typography variant='body2'>
                          {t(`billing.features.${feature}`, FEATURE_DEFAULTS[feature])}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>

                {availableFeatures.length > 0 && (
                  <Box sx={{ mt: 1, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', mb: 1 }}>
                      {t('billing.overview.available_heading', 'Enterprise add-ons available')}
                    </Typography>
                    <Stack component='ul' gap={0.75} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                      {availableFeatures.map((feature) => (
                        <Stack component='li' key={feature} direction='row' alignItems='center' gap={1} color='text.secondary'>
                          <HighlightOff fontSize='small' color='disabled' />
                          <Typography variant='body2' color='text.secondary'>
                            {t(`billing.features.${feature}`, FEATURE_DEFAULTS[feature])}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}

                <Stack direction='row' gap={1.5} sx={{ mt: 'auto', pt: 2 }}>
                  <Button
                    component={RouterLink}
                    to={Path.upgrade}
                    variant='contained'
                    sx={{ minHeight: 44, flex: 1 }}
                  >
                    {t('billing.actions.view_plans', 'View plans')}
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Right Column: Quota Telemetry & Metering */}
            <Card variant='outlined' sx={{ height: '100%' }}>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant='h6'>
                    {t('billing.usage.title', 'Usage this period')}
                  </Typography>
                  {usage && (
                    <Typography variant='caption' color='text.secondary'>
                      {t('billing.usage.period', 'Usage for {{start}} to {{end}}', {
                        start: formatBillingDate(usage.period_start, i18n.language) ?? '',
                        end: formatBillingDate(usage.period_end, i18n.language) ?? '',
                      })}
                    </Typography>
                  )}
                </Box>

                <AdminDataState
                  loading={usageQuery.isLoading}
                  error={usageQuery.error}
                  onRetry={() => usageQuery.refetch()}
                >
                  {usage && (
                    <Stack gap={2.5} sx={{ mt: 1 }}>
                      {BILLING_METRICS.map((metric) => (
                        <UsageMeter
                          key={metric}
                          label={t(`billing.usage.${metric}`, METRIC_DEFAULTS[metric])}
                          metric={usage.usage[metric]}
                        />
                      ))}
                    </Stack>
                  )}
                </AdminDataState>

                {isAdmin && (
                  <Box sx={{ mt: 'auto', pt: 2, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant='caption' color='text.secondary'>
                      {t('billing.usage.portal_hint', 'Manage payment methods, invoices, and receipts in Stripe.')}
                    </Typography>
                    <Button
                      size='small'
                      endIcon={<OpenInNew sx={{ fontSize: '0.875rem !important' }} />}
                      onClick={() => portal.mutate()}
                      disabled={portal.isPending}
                    >
                      {t('billing.actions.manage_portal', 'Portal')}
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        )}
      </AdminDataState>
    </Box>
  )
}

export default BillingOverview
