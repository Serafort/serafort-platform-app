import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box, Button, Typography, alpha, useTheme } from '@mui/material'
import { AppPaths } from '@serafort/shared-types'
import { brandTypography } from '@serafort/theme'
import { DirectionalArrowIcon } from './DirectionalArrowIcon'
import { LandingSurfaceCard } from './LandingSurfaceCard'

export interface LandingCtaBannerProps {
  title?: string
  subtitle?: string
  primaryLabel?: string
  secondaryLabel?: string
  primaryPath?: string
  secondaryPath?: string
}

export const LandingCtaBanner: React.FC<LandingCtaBannerProps> = ({
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  primaryPath = AppPaths.auth.signup,
  secondaryPath = AppPaths.landing.contact,
}) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const theme = useTheme()

  const resolvedTitle =
    title ?? t('landing.ctaBanner.title', 'Unify human, AI agent, and physical access today.')
  const resolvedSubtitle =
    subtitle ??
    t(
      'landing.ctaBanner.subtitle',
      'Start free with PostgreSQL RLS isolation and hardware Passkeys—scale into multi-region MCP governance when your team is ready.',
    )
  const resolvedPrimary = primaryLabel ?? t('landing.hero.primaryCta', 'Start Free')
  const resolvedSecondary = secondaryLabel ?? t('landing.hero.secondaryCta', 'Book Demo')

  return (
    <LandingSurfaceCard
      sx={{
        p: { xs: 3, md: 5 },
        textAlign: 'center',
        borderColor: alpha(theme.palette.primary.main, 0.35),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2.5,
      }}
    >
      <Typography
        component='h2'
        sx={{
          fontFamily: brandTypography.display.stack,
          fontSize: { xs: '1.5rem', md: '2rem' },
          lineHeight: 1.25,
          letterSpacing: '-0.5px',
          fontWeight: 700,
          color: 'text.primary',
          maxWidth: '28ch',
        }}
      >
        {resolvedTitle}
      </Typography>
      <Typography
        sx={{
          fontSize: '1rem',
          lineHeight: 1.625,
          color: 'text.secondary',
          maxWidth: '58ch',
        }}
      >
        {resolvedSubtitle}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2, pt: 0.5 }}>
        <Button
          variant='contained'
          color='primary'
          endIcon={<DirectionalArrowIcon sx={{ fontSize: 18 }} />}
          onClick={() => navigate(primaryPath)}
          sx={{
            minHeight: 48,
            px: 3,
            borderRadius: '10px',
            fontWeight: 600,
            textTransform: 'none',
          }}
        >
          {resolvedPrimary}
        </Button>
        <Button
          variant='outlined'
          onClick={() => navigate(secondaryPath)}
          sx={{
            minHeight: 48,
            px: 3,
            borderRadius: '10px',
            borderColor: 'divider',
            color: 'text.primary',
            textTransform: 'none',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: alpha(theme.palette.primary.main, 0.08),
            },
          }}
        >
          {resolvedSecondary}
        </Button>
      </Box>
    </LandingSurfaceCard>
  )
}

export default LandingCtaBanner
