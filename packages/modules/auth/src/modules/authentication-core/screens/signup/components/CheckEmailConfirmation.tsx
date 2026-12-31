import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Box,
  Button,
  Alert,
  Stack,
  CircularProgress,
  Link as MuiLink,
} from '@mui/material'
import Mail from '@mui/icons-material/Mail'
import Refresh from '@mui/icons-material/Refresh'
import ArrowForward from '@mui/icons-material/ArrowForward'
import { useTranslation } from 'react-i18next'
import { Path } from '../../../../../routes/path'
import { useForgotPassword, useResendVerification } from '../../../hooks/useAuthQuery'
import {
  AuthPageLayout,
  AuthCard,
  AuthCardHeader,
  AuthBackLink,
  AuthActionButton,
} from '../../../components/shared/auth'

interface EmailProviderInfo {
  name: string
  url: string
  label: string
}

function getEmailProvider(email: string, t: any): EmailProviderInfo {
  const domain = email.split('@')[1]?.toLowerCase().trim() || ''
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return {
      name: 'Gmail',
      url: 'https://mail.google.com',
      label: t('email.openGmail', 'Open Gmail'),
    }
  }
  if (['outlook.com', 'hotmail.com', 'live.com', 'msn.com'].includes(domain) || domain.includes('microsoft')) {
    return {
      name: 'Outlook',
      url: 'https://outlook.office.com',
      label: t('email.openOutlook', 'Open Outlook'),
    }
  }
  if (domain === 'yahoo.com' || domain.endsWith('.yahoo.com')) {
    return {
      name: 'Yahoo Mail',
      url: 'https://mail.yahoo.com',
      label: t('email.openYahoo', 'Open Yahoo Mail'),
    }
  }
  return {
    name: 'Email Inbox',
    url: 'mailto:',
    label: t('email.openInbox', 'Open Email Inbox'),
  }
}

export default function CheckEmailConfirmation() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') || ''
  const isRecovery = searchParams.get('type') === 'recovery'

  const [resendSuccess, setResendSuccess] = useState(false)
  const [resendError, setResendError] = useState<string | null>(null)

  const provider = useMemo(() => getEmailProvider(email, t), [email, t])

  const resendMutation = useResendVerification({
    onSuccess: () => setResendSuccess(true),
    onError: (error: any) => {
      setResendError(
        error.response?.data?.message ||
          t('email.resendError', 'Failed to resend email. Please try again.'),
      )
    },
  })

  const recoveryResendMutation = useForgotPassword({
    onSuccess: () => setResendSuccess(true),
    onError: (error: any) => {
      setResendError(
        error.response?.data?.message ||
          t('email.resendError', 'Failed to resend email. Please try again.'),
      )
    },
  })

  const isResending = isRecovery ? recoveryResendMutation.isPending : resendMutation.isPending

  const handleResendEmail = useCallback(() => {
    setResendError(null)
    if (!email) {
      setResendError(t('email.resendError', 'Failed to resend email. Please try again.'))
      return
    }
    if (isRecovery) {
      recoveryResendMutation.mutate({ data: { email } })
    } else {
      resendMutation.mutate({ email })
    }
  }, [email, isRecovery, recoveryResendMutation, resendMutation, t])

  const handleOpenProvider = useCallback(() => {
    if (provider.url.startsWith('mailto:')) {
      window.location.href = provider.url
    } else {
      window.open(provider.url, '_blank', 'noopener,noreferrer')
    }
  }, [provider.url])

  return (
    <AuthPageLayout maxWidth={480}>
      <AuthCard padding='comfortable'>
        <AuthCardHeader
          icon={<Mail sx={{ fontSize: 32 }} />}
          title={
            isRecovery
              ? t('email.checkRecoveryHeading', 'Check your email')
              : t('email.checkHeading', 'Check your email')
          }
          subtitle={
            <>
              {isRecovery
                ? t('email.checkRecoveryDescription', "We've sent a password reset link to")
                : t('email.checkDescription', "We've sent a verification link to")}{' '}
              {email ? (
                <Box
                  component='span'
                  sx={{ fontWeight: 700, color: 'text.primary', overflowWrap: 'anywhere' }}
                >
                  {email}
                </Box>
              ) : (
                <Box component='span' sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {t('email.yourEmail', 'your email address')}
                </Box>
              )}
              .{' '}
              {isRecovery
                ? t(
                    'email.clickResetLink',
                    'Please click the link to reset your password.',
                  )
                : t('email.clickLink', 'Please click the link to verify your account.')}
            </>
          }
        >
          {email && (
            <Box sx={{ mt: 1 }}>
              <MuiLink
                component='button'
                type='button'
                variant='caption'
                onClick={() => navigate(isRecovery ? Path.auth.forgotPassword : Path.auth.signup)}
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  textDecoration: 'none',
                  cursor: 'pointer',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                {t('email.wrongEmail', 'Wrong email? Change it')}
              </MuiLink>
            </Box>
          )}
        </AuthCardHeader>

        {resendSuccess && (
          <Alert
            severity='success'
            sx={{
              mb: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              textAlign: 'left',
              '& .MuiAlert-message': { fontWeight: 600 },
            }}
          >
            {isRecovery
              ? t('email.resendRecoverySuccess', 'Password reset email resent successfully!')
              : t('email.resendSuccess', 'Verification email resent successfully!')}
          </Alert>
        )}
        {resendError && (
          <Alert
            severity='error'
            sx={{
              mb: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              textAlign: 'left',
              '& .MuiAlert-message': { fontWeight: 600 },
            }}
          >
            {resendError}
          </Alert>
        )}

        <Stack spacing={2}>
          <AuthActionButton
            fullWidth
            onClick={handleOpenProvider}
            endIcon={<ArrowForward />}
            label={provider.label}
          />

          <Button
            variant='outlined'
            size='large'
            fullWidth
            disabled={isResending}
            onClick={handleResendEmail}
            startIcon={isResending ? <CircularProgress size={18} /> : <Refresh />}
            sx={{
              minHeight: 48,
              borderRadius: 'var(--sf-radius-lg, 12px)',
              fontWeight: 700,
              textTransform: 'none',
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'action.hover',
              },
            }}
          >
            {isResending
              ? t('email.resending', 'Resending...')
              : t('email.resendButton', 'Resend email')}
          </Button>
        </Stack>

        <Box sx={{ mt: 3 }}>
          <AuthBackLink
            label={t('common.returnToSignIn', 'Return to Sign In')}
            onClick={() => navigate(Path.auth.signin)}
          />
        </Box>
      </AuthCard>
    </AuthPageLayout>
  )
}
