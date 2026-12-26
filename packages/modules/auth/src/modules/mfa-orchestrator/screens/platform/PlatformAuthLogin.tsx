import { useState, useEffect, useRef, useCallback } from 'react'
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
import Refresh from '@mui/icons-material/Refresh'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@serafort/platform-store'
import { secureTokenManager } from '@serafort/platform-core'
import { AdaptiveLogo } from '@serafort/theme'
import {
  AuthPageLayout,
  AuthCard,
} from '../../../authentication-core/components/shared/auth'
import { usePasskey } from '../../hooks'
import { Path as AuthPath } from '@auth/routes/path'
import { AppPaths } from '@serafort/shared-types'

export default function PlatformAuthLogin() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const setUser = useAppStore((state) => state.setUser)
  const { loginWithPasskey, isLoading, error: passkeyError } = usePasskey()
  const [localError, setLocalError] = useState<string | null>(null)
  const autoTriggeredRef = useRef(false)

  const handleBiometricAuth = useCallback(async () => {
    setLocalError(null)
    try {
      const response = await loginWithPasskey()
      if (response?.data?.user) {
        setUser(response.data.user)
      }
      if (response?.data?.token) {
        secureTokenManager.setTokens({
          accessToken: response.data.token,
          expiresAt: Date.now() + (response.data.expires_in || 3600) * 1000,
        })
      }
      navigate(AuthPath.account.overview)
    } catch (err: unknown) {
      setLocalError(
        errorMessage(err) ||
          t('passkey.biometric_cancelled', 'Biometric authentication was cancelled or failed.'),
      )
    }
  }, [loginWithPasskey, navigate, setUser, t])

  useEffect(() => {
    if (!autoTriggeredRef.current && typeof window !== 'undefined' && window.PublicKeyCredential) {
      autoTriggeredRef.current = true
      handleBiometricAuth()
    }
  }, [handleBiometricAuth])

  const isScanning = isLoading
  const displayError = localError || passkeyError

  return (
    <AuthPageLayout maxWidth={400} logo={false} backdrop={false}>
      <AuthCard surface='adaptive' padding='comfortable'>
        <Box sx={{ textAlign: 'center' }}>
          {/* Anchored Brand Logo inside card container */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <AdaptiveLogo height={28} />
          </Box>

          {/* Biometric Badge with Pulsing Polling Ring */}
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 'var(--sf-radius-full, 9999px)',
              bgcolor: 'var(--sf-bio-primary-subtle, #E0F2FE)',
              border: '1px solid #BAE6FD',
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
              animation: isScanning ? 'pulseGlow 1.8s infinite' : 'none',
            }}
          >
            {isScanning ? (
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
            {isScanning
              ? t('passkey.verifying', 'Verifying your identity...')
              : t('passkey.use_biometric', 'Use Biometric to Sign In')}
          </Typography>

          <Typography
            variant='body2'
            sx={{
              mb: 3,
              maxWidth: 340,
              mx: 'auto',
              lineHeight: 1.5,
              fontSize: '0.875rem',
              color: 'var(--sf-bio-text-secondary, #475569)',
            }}
          >
            {isScanning
              ? t(
                  'passkey.verifying_touch_sensor',
                  'Touch your fingerprint sensor or verify with camera…',
                )
              : t(
                  'passkey.biometric_description',
                  "Use your device's built-in authenticator — Touch ID, Face ID, or Windows Hello — for a fast, secure sign-in.",
                )}
          </Typography>

          {displayError && (
            <Alert
              severity='error'
              role='alert'
              aria-live='polite'
              action={
                <Button
                  color='inherit'
                  size='small'
                  startIcon={<Refresh />}
                  onClick={handleBiometricAuth}
                  sx={{ textTransform: 'none', fontWeight: 700 }}
                >
                  {t('common.retry', 'Retry')}
                </Button>
              }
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

          <Stack spacing={1.5}>
            {/* Primary Action Button — Single Leading Biometric Icon, Zero Trailing Arrows */}
            <Button
              fullWidth
              variant='contained'
              size='large'
              onClick={handleBiometricAuth}
              disabled={isScanning}
              startIcon={
                isScanning ? (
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
              {isScanning
                ? t('passkey.authenticating', 'Authenticating...')
                : t('passkey.sign_in_biometric', 'Sign In with Biometrics')}
            </Button>

            {/* Fallback Action — Full-width Tertiary Button with 44px Hit Target */}
            <Button
              fullWidth
              variant='text'
              onClick={() => navigate(AppPaths.auth.signin)}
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
              {t('passkey.use_password_instead', 'Use password instead')}
            </Button>
          </Stack>

          {/* Technical Protocol Footer replacing Consumer Trust Badge */}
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
