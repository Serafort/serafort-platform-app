import React from 'react'
import { Box, Stack, Typography, alpha, useTheme } from '@mui/material'
import type { AdminTone } from './tone'

export interface AdminEmptyStateProps {
  icon?: React.ReactNode
  /** Already-translated headline, e.g. "No roles yet". */
  title: React.ReactNode
  /** Already-translated explanation of what would appear here, and why. */
  description?: React.ReactNode
  /** Onboarding call to action. */
  action?: React.ReactNode
  tone?: AdminTone
  /** Renders the error tone and an assertive live region. */
  variant?: 'empty' | 'error'
  id?: string
}

/**
 * The idle/empty and error panels for an admin collection.
 */
const AdminEmptyState: React.FC<AdminEmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  tone = 'primary',
  variant = 'empty',
  id,
}) => {
  const theme = useTheme()
  const effectiveTone = variant === 'error' ? 'error' : tone
  const accentColor = theme.palette[effectiveTone].main

  return (
    <Box
      id={id}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      sx={{
        p: { xs: 4, sm: 6 },
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {icon && (
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2,
            bgcolor: alpha(accentColor, 0.1),
            color: accentColor,
            '& > svg': { fontSize: 28 },
          }}
        >
          {icon}
        </Box>
      )}

      <Typography variant='h6' sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>

      {description && (
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{ maxWidth: 440, mb: action ? 3 : 0 }}
        >
          {description}
        </Typography>
      )}

      {action && <Stack direction='row' spacing={2}>{action}</Stack>}
    </Box>
  )
}

export default AdminEmptyState
