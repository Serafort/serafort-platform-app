import React, { useState, useEffect, useCallback } from 'react'
import { Box, Alert, Stack, Button, CircularProgress } from '@mui/material'
import { useTranslation } from 'react-i18next'
import Devices from '@mui/icons-material/Devices'
import ShieldOutlined from '@mui/icons-material/ShieldOutlined'
import { useNavigate } from 'react-router-dom'
import { useDeviceAuth } from '@idaas/authentication-core/hooks'
import { parseAuthRequestError } from '../../utils/authRequestError'
import {
  AuthPageLayout,
  AuthCard,
  AuthCardHeader,
  AuthCodeInput,
  AuthBackLink,
} from '../../components/shared/auth'
import { Path } from '../../../../routes/path'

/** RFC 8628 user codes are eight characters, conventionally shown as XXXX-XXXX. */
const CODE_LENGTH = 8
const CODE_GROUPS = [4, 4]

const DeviceCodeDisplay = () => {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const { mutate: verifyCode, isPending } = useDeviceAuth()

  const isComplete = code.length === CODE_LENGTH

  const submitCode = useCallback((value: string) => {
    setErrorMessage(null)

    verifyCode(value, {
      onSuccess: (response) => {
        if (response.data.success && response.data.redirectUrl) {
          window.location.href = response.data.redirectUrl
        } else {
          setErrorMessage(t('device.errorGeneric', 'Verification failed. Please check the code.'))
        }
      },
      onError: (err) => {
        setErrorMessage(
          parseAuthRequestError(err).errorCode === 'invalid_user_code'
            ? t('device.invalidCode', 'Invalid or expired code. Please try again.')
            : t('device.errorGeneric', 'Verification failed.'),
        )
      },
    })
  }, [t, verifyCode])

  // Automatic clipboard inspection: pasting or switching to tab with an 8-char code auto-fills and submits
  useEffect(() => {
    const handleWindowFocus = async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.readText && !code) {
          const text = await navigator.clipboard.readText()
          const sanitized = text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
          if (sanitized.length === CODE_LENGTH) {
            setCode(sanitized)
            submitCode(sanitized)
          }
        }
      } catch {
        // Clipboard read permission might not be granted; silent fallback
      }
    }
    window.addEventListener('focus', handleWindowFocus)
    return () => window.removeEventListener('focus', handleWindowFocus)
  }, [code, submitCode])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isComplete || isPending) return
    submitCode(code)
  }

  return (
    <AuthPageLayout maxWidth={480}>
      <AuthCard padding='standard'>
        <AuthCardHeader
          icon={<Devices sx={{ fontSize: 32 }} />}
          title={t('device.activateTitle', 'Activate Device')}
          subtitle={t(
            'device.enterCodeHelp',
            'Enter the code displayed on your other device to securely link it to your account.',
          )}
        />

        {errorMessage && (
          <Alert
            severity='error'
            role='alert'
            aria-live='polite'
            sx={{ mb: 3, borderRadius: 'var(--sf-radius-md, 8px)', '& .MuiAlert-message': { fontWeight: 600 } }}
          >
            {errorMessage}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={3}>
            <Box>
              <AuthCodeInput
                id='device-code'
                value={code}
                onChange={setCode}
                // Submitting as soon as the eighth character lands keeps the
                // flow inside the Doherty threshold: the user finishes typing
                // and the result is already on its way.
                onComplete={submitCode}
                length={CODE_LENGTH}
                groups={CODE_GROUPS}
                mode='alphanumeric'
                disabled={isPending}
                error={Boolean(errorMessage)}
                autoFocus
                label={t('device.codeLabel', 'Device Code')}
                boxLabel={(position, total) =>
                  t('device.codeBoxLabel', {
                    position,
                    total,
                    defaultValue: 'Device code character {{position}} of {{total}}',
                  })
                }
              />
            </Box>

            <Button
              type='submit'
              fullWidth
              variant='contained'
              size='large'
              disabled={isPending || !isComplete}
              endIcon={
                isPending ? <CircularProgress size={20} color='inherit' /> : undefined
              }
              sx={{
                minHeight: 48,
                borderRadius: 'var(--sf-radius-lg, 12px)',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                bgcolor: 'primary.main',
                color: '#FFFFFF',
                '&.Mui-disabled': {
                  bgcolor: 'action.disabledBackground',
                  color: 'text.disabled',
                  border: '1px solid',
                  borderColor: 'divider',
                },
              }}
            >
              {isPending ? t('common.verifying', 'Verifying...') : t('device.continue', 'Continue')}
            </Button>
          </Stack>
        </form>

        <Box sx={{ mt: 1 }}>
          <AuthBackLink label={t('common.returnToSignIn', 'Return to Sign In')} onClick={() => navigate(Path.auth.signin)} />
        </Box>

        {/* Integrated Card Security Note */}
        <Box
          sx={{
            mt: 3,
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            color: 'text.secondary',
            fontSize: '0.8125rem',
          }}
        >
          <ShieldOutlined sx={{ fontSize: 16, color: 'text.disabled', flexShrink: 0 }} />
          <span>{t('device.securityWarning', 'Never share your activation code with anyone.')}</span>
        </Box>
      </AuthCard>
    </AuthPageLayout>
  )
}

export default DeviceCodeDisplay
