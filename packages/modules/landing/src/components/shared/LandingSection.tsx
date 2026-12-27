import React from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

export interface LandingSectionProps {
  id?: string
  bordered?: boolean
  children: React.ReactNode
  sx?: SxProps<Theme>
}

export const LandingSection: React.FC<LandingSectionProps> = ({
  id,
  bordered = false,
  children,
  sx,
}) => {
  return (
    <Box
      component='section'
      id={id}
      sx={[
        {
          py: { xs: 5, md: 8 },
          ...(bordered ? { borderTop: 1, borderColor: 'divider' } : {}),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Box>
  )
}

export default LandingSection
