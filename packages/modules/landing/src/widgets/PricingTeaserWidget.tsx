import React from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box, Link as MuiLink, Typography } from '@mui/material'
import { AppPaths } from '@serafort/shared-types'
import { brandTypography } from '@serafort/theme'
import { DirectionalArrowIcon, LandingSection, PricingTierGrid } from '../components/shared'

export const PricingTeaserWidget: React.FC = () => {
  const { t } = useTranslation()

  return (
    <LandingSection id='pricing' bordered>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 3,
          mb: 4,
        }}
      >
        <Box>
          <Typography
            component='h2'
            sx={{
              fontFamily: brandTypography.display.stack,
              fontSize: { xs: '1.75rem', md: '2.25rem' },
              lineHeight: { xs: 1.21, md: 1.22 },
              letterSpacing: { xs: '-0.5px', md: '-0.9px' },
              fontWeight: 700,
              color: 'text.primary',
              mb: 0.5,
            }}
          >
            {t('landing.pricingTeaser.title', 'Predictable zero-trust pricing.')}
          </Typography>
          <Typography sx={{ fontSize: '1rem', lineHeight: 1.625, color: 'text.secondary' }}>
            {t(
              'landing.pricingTeaser.subtitle',
              'Start free with PostgreSQL RLS and Passkeys; scale to multi-region AI Agent governance.',
            )}
          </Typography>
        </Box>

        <MuiLink
          component={RouterLink}
          to={AppPaths.landing.features}
          underline='none'
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            fontSize: '0.875rem',
            fontWeight: 500,
            color: 'primary.main',
            transition: 'color 120ms ease-out',
            '&:hover': {
              color: 'primary.light',
            },
          }}
        >
          {t('landing.pricingTeaser.compareLink', 'Compare full security matrix')}
          <DirectionalArrowIcon sx={{ fontSize: 18 }} />
        </MuiLink>
      </Box>

      <PricingTierGrid variant='teaser' billingCycle='monthly' />
    </LandingSection>
  )
}

export default PricingTeaserWidget
