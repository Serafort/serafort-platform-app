import React from 'react'
import { Box, Paper, Typography, Button, Chip, alpha, useTheme } from '@mui/material'
import Grid from '@mui/material/Grid'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AppPaths } from '@serafort/shared-types'
import { brandTypography } from '@serafort/theme'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import SpeedIcon from '@mui/icons-material/Speed'
import SecurityIcon from '@mui/icons-material/Security'
import { DirectionalArrowIcon } from '../components/shared'

export const aboutSectionContent = {
  title: 'Zero-Trust Identity Engineered for Modern Infrastructure',
  description:
    'Unify human authentication, autonomous AI agent governance, and physical NFC access inside a single cryptographic control plane backed by kernel-level PostgreSQL Row-Level Security.',
}

export const benefitsList = [
  {
    icon: <ShieldOutlinedIcon />,
    title: 'Kernel-Level Isolation',
    description: 'Verified tenant and agent claims enforced directly in PostgreSQL RLS policies.',
  },
  {
    icon: <SpeedIcon />,
    title: 'Sub-Millisecond Policy Graph',
    description: 'Hardware-backed authorization decisions evaluated in under 1ms at the edge.',
  },
  {
    icon: <SecurityIcon />,
    title: 'Tamper-Evident Audit Anchors',
    description: 'Cryptographic Merkle roots sealed every 60 seconds for SOC 2 and HIPAA compliance.',
  },
]

export const AboutWidget: React.FC = () => {
  const navigate = useNavigate()
  const theme = useTheme()
  const { t } = useTranslation()

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, md: 5 },
        bgcolor: 'background.paper',
        height: '100%',
        borderRadius: '16px',
        border: 1,
        borderColor: 'divider',
      }}
    >
      <Chip
        label={t('landing.aboutWidget.eyebrow', 'ABOUT THE PLATFORM')}
        size='small'
        sx={{
          mb: 3,
          bgcolor: alpha(theme.palette.primary.main, 0.12),
          color: 'primary.main',
          fontWeight: 600,
        }}
      />
      <Typography
        variant='h4'
        gutterBottom
        sx={{ fontFamily: brandTypography.display.stack, fontWeight: 700, mb: 2 }}
      >
        {t('landing.aboutWidget.title', aboutSectionContent.title)}
      </Typography>
      <Typography variant='body1' sx={{ lineHeight: 1.75, color: 'text.secondary', mb: 4 }}>
        {t('landing.aboutWidget.description', aboutSectionContent.description)}
      </Typography>

      {/* Benefits List */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {benefitsList.map((benefit, index) => (
          <Grid size={{ xs: 12 }} key={index}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: 'primary.main',
                  flexShrink: 0,
                }}
              >
                {benefit.icon}
              </Box>
              <Box>
                <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 0.25 }}>
                  {t(`landing.aboutWidget.benefits.${index}.title`, benefit.title)}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {t(`landing.aboutWidget.benefits.${index}.description`, benefit.description)}
                </Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant='contained'
          size='large'
          endIcon={<DirectionalArrowIcon />}
          onClick={() => navigate(AppPaths.auth.signup)}
          sx={{ minHeight: 44, borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
        >
          {t('landing.aboutWidget.primary_cta', 'Start Free')}
        </Button>
        <Button
          variant='outlined'
          size='large'
          startIcon={<KeyOutlinedIcon />}
          onClick={() => navigate(AppPaths.landing.features)}
          sx={{
            minHeight: 44,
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
          {t('landing.aboutWidget.secondary_cta', 'Explore features')}
        </Button>
      </Box>
    </Paper>
  )
}

export default AboutWidget
