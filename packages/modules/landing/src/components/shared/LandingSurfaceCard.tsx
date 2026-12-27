import React from 'react'
import { Box, alpha, useTheme, type SxProps, type Theme } from '@mui/material'

export interface LandingSurfaceCardProps {
  highlighted?: boolean
  interactive?: boolean
  children: React.ReactNode
  sx?: SxProps<Theme>
}

export const LandingSurfaceCard: React.FC<LandingSurfaceCardProps> = ({
  highlighted = false,
  interactive = false,
  children,
  sx,
}) => {
  const theme = useTheme()

  return (
    <Box
      sx={[
        {
          minWidth: 0,
          boxSizing: 'border-box',
          p: { xs: 2, sm: 3 },
          borderRadius: '16px',
          bgcolor: highlighted
            ? alpha(theme.palette.background.paper, 1)
            : alpha(theme.palette.background.paper, 0.85),
          backdropFilter: 'blur(12px)',
          border: 1,
          borderColor: highlighted ? 'primary.main' : 'divider',
          transition: 'border-color 120ms ease-out',
          ...(interactive
            ? {
                '&:hover': {
                  borderColor: highlighted
                    ? 'primary.main'
                    : alpha(theme.palette.primary.main, 0.5),
                },
              }
            : {}),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Box>
  )
}

export default LandingSurfaceCard
