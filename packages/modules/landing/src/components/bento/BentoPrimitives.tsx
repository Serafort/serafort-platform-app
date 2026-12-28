import React from 'react'
import { Box, Typography, alpha, useTheme } from '@mui/material'
import { brandTypography } from '@serafort/theme'
import { getAgentAccent, getSemanticTextColor } from '../landingTheme'

export interface BentoCardProps {
  children: React.ReactNode
  colSpanLg?: number
}

export const BentoCard: React.FC<BentoCardProps> = ({ children, colSpanLg = 1 }) => {
  const theme = useTheme()
  return (
    <Box
      component='article'
      sx={{
        gridColumn: {
          xs: 'span 1',
          md: colSpanLg > 1 ? 'span 2' : 'span 1',
          lg: `span ${colSpanLg}`,
        },
        minWidth: 0,
        maxWidth: '100%',
        overflow: 'hidden',
        height: '100%',
        p: { xs: 2, sm: 3 },
        boxSizing: 'border-box',
        borderRadius: '16px',
        bgcolor: alpha(theme.palette.background.paper, 0.8),
        backdropFilter: 'blur(12px)',
        border: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 2,
        transition: 'border-color 120ms ease-out',
        '&:hover': {
          borderColor: alpha(theme.palette.primary.main, 0.5),
        },
      }}
    >
      {children}
    </Box>
  )
}

export interface StatusPillProps {
  label: string
  colorKey: 'success' | 'secondary' | 'neutral'
}

export const StatusPill: React.FC<StatusPillProps> = ({ label, colorKey }) => {
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)
  const paletteColor =
    colorKey === 'secondary' ? agentAccent : theme.palette.success.main

  const bg =
    colorKey === 'neutral'
      ? alpha(theme.palette.background.default, 0.7)
      : alpha(paletteColor, 0.15)
  const border =
    colorKey === 'neutral' ? theme.palette.divider : alpha(paletteColor, 0.4)
  const textColor =
    colorKey === 'success' ? getSemanticTextColor(theme, 'success') : theme.palette.text.primary

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.5,
        py: 0.5,
        borderRadius: '9999px',
        bgcolor: bg,
        border: 1,
        borderColor: border,
        color: textColor,
        flexShrink: 0,
      }}
    >
      <Box
        component='span'
        aria-hidden='true'
        sx={{ width: 6, height: 6, borderRadius: '9999px', bgcolor: paletteColor }}
      />
      <Typography component='span' sx={{ fontSize: '0.75rem', fontWeight: 500, lineHeight: 1.33 }}>
        {label}
      </Typography>
    </Box>
  )
}

export const IconBadge: React.FC<{ icon: React.ReactNode }> = ({ icon }) => {
  const theme = useTheme()
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 36,
        height: 36,
        borderRadius: '9999px',
        bgcolor: alpha(theme.palette.primary.main, 0.15),
        border: 1,
        borderColor: alpha(theme.palette.primary.main, 0.4),
        color: 'primary.main',
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
  )
}

export const bentoCardTitleSx = {
  fontFamily: brandTypography.display.stack,
  fontSize: '1.125rem',
  fontWeight: 600,
  lineHeight: 1.44,
  letterSpacing: '-0.25px',
  color: 'text.primary',
}

export const bentoMonoSmSx = {
  fontFamily: brandTypography.mono.stack,
  fontSize: '0.75rem',
  fontWeight: 500,
  lineHeight: 1.5,
}
