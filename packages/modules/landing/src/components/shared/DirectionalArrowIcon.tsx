import React from 'react'
import { useTheme } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import type { SvgIconProps } from '@mui/material/SvgIcon'

export const DirectionalArrowIcon: React.FC<SvgIconProps> = ({ sx, ...props }) => {
  const theme = useTheme()
  const isRtl = theme.direction === 'rtl'

  return (
    <ArrowForwardIcon
      aria-hidden='true'
      {...props}
      sx={[
        {
          transform: isRtl ? 'scaleX(-1)' : undefined,
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    />
  )
}

export default DirectionalArrowIcon
