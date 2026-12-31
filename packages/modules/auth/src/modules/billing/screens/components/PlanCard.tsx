import React from 'react'
import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material'
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline'
import HighlightOff from '@mui/icons-material/HighlightOff'
import { useTranslation } from 'react-i18next'
import {
  BILLING_FEATURES,
  BILLING_LIMITS,
  type BillingLimit,
  type BillingPlan,
} from '../../types/billing.types'
import { formatBillingNumber } from '../../utils/billingFormat'

export interface PlanCardProps {
  plan: BillingPlan
  isCurrent: boolean
  /** The plan that unlocks the feature the user was sent here for. */
  isRecommended: boolean
  /** Upgrade button, "current plan" chip, or nothing. */
  action: React.ReactNode
  interval?: 'monthly' | 'annual'
}

const FEATURE_DEFAULTS = {
  allow_scim: 'SCIM provisioning',
  allow_saml_sso: 'SAML single sign-on',
  allow_jit: 'Just-in-time provisioning',
  allow_audit_anchoring: 'Audit chain anchoring',
} as const

const LIMIT_DEFAULTS: Record<BillingLimit, string> = {
  max_mau: 'Monthly active users',
  max_m2m_tokens: 'Machine-to-machine tokens per month',
  max_sms: 'SMS messages per month',
}

/**
 * One plan column of the comparison. The current plan gets a primary outline and
 * the plan that unlocks the requested feature a secondary one with a badge, both
 * from theme palette tokens, so the two are distinguishable without relying on
 * colour alone (each also carries a text chip).
 */
const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  isCurrent,
  isRecommended,
  action,
  interval = 'annual',
}) => {
  const { t, i18n } = useTranslation()

  const isPro = plan.key === 'pro'
  const isFree = plan.key === 'free'
  const isEnterprise = plan.key === 'enterprise'

  const outline = isPro
    ? 'primary.main'
    : isRecommended
      ? 'secondary.main'
      : isCurrent
        ? 'primary.main'
        : 'divider'

  const limitText = (value: number | null) =>
    value === null
      ? t('billing.unlimited', 'Unlimited')
      : value === 0
        ? t('billing.not_included', 'Not included')
        : formatBillingNumber(value, i18n.language)

  return (
    <Card
      variant='outlined'
      data-testid={`plan-card-${plan.key}`}
      data-current={isCurrent}
      data-recommended={isRecommended}
      sx={{
        borderColor: outline,
        borderWidth: isPro || isRecommended || isCurrent ? 2 : 1,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
        transition: 'transform 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: (theme) => (theme.palette.mode === 'dark' ? 4 : '0 10px 15px -3px rgba(15, 23, 42, 0.08)'),
        },
      }}
    >
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1 }}>
        <Stack direction='row' alignItems='flex-start' justifyContent='space-between' gap={1}>
          <Box>
            <Typography variant='h6' sx={{ fontWeight: 700 }}>{plan.name}</Typography>
            <Typography variant='caption' color='text.secondary'>
              {isFree
                ? t(
                    'billing.upgrade.free_subtitle',
                    'Start fast — up to 1,000 MAUs, MFA, Passkeys & OIDC',
                  )
                : isPro
                  ? t(
                      'billing.upgrade.pro_subtitle',
                      'Unlock SAML 2.0 SSO & Just-in-Time provisioning for growing teams',
                    )
                  : t(
                      'billing.upgrade.enterprise_subtitle',
                      'Unlock SCIM auto-provisioning, tamper-evident Audit Anchoring & unlimited scale',
                    )}
            </Typography>
          </Box>
          <Stack direction='row' gap={0.5} alignItems='center' flexWrap='wrap'>
            {isPro && (
              <Chip
                size='small'
                label={t('billing.upgrade.popular', 'MOST POPULAR')}
                sx={{
                  bgcolor: '#0284C7',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.6875rem',
                  height: 22,
                }}
              />
            )}
            {isCurrent && (
              <Chip
                size='small'
                color='primary'
                variant='outlined'
                label={t('billing.upgrade.current', 'Current plan')}
              />
            )}
            {isRecommended && !isCurrent && (
              <Chip
                size='small'
                color='secondary'
                label={t('billing.upgrade.recommended', 'Unlocks this feature')}
              />
            )}
          </Stack>
        </Stack>

        {/* Pricing Slot */}
        <Box
          sx={{
            py: 1.5,
            px: 2,
            bgcolor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#F8FAFC',
            borderRadius: 1.5,
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
            <Typography
              variant='h4'
              component='span'
              sx={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}
            >
              {isFree ? '$0' : isPro ? (interval === 'annual' ? '$49' : '$59') : t('billing.upgrade.custom_price', 'Custom')}
            </Typography>
            <Typography variant='body2' color='text.secondary' component='span'>
              {isFree ? '/ month' : isPro ? '/ month' : ''}
            </Typography>
          </Box>
          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.5 }}>
            {isFree
              ? t('billing.upgrade.free_forever', 'Free tier with standard limits')
              : isPro
                ? interval === 'annual'
                  ? t('billing.upgrade.pro_annual_hint', 'Billed annually ($588/yr) • Save 20%')
                  : t('billing.upgrade.pro_monthly_hint', 'Billed monthly ($59/mo)')
                : t('billing.upgrade.enterprise_hint', 'Starts at $499/mo • Volume discounts')}
          </Typography>
        </Box>

        <Box component='ul' sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 0.75 }}>
          {BILLING_FEATURES.map((feature) => {
            const included = plan.features[feature]
            return (
              <Stack
                component='li'
                key={feature}
                direction='row'
                alignItems='center'
                gap={1}
                color={included ? 'text.primary' : 'text.disabled'}
                data-feature={feature}
                data-included={included}
              >
                {included ? (
                  <CheckCircleOutline fontSize='small' color='success' />
                ) : (
                  <HighlightOff fontSize='small' color='disabled' />
                )}
                <Typography variant='body2'>
                  {t(`billing.features.${feature}`, FEATURE_DEFAULTS[feature])}
                </Typography>
              </Stack>
            )
          })}
        </Box>

        <Box component='dl' sx={{ m: 0, display: 'grid', gap: 0.75 }}>
          {BILLING_LIMITS.map((limit) => (
            <Stack key={limit} direction='row' justifyContent='space-between' gap={2}>
              <Typography component='dt' variant='body2' color='text.secondary'>
                {t(`billing.limits.${limit}`, LIMIT_DEFAULTS[limit])}
              </Typography>
              <Typography component='dd' variant='body2' sx={{ m: 0 }}>
                {limitText(plan.limits[limit])}
              </Typography>
            </Stack>
          ))}
        </Box>

        <Box sx={{ mt: 'auto' }}>{action}</Box>
      </CardContent>
    </Card>
  )
}

export default PlanCard
