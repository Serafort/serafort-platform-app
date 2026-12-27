import { useState, useCallback, useEffect, useRef } from 'react'
import { errorMessage, serverMessage } from '../../utils/errors'
import type { FetchResponse } from '@serafort/platform-core'
import type { MfaLoginCompletionResponse } from '../../services/mfa.service'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Box,
  Button,
  Typography,
  Alert,
  TextField,
  Avatar,
  CircularProgress,
  alpha,
  useTheme,
  Stack,
  Collapse,
  Card,
  Chip,
  Link as MuiLink,
} from '@mui/material'
import Shield from '@mui/icons-material/Shield'
import Timer from '@mui/icons-material/Timer'
import VpnKey from '@mui/icons-material/VpnKey'
import PhoneAndroid from '@mui/icons-material/PhoneAndroid'
import Sms from '@mui/icons-material/Sms'
import Fingerprint from '@mui/icons-material/Fingerprint'
import ArrowForward from '@mui/icons-material/ArrowForward'
import { useTranslation } from 'react-i18next'
import {
  AuthPageLayout,
  AuthCard,
  AuthCardHeader,
  AuthInputLabel,
  AuthCodeInput,
  AuthTextField,
} from '../../../authentication-core/components/shared/auth'
import { useAppStore } from '@serafort/platform-store'
import { secureTokenManager } from '@serafort/platform-core'
import { mfaService } from '../../services/mfa.service'
import { usePasskey } from '../../hooks'
import Path from '../path'
import { AppPaths } from '@serafort/shared-types'

/** Router state handed over by whichever login step redirected to this screen. */
interface MfaVerificationRouteState {
  mfaToken?: string
  mfa_token?: string
  userId?: string | number
  user_id?: string | number
  email?: string
  redirectUrl?: string
}


type MfaVerificationMethod = 'totp' | 'sms' | 'passkey' | 'recovery'

export default function MFAVerificationScreen() {
  const { t } = useTranslation('auth')
  const theme = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const setUser = useAppStore((state) => state.setUser)

  const stateData: MfaVerificationRouteState = (location.state as MfaVerificationRouteState | null) ?? {}
  const mfaToken = stateData.mfaToken || stateData.mfa_token || ''
  const userId = stateData.userId || stateData.user_id || ''
  const email = stateData.email || ''

  const [activeMethod, setActiveMethod] = useState<MfaVerificationMethod>('totp')
  const [showAltMethods, setShowAltMethods] = useState(false)
  const [code, setCode] = useState('')
  const [smsCode, setSmsCode] = useState('')
  const [recoveryCode, setRecoveryCode] = useState('')
  const [timeLeft, setTimeLeft] = useState(600)
  const [smsCooldown, setSmsCooldown] = useState(0)
  const [smsSentMessage, setSmsSentMessage] = useState<string | null>(null)
  const [sendingSms, setSendingSms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const { loginWithPasskey, isLoading: isPasskeyLoading, error: passkeyError } = usePasskey()
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft((p) => (p > 0 ? p - 1 : 0)), 1000)
    return () => {
      clearInterval(timer)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (smsCooldown <= 0) return
    const cooldownTimer = setInterval(() => setSmsCooldown((p) => (p > 0 ? p - 1 : 0)), 1000)
    return () => clearInterval(cooldownTimer)
  }, [smsCooldown])

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

  const handleSendSms = async () => {
    try {
      setSendingSms(true)
      setError(null)
      // The backend has no route that sends a fresh SMS code from this screen (only `sms/verify-login`), so
      // a new code cannot be requested here.
      setError(
        t(
          'mfa.smsResendUnavailable',
          'A new SMS code cannot be requested here. Use your authenticator app or a recovery code.',
        ),
      )
    } catch (err: unknown) {
      setError(errorMessage(err) || 'Failed to send SMS code.')
    } finally {
      setSendingSms(false)
    }
  }

  const handlePasskeyAuth = async () => {
    try {
      setError(null)
      const response = await loginWithPasskey(email || undefined)
      if (response?.data?.user) {
        setUser(response.data.user)
      }
      if (response?.data?.token) {
        secureTokenManager.setTokens({
          accessToken: response.data.token,
          expiresAt: Date.now() + (response.data.expires_in || 3600) * 1000,
        })
      }
      setSuccessMsg(t('mfa.verificationSuccess', 'Verification successful! Logging you in...'))
      timeoutRef.current = setTimeout(() => {
        navigate(stateData.redirectUrl || AppPaths.dashboard.dashboard)
      }, 1000)
    } catch (err: unknown) {
      setError(passkeyError || errorMessage(err) || 'Passkey verification failed.')
    }
  }

  const handleSubmit = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      let response: FetchResponse<MfaLoginCompletionResponse>

      if (activeMethod === 'recovery') {
        if (!recoveryCode.trim()) return
        response = await mfaService.recoveryVerify({
          mfaToken: mfaToken || undefined,
          userId: userId || undefined,
          email: email || undefined,
          code: recoveryCode.trim(),
        })
      } else if (activeMethod === 'sms') {
        if (smsCode.length !== 6) return
        response = await mfaService.sms.verifyLogin({
          mfaToken: mfaToken || undefined,
          userId: userId || undefined,
          code: smsCode,
        })
      } else {
        if (code.length !== 6) return
        response = await mfaService.verifyLogin({
          mfaToken: mfaToken || undefined,
          userId: userId || undefined,
          code,
        })
      }

      if (response.data?.user) {
        setUser(response.data.user)
      }
      if (response.data?.token) {
        secureTokenManager.setTokens({
          accessToken: response.data.token,
          expiresAt: Date.now() + (response.data.expires_in || 3600) * 1000,
        })
      }

      setSuccessMsg(t('mfa.verificationSuccess', 'Verification successful! Logging you in...'))
      timeoutRef.current = setTimeout(() => {
        navigate(stateData.redirectUrl || AppPaths.dashboard.dashboard)
      }, 1000)
    } catch (err: unknown) {
      setError(
        serverMessage(err) ||
          t('mfa.verifyFailed', 'Verification failed. Please check your code and try again.'),
      )
    } finally {
      setLoading(false)
    }
  }, [
    activeMethod,
    code,
    smsCode,
    recoveryCode,
    mfaToken,
    userId,
    email,
    navigate,
    setUser,
    stateData.redirectUrl,
    t,
  ])

  const methodIcon =
    activeMethod === 'recovery' ? (
      <VpnKey sx={{ fontSize: 32 }} />
    ) : activeMethod === 'sms' ? (
      <Sms sx={{ fontSize: 32 }} />
    ) : activeMethod === 'passkey' ? (
      <Fingerprint sx={{ fontSize: 32 }} />
    ) : (
      <Shield sx={{ fontSize: 32 }} />
    )

  return (
    <AuthPageLayout maxWidth={520}>
      <AuthCard padding='standard'>
        <Box sx={{ textAlign: 'center' }}>
          <AuthCardHeader
            icon={methodIcon}
            iconSize={64}
            title={
              activeMethod === 'recovery'
                ? t('mfa.recoveryTitle', 'Enter Recovery Code')
                : activeMethod === 'sms'
                  ? t('mfa.smsHeading', 'SMS Verification')
                  : activeMethod === 'passkey'
                    ? t('mfa.passkeyHeading', 'Passkey Sign-In')
                    : t('mfa.verifyHeading', 'Two-Factor Authentication')
            }
            subtitle={
              activeMethod === 'recovery'
                ? t(
                    'mfa.recoveryDescription',
                    'Enter one of the single-use backup codes you saved when you set up two-factor authentication.',
                  )
                : activeMethod === 'sms'
                  ? t(
                      'mfa.smsDescription',
                      'Enter the 6-digit code sent to your mobile phone via SMS.',
                    )
                  : activeMethod === 'passkey'
                    ? t(
                        'mfa.passkeyDescription',
                        'Use the passkey stored on this device to finish signing in.',
                      )
                    : t(
                        'mfa.verifyDescription',
                        'Enter the 6-digit verification code from your authenticator app.',
                      )
            }
          />
        </Box>

        {error && (
          <Alert
            severity='error'
            role='alert'
            aria-live='polite'
            sx={{
              mb: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              '& .MuiAlert-message': { fontWeight: 600 },
            }}
          >
            {error}
          </Alert>
        )}
        {successMsg && (
          <Alert
            severity='success'
            role='status'
            aria-live='polite'
            sx={{
              mb: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              '& .MuiAlert-message': { fontWeight: 600 },
            }}
          >
            {successMsg}
          </Alert>
        )}
        {smsSentMessage && activeMethod === 'sms' && (
          <Alert
            severity='info'
            role='status'
            sx={{ mb: 3, borderRadius: 'var(--sf-radius-md, 8px)' }}
          >
            {smsSentMessage}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Chip
            icon={methodIcon}
            label={
              activeMethod === 'totp'
                ? t('mfa.tabTotp', 'Authenticator App')
                : activeMethod === 'passkey'
                  ? t('mfa.tabPasskey', 'Passkey & Biometrics')
                  : activeMethod === 'sms'
                    ? t('mfa.tabSms', 'SMS OTP')
                    : t('mfa.tabRecovery', 'Backup Recovery Code')
            }
            color='primary'
            variant='outlined'
            sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-md, 8px)', px: 1, height: 32 }}
          />
        </Box>

        <Stack spacing={3}>
          {activeMethod === 'recovery' && (
            <Box>
              <AuthInputLabel htmlFor='mfa-recovery-code'>
                {t('mfa.recoveryCodeLabel', 'Backup Recovery Code')}
              </AuthInputLabel>
              <AuthTextField
                id='mfa-recovery-code'
                placeholder='XXXX-XXXX-XX'
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                disabled={loading}
                autoComplete='one-time-code'
                slotProps={{
                  htmlInput: {
                    dir: 'ltr',
                    style: {
                      textAlign: 'center',
                      fontSize: '1.25rem',
                      fontFamily: 'monospace',
                      fontWeight: 700,
                    },
                  },
                }}
              />
            </Box>
          )}

          {activeMethod === 'totp' && (
            <Box>
              <Box sx={{ textAlign: 'center' }}>
                <AuthInputLabel>{t('mfa.enterCode', '6-Digit Verification Code')}</AuthInputLabel>
              </Box>
              <AuthCodeInput
                id='mfa-totp-code'
                value={code}
                onChange={setCode}
                onComplete={handleSubmit}
                length={6}
                groups={[3, 3]}
                separator=''
                mode='numeric'
                disabled={loading}
                error={Boolean(error)}
                autoFocus
                label={t('mfa.enterCode', '6-Digit Verification Code')}
                boxLabel={(position, total) =>
                  t('mfa.codeBoxLabel', {
                    position,
                    total,
                    defaultValue: 'Verification code digit {{position}} of {{total}}',
                  })
                }
              />
            </Box>
          )}

          {activeMethod === 'sms' && (
            <Box>
              <Stack
                direction='row'
                justifyContent='space-between'
                alignItems='center'
                sx={{ mb: 1 }}
              >
                <AuthInputLabel>{t('mfa.smsCodeLabel', '6-Digit SMS Code')}</AuthInputLabel>
                <Button
                  size='small'
                  variant='text'
                  disabled={sendingSms || smsCooldown > 0}
                  onClick={handleSendSms}
                  sx={{
                    minHeight: 44,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                  }}
                >
                  {smsCooldown > 0
                    ? t('mfa.resendIn', {
                        count: smsCooldown,
                        defaultValue: 'Resend in {{count}}s',
                      })
                    : sendingSms
                      ? t('mfa.sendingSms', 'Sending...')
                      : t('mfa.sendSms', 'Send Code via SMS')}
                </Button>
              </Stack>
              <AuthCodeInput
                id='mfa-sms-code'
                value={smsCode}
                onChange={setSmsCode}
                onComplete={handleSubmit}
                length={6}
                groups={[3, 3]}
                separator=''
                mode='numeric'
                disabled={loading}
                error={Boolean(error)}
                label={t('mfa.smsCodeLabel', '6-Digit SMS Code')}
                boxLabel={(position, total) =>
                  t('mfa.codeBoxLabel', {
                    position,
                    total,
                    defaultValue: 'Verification code digit {{position}} of {{total}}',
                  })
                }
              />
            </Box>
          )}

          {activeMethod === 'passkey' && (
            <Box sx={{ py: 1 }}>
              <Button
                fullWidth
                variant='contained'
                size='large'
                onClick={handlePasskeyAuth}
                disabled={isPasskeyLoading}
                startIcon={
                  isPasskeyLoading ? (
                    <CircularProgress size={20} color='inherit' />
                  ) : (
                    <Fingerprint />
                  )
                }
                sx={{
                  minHeight: 48,
                  borderRadius: 'var(--sf-radius-lg, 12px)',
                  fontWeight: 800,
                  fontSize: '1rem',
                  textTransform: 'none',
                  bgcolor: '#0284C7',
                  color: '#FFFFFF',
                  boxShadow: 'var(--sf-shadow-glow, none)',
                  '&:hover': { bgcolor: '#0369A1' },
                  '&.Mui-disabled': {
                    bgcolor: '#F1F5F9',
                    color: '#94A3B8',
                    border: '1px solid #E2E8F0',
                  },
                }}
              >
                {isPasskeyLoading
                  ? t('mfa.verifying', 'Checking Passkey...')
                  : t('mfa.usePasskeyBtn', 'Sign in with Passkey')}
              </Button>
            </Box>
          )}

          {activeMethod !== 'passkey' && (
            <Button
              fullWidth
              variant='contained'
              size='large'
              disabled={
                (activeMethod === 'recovery'
                  ? !recoveryCode.trim()
                  : activeMethod === 'sms'
                    ? smsCode.length !== 6
                    : code.length !== 6) || loading
              }
              onClick={handleSubmit}
              endIcon={loading ? <CircularProgress size={20} color='inherit' /> : <ArrowForward />}
              sx={{
                minHeight: 48,
                borderRadius: 'var(--sf-radius-lg, 12px)',
                fontWeight: 800,
                fontSize: '1rem',
                textTransform: 'none',
                bgcolor: '#0284C7',
                color: '#FFFFFF',
                boxShadow: 'var(--sf-shadow-glow, none)',
                '&:hover': { bgcolor: '#0369A1' },
                '&.Mui-disabled': {
                  bgcolor: '#F1F5F9',
                  color: '#94A3B8',
                  border: '1px solid #E2E8F0',
                },
              }}
            >
              {loading
                ? t('mfa.verifying', 'Verifying...')
                : t('mfa.verifyButton', 'Verify & Sign In')}
            </Button>
          )}

          <Box sx={{ textAlign: 'center', pt: 0.5 }}>
            <Button
              variant='text'
              onClick={() => setShowAltMethods((prev) => !prev)}
              sx={{
                fontWeight: 600,
                fontSize: '0.875rem',
                textTransform: 'none',
                color: 'primary.main',
                '&:hover': { textDecoration: 'underline', bgcolor: 'transparent' },
              }}
            >
              {showAltMethods
                ? t('mfa.hideAlternateMethods', 'Hide other verification methods')
                : t('mfa.tryAnotherMethod', 'Try another verification method')}
            </Button>
          </Box>

          <Collapse in={showAltMethods}>
            <Card
              variant='outlined'
              sx={{
                borderRadius: 'var(--sf-radius-md, 8px)',
                borderColor: 'divider',
                bgcolor: alpha(theme.palette.background.default, 0.5),
                p: 1,
              }}
            >
              <Stack spacing={0.5}>
                {[
                  {
                    id: 'totp' as const,
                    icon: <PhoneAndroid fontSize='small' />,
                    label: t('mfa.tabTotp', 'Authenticator App'),
                    desc: t('mfa.totpShortDesc', 'Enter a 6-digit code from your authenticator app'),
                  },
                  {
                    id: 'passkey' as const,
                    icon: <Fingerprint fontSize='small' />,
                    label: t('mfa.tabPasskey', 'Passkey & Biometrics'),
                    desc: t('mfa.passkeyShortDesc', 'Authenticate with Touch ID, Windows Hello, or security key'),
                  },
                  {
                    id: 'sms' as const,
                    icon: <Sms fontSize='small' />,
                    label: t('mfa.tabSms', 'SMS OTP'),
                    desc: t('mfa.smsShortDesc', 'Receive a text message code on your mobile phone'),
                  },
                  {
                    id: 'recovery' as const,
                    icon: <VpnKey fontSize='small' />,
                    label: t('mfa.tabRecovery', 'Backup Recovery Code'),
                    desc: t('mfa.recoveryShortDesc', 'Use a one-time emergency backup recovery code'),
                  },
                ]
                  .filter((m) => m.id !== activeMethod)
                  .map((m) => (
                    <Box
                      key={m.id}
                      onClick={() => {
                        setError(null)
                        setActiveMethod(m.id)
                        setShowAltMethods(false)
                      }}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        p: 1.25,
                        borderRadius: 'var(--sf-radius-sm, 6px)',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                        },
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 34,
                          height: 34,
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          color: 'primary.main',
                          borderRadius: 'var(--sf-radius-sm, 6px)',
                        }}
                      >
                        {m.icon}
                      </Avatar>
                      <Box sx={{ flex: 1, textAlign: 'start' }}>
                        <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.8125rem' }}>
                          {m.label}
                        </Typography>
                        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', fontSize: '0.6875rem' }}>
                          {m.desc}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
              </Stack>
            </Card>
          </Collapse>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <Timer sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant='caption' sx={{ fontWeight: 600, color: 'text.secondary' }}>
              {t('mfa.codeExpires', 'Challenge session expires in')}{' '}
              <Box component='span' sx={{ color: 'primary.main', fontWeight: 700, fontFamily: 'monospace' }}>
                {formatTime(timeLeft)}
              </Box>
            </Typography>
          </Box>
        </Stack>
      </AuthCard>
    </AuthPageLayout>
  )
}
