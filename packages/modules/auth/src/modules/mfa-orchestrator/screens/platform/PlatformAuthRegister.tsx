import { useState, useCallback } from 'react'
import { errorMessage } from '../../utils/errors'
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Alert,
  Stack,
} from '@mui/material'
import Fingerprint from '@mui/icons-material/Fingerprint'
import Lock from '@mui/icons-material/Lock'
import CheckCircle from '@mui/icons-material/CheckCircle'
import ArrowForward from '@mui/icons-material/ArrowForward'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AdaptiveLogo } from '@serafort/theme'
import {
  AuthPageLayout,
  AuthCard,
} from '../../../authentication-core/components/shared/auth'
import { usePasskey } from '../../hooks'
import { Path as AuthPath } from '@auth/routes/path'

export default function PlatformAuthRegister() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const [isComplete, setIsComplete] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const { registerPasskey, isLoading, error: passkeyError } = usePasskey()

  const handleRegister = useCallback(async () => {
    setLocalError(null)
    try {
      await registerPasskey({ authenticatorAttachment: 'platform' })
      setIsComplete(true)
    } catch (err: unknown) {
      setLocalError(
        errorMessage(err) ||
          t('passkey.register_failed', 'Failed to register biometric authenticator.'),
      )
    }
  }, [registerPasskey, t])

  const displayError = localError || passkeyError

  return (
    <AuthPageLayout maxWidth={420} logo={false} backdrop={false}>
      <AuthCard surface='adaptive' padding='comfortable'>
        <Box sx={{ textAlign: 'center' }}>
          {/* Anchored Brand Logo inside card container */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <AdaptiveLogo height={28} />
          </Box>

          {/* Biometric / Success Badge */}
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 'var(--sf-radius-full, 9999px)',
              bgcolor: isComplete
                ? 'var(--sf-bio-success-bg, #F0FDF4)'
                : 'var(--sf-bio-primary-subtle, #E0F2FE)',
              border: `1px solid ${isComplete ? '#BBF7D0' : '#BAE6FD'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2.5,
              position: 'relative',
              transition: 'all 0.3s ease',
              '@keyframes pulseGlow': {
                '0%': { boxShadow: '0 0 0 0 rgba(2, 132, 199, 0.45)' },
                '70%': { boxShadow: '0 0 0 14px rgba(2, 132, 199, 0)' },
                '100%': { boxShadow: '0 0 0 0 rgba(2, 132, 199, 0)' },
              },
              animation: isLoading ? 'pulseGlow 1.8s infinite' : 'none',
            }}
          >
            {isComplete ? (
              <CheckCircle sx={{ fontSize: 36, color: 'var(--sf-bio-success, #16A34A)' }} />
            ) : isLoading ? (
              <CircularProgress size={32} thickness={3.5} sx={{ color: 'var(--sf-bio-primary, #0284C7)' }} />
            ) : (
              <Fingerprint sx={{ fontSize: 36, color: 'var(--sf-bio-primary, #0284C7)' }} />
            )}
          </Box>

          <Typography
            component='h1'
            variant='h6'
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.02em',
              mb: 1,
              color: 'var(--sf-bio-text-primary, #0F172A)',
            }}
          >
            {isComplete
              ? t('passkey.registration_complete', 'Passkey Registered!')
              : t('passkey.set_up_biometric', 'Set Up Biometric Sign-In')}
          </Typography>

          <Typography
            variant='body2'
            sx={{
              mb: 3,
              maxWidth: 360,
              mx: 'auto',
              lineHeight: 1.5,
              fontSize: '0.875rem',
              color: 'var(--sf-bio-text-secondary, #475569)',
            }}
          >
            {isComplete
              ? t(
                  'passkey.can_now_sign_in',
                  'You can now sign in using Touch ID, Face ID, or Windows Hello.',
                )
              : t(
                  'passkey.registration_subtitle',
                  'Enable instant, secure sign-in with your device biometrics.',
                )}
          </Typography>

          {displayError && (
            <Alert
              severity='error'
              role='alert'
              aria-live='polite'
              sx={{
                mb: 3,
                textAlign: 'start',
                borderRadius: 'var(--sf-radius-md, 8px)',
                '& .MuiAlert-message': { fontWeight: 600 },
              }}
            >
              {displayError}
            </Alert>
          )}

          {!isComplete ? (
            <Box>
              {/* Condensed 2-Point Value Props (Transparent, No Heavy Tint Fills) */}
              <Box
                sx={{
                  mb: 3,
                  p: 2,
                  borderRadius: 'var(--sf-radius-md, 8px)',
                  bgcolor: 'var(--sf-bio-surface-subtle, #F1F5F9)',
                  border: '1px solid var(--sf-bio-border-subtle, #E2E8F0)',
                  textAlign: 'start',
                }}
              >
                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <CheckCircle sx={{ fontSize: 18, color: 'var(--sf-bio-primary, #0284C7)', mt: 0.25, flexShrink: 0 }} />
                    <Box>
                      <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8125rem' }}>
                        {t('passkey.benefit_phishing_title', 'Phishing-resistant')}
                      </Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4 }}>
                        {t('passkey.benefit_phishing_desc', 'Cryptographically bound to this domain. Credentials cannot be intercepted.')}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <CheckCircle sx={{ fontSize: 18, color: 'var(--sf-bio-primary, #0284C7)', mt: 0.25, flexShrink: 0 }} />
                    <Box>
                      <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8125rem' }}>
                        {t('passkey.benefit_device_title', 'On-device biometric security')}
                      </Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4 }}>
                        {t('passkey.benefit_device_desc', 'Touch ID, Face ID, or Windows Hello. Your biometric data never leaves your device.')}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Box>

              <Stack spacing={1.5}>
                {/* Single-step Primary Registration Action — Direct Hardware Invocation */}
                <Button
                  fullWidth
                  variant='contained'
                  size='large'
                  onClick={handleRegister}
                  disabled={isLoading}
                  startIcon={
                    isLoading ? (
                      <CircularProgress size={18} color='inherit' />
                    ) : (
                      <Fingerprint sx={{ fontSize: 20 }} />
                    )
                  }
                  sx={{
                    minHeight: { xs: 48, sm: 44 },
                    borderRadius: 'var(--sf-radius-md, 8px)',
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '0.875rem',
                    bgcolor: 'var(--sf-bio-primary, #0284C7)',
                    color: '#FFFFFF',
                    '&:hover': {
                      bgcolor: 'var(--sf-bio-primary-hover, #0369A1)',
                    },
                    '&.Mui-disabled': {
                      bgcolor: 'var(--sf-bio-surface-subtle, #F1F5F9)',
                      color: 'var(--sf-bio-text-disabled, #94A3B8)',
                    },
                  }}
                >
                  {isLoading
                    ? t('passkey.prompting_device', 'Prompting device...')
                    : t('passkey.register_this_device', 'Register This Device')}
                </Button>

                {/* Secondary Escape Action — 44px Minimum Hit Target */}
                <Button
                  fullWidth
                  variant='text'
                  onClick={() => navigate(-1)}
                  disabled={isLoading}
                  sx={{
                    minHeight: 44,
                    py: '10px',
                    px: '16px',
                    textTransform: 'none',
                    color: 'var(--sf-bio-text-secondary, #475569)',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    borderRadius: 'var(--sf-radius-md, 8px)',
                    '&:hover': {
                      bgcolor: 'var(--sf-bio-surface-subtle, #F1F5F9)',
                      color: 'var(--sf-bio-text-primary, #0F172A)',
                    },
                  }}
                >
                  {t('common.skip_for_now', 'Skip for now')}
                </Button>
              </Stack>
            </Box>
          ) : (
            /* Complete State */
            <Box>
              <Button
                fullWidth
                variant='contained'
                size='large'
                onClick={() => navigate(AuthPath.account.overview)}
                endIcon={<ArrowForward fontSize='small' />}
                sx={{
                  minHeight: { xs: 48, sm: 44 },
                  borderRadius: 'var(--sf-radius-md, 8px)',
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '0.875rem',
                  bgcolor: 'var(--sf-bio-primary, #0284C7)',
                  color: '#FFFFFF',
                  '&:hover': {
                    bgcolor: 'var(--sf-bio-primary-hover, #0369A1)',
                  },
                }}
              >
                {t('passkey.go_to_account', 'Go to Account Overview')}
              </Button>
            </Box>
          )}

          {/* Technical Protocol Footer */}
          <Stack
            direction='row'
            spacing={0.75}
            alignItems='center'
            justifyContent='center'
            sx={{ mt: 3 }}
          >
            <Lock sx={{ fontSize: 13, color: 'var(--sf-bio-text-muted, #64748B)' }} />
            <Typography
              variant='caption'
              sx={{
                fontSize: '0.6875rem',
                color: 'var(--sf-bio-text-muted, #64748B)',
                fontWeight: 400,
              }}
            >
              {t('passkey.fido2_secure_meta', 'Secured by FIDO2 / WebAuthn standard')}
            </Typography>
          </Stack>
        </Box>
      </AuthCard>
    </AuthPageLayout>
  )
}
