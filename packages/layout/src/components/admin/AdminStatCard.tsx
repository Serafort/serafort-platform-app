import React from 'react'
import { Box, Card, CardContent, Skeleton, Stack, Typography, alpha, useTheme } from '@mui/material'
import type { AdminTone } from './tone'

export interface AdminStatCardProps {
  /** Already-translated metric name. */
  label: React.ReactNode
  /**
   * The measured value. Pass `undefined` while it is still being fetched.
   */
  value?: React.ReactNode
  icon?: React.ReactNode
  tone?: AdminTone
  /** Already-translated qualifier under the value, e.g. "in the last 30 days". */
  caption?: React.ReactNode
  id?: string
}

const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  icon,
  tone = 'primary',
  caption,
  id,
}) => {
  const theme = useTheme()
  const accentColor = theme.palette[tone].main

  return (
    <Card
      id={id}
      variant='outlined'
      sx={{
        borderRadius: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack direction='row' alignItems='center' justifyContent='space-between' spacing={1} sx={{ mb: 1.5 }}>
          <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500 }}>
            {label}
          </Typography>
          {icon && (
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(accentColor, 0.1),
                color: accentColor,
                '& > svg': { fontSize: 20 },
              }}
            >
              {icon}
            </Box>
          )}
        </Stack>

        <Box sx={{ mb: caption ? 0.5 : 0 }}>
          {value === undefined ? (
            <Skeleton variant='text' width={80} height={36} />
          ) : (
            <Typography variant='h4' sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {value}
            </Typography>
          )}
        </Box>

        {caption && (
          <Typography variant='caption' color='text.secondary'>
            {caption}
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

export default AdminStatCard
