import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Button, Typography, useTheme } from '@mui/material'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import { brandTypography } from '@serafort/theme'
import { getSemanticTextColor } from '../landingTheme'

export interface ContactSuccessStateProps {
  topicLabel: string
  email: string
  onReset: () => void
}

export const ContactSuccessState: React.FC<ContactSuccessStateProps> = ({
  topicLabel,
  email,
  onReset,
}) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const panelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    panelRef.current?.focus()
  }, [])

  return (
    <Box
      ref={panelRef}
      tabIndex={-1}
      role='status'
      aria-live='polite'
      sx={{ textAlign: 'center', py: 4, outline: 'none' }}
    >
      <CheckCircleOutlinedIcon
        sx={{ fontSize: 56, color: getSemanticTextColor(theme, 'success'), mb: 2 }}
      />
      <Typography
        component='h3'
        sx={{
          fontFamily: brandTypography.display.stack,
          fontSize: '1.25rem',
          fontWeight: 700,
          color: 'text.primary',
          mb: 1,
        }}
      >
        {t('landing.contactScreen.success.title', 'Inquiry Received')}
      </Typography>
      <Typography
        variant='body2'
        sx={{ color: 'text.secondary', mb: 3, maxWidth: '46ch', mx: 'auto' }}
      >
        {t(
          'landing.contactScreen.success.body',
          'Your {{topic}} request has been logged. Our team will respond to {{email}} within 1 business day.',
          { topic: topicLabel, email },
        )}
      </Typography>
      <Button
        variant='outlined'
        onClick={onReset}
        sx={{ minHeight: 44, px: 3, borderRadius: '10px', textTransform: 'none' }}
      >
        {t('landing.contactScreen.success.reset', 'Send Another Message')}
      </Button>
    </Box>
  )
}

export default ContactSuccessState
