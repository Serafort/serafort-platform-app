import React from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Paper, Typography, alpha, useTheme } from '@mui/material'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import SpeedIcon from '@mui/icons-material/Speed'
import { brandTypography } from '@serafort/theme'

export const statsList = [
  {
    number: '0.12ms',
    label: 'Median RLS Policy Evaluation',
    icon: <SpeedIcon />,
  },
  {
    number: '99.99%',
    label: 'Enterprise Control Plane SLA',
    icon: <VerifiedUserOutlinedIcon />,
  },
  {
    number: '60s',
    label: 'On-Chain Audit Anchor Cadence',
    icon: <ShieldOutlinedIcon />,
  },
]

export const StatsWidget: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, md: 5 },
        height: '100%',
        borderRadius: '16px',
        background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.main} 100%)`,
        border: 1,
        borderColor: alpha(theme.palette.primary.main, 0.35),
        position: 'relative',
        overflow: 'hidden',
        color: theme.palette.primary.contrastText,
      }}
    >
      {/* Subtle Ambient Rings */}
      <Box
        aria-hidden='true'
        sx={{
          position: 'absolute',
          top: -50,
          right: -50,
          width: 200,
          height: 200,
          borderRadius: '50%',
          bgcolor: alpha(theme.palette.common.white, 0.08),
        }}
      />
      <Box
        aria-hidden='true'
        sx={{
          position: 'absolute',
          bottom: -30,
          left: -30,
          width: 150,
          height: 150,
          borderRadius: '50%',
          bgcolor: alpha(theme.palette.common.white, 0.06),
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Typography
          variant='h5'
          gutterBottom
          sx={{
            fontFamily: brandTypography.display.stack,
            fontWeight: 700,
            mb: 4,
            color: 'common.white',
          }}
        >
          {t('landing.statsWidget.title', 'Control Plane Telemetry')}
        </Typography>

        {statsList.map((stat, index) => (
          <Box
            key={stat.number}
            sx={{
              mb: 3.5,
              pb: index < statsList.length - 1 ? 3.5 : 0,
              borderBottom:
                index < statsList.length - 1
                  ? `1px solid ${alpha(theme.palette.common.white, 0.2)}`
                  : 'none',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: alpha(theme.palette.common.white, 0.16),
                  color: 'common.white',
                }}
              >
                {stat.icon}
              </Box>
              <Typography
                variant='h3'
                sx={{
                  fontFamily: brandTypography.display.stack,
                  fontWeight: 700,
                  letterSpacing: '-1px',
                  color: 'common.white',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {stat.number}
              </Typography>
            </Box>
            <Typography
              variant='body2'
              sx={{
                opacity: 0.92,
                fontWeight: 500,
                color: 'common.white',
              }}
            >
              {t(`landing.statsWidget.items.${index}.label`, stat.label)}
            </Typography>
          </Box>
        ))}

        <Box
          sx={{
            mt: 4,
            p: 2.5,
            borderRadius: '12px',
            bgcolor: alpha(theme.palette.common.white, 0.12),
            backdropFilter: 'blur(10px)',
          }}
        >
          <Typography variant='body2' sx={{ fontWeight: 600, mb: 0.5, color: 'common.white' }}>
            {t('landing.statsWidget.footerTitle', 'Hardware-verified in real time')}
          </Typography>
          <Typography variant='caption' sx={{ opacity: 0.9, color: 'common.white' }}>
            {t(
              'landing.statsWidget.footerSubtitle',
              'Every human session, MCP tool call, and NFC door tap is cryptographically verified and anchored.',
            )}
          </Typography>
        </Box>
      </Box>
    </Paper>
  )
}

export default StatsWidget
