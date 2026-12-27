import React from 'react'
import { Box, Typography, alpha, useTheme } from '@mui/material'
import { brandTypography } from '@serafort/theme'
import { getAgentAccent, getSemanticTextColor } from '../landingTheme'

export interface LandingPageHeaderProps {
  badge?: string
  tone?: 'agent' | 'primary' | 'success'
  title: string
  subtitle?: string
  meta?: string
  align?: 'left' | 'center'
  actions?: React.ReactNode
}

export const LandingPageHeader: React.FC<LandingPageHeaderProps> = ({
  badge,
  tone = 'agent',
  title,
  subtitle,
  meta,
  align = 'center',
  actions,
}) => {
  const theme = useTheme()
  const accent =
    tone === 'agent'
      ? getAgentAccent(theme)
      : tone === 'success'
        ? theme.palette.success.main
        : theme.palette.primary.main
  const badgeTextColor =
    tone === 'success' ? getSemanticTextColor(theme, 'success') : theme.palette.text.primary

  const isCentered = align === 'center'

  return (
    <Box
      component='section'
      sx={{
        pt: { xs: 4, md: 8 },
        pb: { xs: 3, md: 6 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: isCentered ? 'center' : 'flex-start',
        textAlign: isCentered ? 'center' : 'start',
        gap: 2.5,
      }}
    >
      {badge && (
        <Box
          component='span'
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 0.75,
            borderRadius: '9999px',
            bgcolor: alpha(accent, 0.15),
            border: 1,
            borderColor: alpha(accent, 0.4),
            color: badgeTextColor,
          }}
        >
          <Box
            component='span'
            aria-hidden='true'
            sx={{
              width: 8,
              height: 8,
              borderRadius: '9999px',
              bgcolor: accent,
            }}
          />
          <Typography
            component='span'
            sx={{
              fontSize: '0.75rem',
              fontWeight: 500,
              lineHeight: 1.33,
              letterSpacing: '0.2px',
            }}
          >
            {badge}
          </Typography>
        </Box>
      )}

      <Typography
        component='h1'
        sx={{
          fontFamily: brandTypography.display.stack,
          fontSize: { xs: 'clamp(1.75rem, 6.5vw, 2.125rem)', sm: '2.5rem', md: '3rem' },
          lineHeight: { xs: 1.18, md: 1.12 },
          letterSpacing: { xs: '-0.75px', md: '-1.2px' },
          fontWeight: 700,
          color: 'text.primary',
          maxWidth: isCentered ? '22ch' : '26ch',
          textWrap: 'balance',
        }}
      >
        {title}
      </Typography>

      {subtitle && (
        <Typography
          sx={{
            fontSize: { xs: '0.9375rem', md: '1rem' },
            lineHeight: 1.625,
            color: 'text.secondary',
            maxWidth: '62ch',
            textWrap: 'pretty',
          }}
        >
          {subtitle}
        </Typography>
      )}

      {meta && (
        <Typography
          sx={{
            fontFamily: brandTypography.mono.stack,
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'text.secondary',
          }}
        >
          {meta}
        </Typography>
      )}

      {actions && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: isCentered ? 'center' : 'flex-start',
            gap: 2,
            pt: 0.5,
          }}
        >
          {actions}
        </Box>
      )}
    </Box>
  )
}

export default LandingPageHeader
