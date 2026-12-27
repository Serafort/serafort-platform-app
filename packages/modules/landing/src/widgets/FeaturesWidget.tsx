import React from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Typography } from '@mui/material'
import { brandTypography } from '@serafort/theme'
import {
  AgentTiersBentoCard,
  AuditAnchorBentoCard,
  EdgeNfcBentoCard,
  RlsBentoCard,
  SsoPasskeyBentoCard,
} from '../components/bento'

export const FeaturesWidget: React.FC = () => {
  const { t } = useTranslation()

  return (
    <Box
      component='section'
      id='features'
      sx={{
        py: { xs: 5, md: 8 },
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Box sx={{ maxWidth: 680, mb: 4 }}>
        <Typography
          component='h2'
          sx={{
            fontFamily: brandTypography.display.stack,
            fontSize: { xs: '1.75rem', md: '2.25rem' },
            lineHeight: { xs: 1.21, md: 1.22 },
            letterSpacing: { xs: '-0.5px', md: '-0.9px' },
            fontWeight: 700,
            color: 'text.primary',
            mb: 1,
          }}
        >
          {t('landing.featuresSection.title', 'Built for zero-trust across data, agents, and physical space.')}
        </Typography>
        <Typography sx={{ fontSize: '1rem', lineHeight: 1.625, color: 'text.secondary' }}>
          {t(
            'landing.featuresSection.subtitle',
            'Every identity primitive shares one cryptographic policy graph—eliminating fragmented IAM silos.',
          )}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(3, minmax(0, 1fr))',
          },
          gap: { xs: 2, sm: 2.5, lg: 3 },
          alignItems: 'stretch',
        }}
      >
        <RlsBentoCard />
        <AgentTiersBentoCard />
        <SsoPasskeyBentoCard />
        <AuditAnchorBentoCard />
        <EdgeNfcBentoCard />
      </Box>
    </Box>
  )
}

export default FeaturesWidget
