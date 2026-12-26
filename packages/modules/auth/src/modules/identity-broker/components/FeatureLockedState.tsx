import React from 'react'
import {
  Box,
  Typography,
  Button,
  Stack,
  Chip,
  useTheme,
  alpha,
  Card,
  CardContent,
} from '@mui/material'
import Security from '@mui/icons-material/Security'
import CheckCircle from '@mui/icons-material/CheckCircle'
import OpenInNew from '@mui/icons-material/OpenInNew'
import RocketLaunch from '@mui/icons-material/RocketLaunch'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Path } from '@auth/routes/path'

export interface FeatureLockedStateProps {
  title?: string
  description?: string
  badge?: string
  checklist?: string[]
  primaryAction?: {
    label: string
    href?: string
    onClick?: () => void
  }
  secondaryAction?: {
    label: string
    href?: string
    onClick?: () => void
  }
}

/**
 * FeatureLockedState
 *
 * Renders an authoritative, high-assurance enterprise paywall card when an organization
 * accesses a feature not included in their current subscription tier.
 * Eliminates fake server crash notices or raw `feature_not_entitled` parameter errors.
 */
export const FeatureLockedState: React.FC<FeatureLockedStateProps> = ({
  title,
  description,
  badge,
  checklist,
  primaryAction,
  secondaryAction,
}) => {
  const { t } = useTranslation()
  const theme = useTheme()

  const defaultTitle = t('auth.sso.saml_entitlement_title', 'SAML 2.0 Single Sign-On')
  const defaultDescription = t(
    'auth.sso.saml_entitlement_desc',
    'Connect your enterprise identity provider (Okta, Microsoft Entra ID, Google Workspace, Ping Identity) to enforce centralized authentication, role mapping, and organization-wide security policies.',
  )
  const defaultBadge = t('auth.sso.enterprise_feature', 'ENTERPRISE FEATURE')

  const defaultChecklist = [
    t('auth.sso.benefit_idp', 'Direct integration with Okta, Entra ID, Google Workspace, and SAML 2.0 IdPs'),
    t('auth.sso.benefit_jit', 'Just-In-Time (JIT) automated user provisioning and attribute mapping'),
    t('auth.sso.benefit_enforcement', 'Enforced workforce single sign-on with cryptographic token verification'),
  ]

  const displayChecklist = checklist || defaultChecklist

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        py: { xs: 4, md: 8 },
        px: 2,
        width: '100%',
      }}
    >
      <Card
        elevation={0}
        sx={{
          maxWidth: 520,
          width: '100%',
          p: { xs: 3, sm: '40px 32px' },
          textAlign: 'center',
          borderRadius: 'var(--sf-radius-lg, 16px)',
          border: '1px solid',
          borderColor: alpha(theme.palette.primary.main, 0.2),
          bgcolor: 'background.paper',
          boxShadow: 'var(--sf-shadow-card, 0 1px 3px 0 rgba(15, 23, 42, 0.05))',
        }}
      >
        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          {/* Shield / Lock container */}
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 'var(--sf-radius-lg, 16px)',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.2),
            }}
          >
            <Security sx={{ fontSize: 28 }} />
          </Box>

          {/* Category Badge */}
          <Chip
            label={badge || defaultBadge}
            size='small'
            color='primary'
            variant='outlined'
            sx={{
              fontWeight: 800,
              fontSize: '0.6875rem',
              letterSpacing: '0.08em',
              mb: 2,
              height: 24,
              borderRadius: 'var(--sf-radius-xs, 4px)',
            }}
          />

          {/* Title */}
          <Typography
            variant='h5'
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.025em',
              color: 'text.primary',
              mb: 1.5,
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            {title || defaultTitle}
          </Typography>

          {/* Description */}
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{
              lineHeight: 1.6,
              mb: 3.5,
              fontSize: '0.875rem',
              px: { xs: 1, sm: 2 },
            }}
          >
            {description || defaultDescription}
          </Typography>

          {/* Feature Checklist */}
          <Stack
            spacing={1.75}
            sx={{
              mb: 4,
              textAlign: 'left',
              bgcolor: alpha(theme.palette.background.default, 0.6),
              p: 2.5,
              borderRadius: 'var(--sf-radius-md, 10px)',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {displayChecklist.map((item, idx) => (
              <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <CheckCircle
                  sx={{
                    fontSize: 18,
                    color: 'success.main',
                    mt: 0.25,
                    flexShrink: 0,
                  }}
                />
                <Typography
                  variant='body2'
                  sx={{
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '0.8125rem',
                    lineHeight: 1.5,
                  }}
                >
                  {item}
                </Typography>
              </Box>
            ))}
          </Stack>

          {/* Action Slot */}
          <Stack spacing={2} sx={{ width: '100%' }}>
            {primaryAction?.onClick ? (
              <Button
                variant='contained'
                color='primary'
                startIcon={<RocketLaunch />}
                onClick={primaryAction.onClick}
                fullWidth
                sx={{
                  minHeight: 44,
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 'var(--sf-radius-md, 8px)',
                  boxShadow: (th) => `0 4px 14px 0 ${alpha(th.palette.primary.main, 0.35)}`,
                }}
              >
                {primaryAction.label}
              </Button>
            ) : (
              <Button
                variant='contained'
                color='primary'
                startIcon={<RocketLaunch />}
                component={RouterLink}
                to={primaryAction?.href || Path.billing.overview}
                fullWidth
                sx={{
                  minHeight: 44,
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 'var(--sf-radius-md, 8px)',
                  boxShadow: (th) => `0 4px 14px 0 ${alpha(th.palette.primary.main, 0.35)}`,
                }}
              >
                {primaryAction?.label || t('auth.sso.upgrade_plan', 'Upgrade to Enterprise')}
              </Button>
            )}

            {secondaryAction?.href ? (
              <Button
                variant='text'
                color='inherit'
                endIcon={<OpenInNew fontSize='small' />}
                component='a'
                href={secondaryAction.href}
                target='_blank'
                rel='noopener noreferrer'
                sx={{
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  textTransform: 'none',
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                }}
              >
                {secondaryAction.label}
              </Button>
            ) : (
              <Button
                variant='text'
                color='inherit'
                endIcon={<OpenInNew fontSize='small' />}
                component='a'
                href='https://docs.serafort.com/saml'
                target='_blank'
                rel='noopener noreferrer'
                sx={{
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  textTransform: 'none',
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                }}
              >
                {secondaryAction?.label || t('auth.sso.read_docs', 'Read SAML Documentation')}
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}

export default FeatureLockedState
