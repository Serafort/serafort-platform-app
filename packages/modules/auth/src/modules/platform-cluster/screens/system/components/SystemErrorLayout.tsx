import React from 'react'
import { Box, Typography, Avatar, useTheme, alpha } from '@mui/material'
import { AdaptiveLogo } from '@serafort/theme'
import { motion } from 'framer-motion'

export interface SystemErrorLayoutProps {
  icon: React.ReactNode
  iconColor?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | string
  overline: React.ReactNode
  overlineColor?: string
  title: React.ReactNode
  description?: React.ReactNode
  dynamicStatus?: React.ReactNode
  actions?: React.ReactNode
  footer?: React.ReactNode
}

export default function SystemErrorLayout({
  icon,
  iconColor = 'primary',
  overline,
  overlineColor,
  title,
  description,
  dynamicStatus,
  actions,
  footer,
}: SystemErrorLayoutProps) {
  const theme = useTheme()

  const isPaletteColor = ['primary', 'secondary', 'error', 'warning', 'info', 'success'].includes(iconColor)
  const safeIconColor = isPaletteColor ? (theme.palette as any)[iconColor].main : iconColor
  const iconBg = isPaletteColor 
    ? alpha((theme.palette as any)[iconColor].main, 0.1) 
    : alpha(safeIconColor, 0.1)
  const iconBorderColor = isPaletteColor
    ? alpha((theme.palette as any)[iconColor].main, 0.2)
    : alpha(safeIconColor, 0.2)

  return (
    <Box 
      sx={{ 
        width: '100%', 
        minHeight: '100dvh', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        bgcolor: '#F8FAFC', 
        p: { xs: 2, sm: 3, md: 4 },
        boxSizing: 'border-box'
      }}
    >
      <Box
        className='animate-scale-in'
        component={motion.div}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        sx={{ width: '100%', maxWidth: 440 }}
      >
        <Box sx={{
          width: '100%',
          bgcolor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          p: '36px 32px',
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 10px 15px -3px rgba(15, 23, 42, 0.04)',
          boxSizing: 'border-box'
        }}>
          {/* Internal Logo Slot */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <AdaptiveLogo height={26} />
          </Box>

          {/* Icon Badge Slot */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <Avatar
              variant="rounded"
              sx={{
                width: 48,
                height: 48,
                bgcolor: iconBg,
                color: safeIconColor,
                borderRadius: '12px',
                border: '1px solid',
                borderColor: iconBorderColor,
              }}
            >
              {icon}
            </Avatar>
          </Box>

          {/* Header Slot */}
          <Box sx={{ textAlign: 'center', mb: 1 }}>
            {/* Status Overline */}
            <Typography
              sx={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: overlineColor || safeIconColor,
                mb: 1,
                display: 'block'
              }}
            >
              {overline}
            </Typography>

            <Typography
              variant="h1"
              sx={{
                fontSize: '22px',
                fontWeight: 700,
                color: '#0F172A',
                mb: 1.5,
                letterSpacing: '-0.025em'
              }}
            >
              {title}
            </Typography>

            {/* Description Slot */}
            {description && (
              <Typography
                variant="body2"
                sx={{
                  fontSize: '14px',
                  fontWeight: 400,
                  color: '#475569',
                  lineHeight: 1.6,
                  maxWidth: 420,
                  mx: 'auto',
                  mb: (dynamicStatus || actions) ? 4 : 0
                }}
              >
                {description}
              </Typography>
            )}
          </Box>

          {/* Dynamic Status Slot */}
          {dynamicStatus && (
            <Box sx={{ mb: actions ? 4 : 0 }}>
              {dynamicStatus}
            </Box>
          )}

          {/* Action Button Row */}
          {actions && (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' }, 
              gap: 1.5,
              mb: footer ? 4 : 0,
              '& > *': { flex: 1, minHeight: '44px', borderRadius: '8px' }
            }}>
              {actions}
            </Box>
          )}

          {/* Footer Slot */}
          {footer && (
            <Box sx={{ textAlign: 'center' }}>
              {footer}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  )
}
