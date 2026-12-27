import { useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import Fingerprint from '@mui/icons-material/Fingerprint'
import Security from '@mui/icons-material/Security'
import Lock from '@mui/icons-material/Lock'
import { useTranslation } from 'react-i18next'
import { usePasskey } from '../../hooks'

interface PasskeySetupProps {
  open?: boolean
  onClose?: () => void
  onSuccess?: () => void
  onError?: (error: string) => void
  friendlyName?: string
}

export default function PasskeySetup({
  open = true,
  onClose,
  onSuccess,
  onError,
  friendlyName,
}: PasskeySetupProps) {
  const { t } = useTranslation('auth')
  const theme = useTheme()
  const [waitingForConfirmation, setWaitingForConfirmation] = useState(false)
  const { registerPasskey, isLoading, error } = usePasskey()

  const handleSetupPasskey = async () => {
    setWaitingForConfirmation(true)
    try {
      await registerPasskey({ friendlyName })
      onSuccess?.()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      onError?.(
        message ||
          t('passkey.errorSetupFailed', 'Passkey registration was cancelled or did not complete.'),
      )
    } finally {
      setWaitingForConfirmation(false)
    }
  }

  const handleCancel = () => {
    if (!isLoading && !waitingForConfirmation) onClose?.()
  }

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth='xs'
      fullWidth
      aria-labelledby='passkey-setup-title'
      slotProps={{
        paper: {
          sx: {
            borderRadius: 'var(--sf-radius-lg, 16px)',
            p: { xs: 2, sm: 3 },
            maxWidth: 440,
            bgcolor: 'background.paper',
            backgroundImage: 'none',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'var(--sf-shadow-modal, 0 10px 15px -3px rgba(15, 23, 42, 0.08))',
          },
        },
      }}
    >
      <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 3, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2.5 }}>
          <Avatar
            aria-hidden
            sx={{
              width: 52,
              height: 52,
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              color: 'var(--sf-mfa-primary, #0284C7)',
              borderRadius: 'var(--sf-radius-lg, 12px)',
              border: '2px solid',
              borderColor: alpha(theme.palette.primary.main, 0.25),
              '@keyframes pulseGlow': {
                '0%': { boxShadow: '0 0 0 0 rgba(2, 132, 199, 0.45)' },
                '70%': { boxShadow: '0 0 0 12px rgba(2, 132, 199, 0)' },
                '100%': { boxShadow: '0 0 0 0 rgba(2, 132, 199, 0)' },
              },
              animation: waitingForConfirmation ? 'pulseGlow 1.8s infinite' : 'none',
            }}
          >
            <Fingerprint sx={{ fontSize: 32 }} />
          </Avatar>
        </Box>

        <Typography
          id='passkey-setup-title'
          component='h2'
          variant='h5'
          sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.027em' }}
        >
          {t('passkey.setupTitle', 'Set up a passkey')}
        </Typography>
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{ mb: 2.5, lineHeight: 1.55, maxInlineSize: 360, mx: 'auto', fontSize: '0.875rem' }}
        >
          {t(
            'passkey.setupDesc',
            'Sign in with the fingerprint, face or security key you already use to unlock this device — no password to type or remember.',
          )}
        </Typography>

        {/* Benefit lockup */}
        <Stack
          direction='row'
          spacing={1}
          justifyContent='center'
          alignItems='center'
          sx={{
            mb: 3,
            py: 1,
            px: 1.5,
            borderRadius: 'var(--sf-radius-md, 8px)',
            bgcolor: alpha(theme.palette.action.selected, 0.05),
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant='caption' sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem' }}>
            ⚡ {t('passkey.benefitFaster', 'Faster sign-in')}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.disabled' }}>•</Typography>
          <Typography variant='caption' sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem' }}>
            🛡️ {t('passkey.benefitPhishingResistant', 'Phishing-resistant')}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.disabled' }}>•</Typography>
          <Typography variant='caption' sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem' }}>
            ☁️ {t('passkey.benefitSynced', 'Syncs across devices')}
          </Typography>
        </Stack>

        {error && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: 'var(--sf-radius-md, 8px)', textAlign: 'start' }}>
            {error}
          </Alert>
        )}

        {waitingForConfirmation && (
          <Stack spacing={1} sx={{ mb: 3 }}>
            <Stack
              direction='row'
              spacing={2}
              alignItems='center'
              justifyContent='center'
              role='status'
              sx={{ bgcolor: 'action.hover', borderRadius: 'var(--sf-radius-md, 8px)', py: 2, px: 3 }}
            >
              <CircularProgress size={20} thickness={4} />
              <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 600 }}>
                {t('passkey.waitingConfirmation', 'Waiting for confirmation…')}
              </Typography>
            </Stack>
            <Typography variant='caption' color='text.secondary'>
              {t('passkey.checkBrowser', 'Touch your sensor or follow your browser’s prompt.')}
            </Typography>
          </Stack>
        )}

        <Button
          fullWidth
          variant='contained'
          startIcon={waitingForConfirmation ? <CircularProgress size={18} color='inherit' /> : <Security />}
          onClick={handleSetupPasskey}
          disabled={isLoading || waitingForConfirmation}
          sx={{
            minHeight: 44,
            mb: 1.5,
            borderRadius: 'var(--sf-radius-md, 8px)',
            fontWeight: 700,
            textTransform: 'none',
            bgcolor: 'var(--sf-mfa-primary, #0284C7)',
            color: '#FFFFFF',
            '&:hover': {
              bgcolor: 'var(--sf-mfa-primary-hover, #0369A1)',
            },
            '&.Mui-disabled': {
              bgcolor: 'var(--sf-mfa-surface-subtle, #F1F5F9)',
              color: 'var(--sf-mfa-text-disabled, #94A3B8)',
            },
          }}
        >
          {isLoading || waitingForConfirmation
            ? t('passkey.settingUp', 'Setting up…')
            : t('passkey.useSecurityKey', 'Use this device')}
        </Button>

        <Button
          fullWidth
          variant='outlined'
          onClick={handleCancel}
          disabled={isLoading || waitingForConfirmation}
          sx={{
            minHeight: 44,
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: 'var(--sf-radius-md, 8px)',
            borderColor: 'divider',
            color: 'text.secondary',
            '&:hover': {
              borderColor: 'text.primary',
              color: 'text.primary',
              bgcolor: 'transparent',
            },
          }}
        >
          {t('common.cancel', 'Cancel')}
        </Button>

        <Stack
          direction='row'
          spacing={0.75}
          alignItems='center'
          justifyContent='center'
          sx={{ mt: 3 }}
        >
          <Lock aria-hidden sx={{ fontSize: 14, color: 'text.disabled' }} />
          <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 500 }}>
            {t('passkey.securedByWebauthn', 'Secured by WebAuthn')}
          </Typography>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}
