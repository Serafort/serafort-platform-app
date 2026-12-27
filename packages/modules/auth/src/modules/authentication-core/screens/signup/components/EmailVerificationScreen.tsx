import { useCallback, useEffect, useState, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Box,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Stack,
} from '@mui/material'
import ErrorOutline from '@mui/icons-material/ErrorOutline'
import History from '@mui/icons-material/History'
import { useTranslation } from 'react-i18next'
import { FetchResponse } from '@serafort/platform-core'
import type { EmailVerificationResult } from '../../../types/api.types'
import authService from '../../../services/auth.service'
import { Path } from '../../../../../routes/path'
import {
  AuthPageLayout,
  AuthCard,
  AuthCardHeader,
  AuthBackLink,
  AuthActionButton,
  AuthResendButton,
} from '../../../components/shared/auth'

import { useOneTimeLinkParams } from '../../../hooks/useOneTimeLinkParams'
import { useResendCooldown } from '../../../hooks/useResendCooldown'
import RegistrationSuccess from './RegistrationSuccess'
import { AppPaths } from '@serafort/shared-types'

/**
 * Machine code the verify endpoints answer (legacy 403 / v1 400) for a genuine link that was mailed
 * before `purpose` was bound into the token. Every other failure keeps the uniform refusal.
 */
const OUTDATED_LINK_CODE = 'VERIFICATION_LINK_OUTDATED'
const RESEND_COOLDOWN_SECONDS = 60

export default function EmailVerificationScreen() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const params = useParams<{ email?: string }>()
  // The link's query string (token, signature) is captured once and removed
  // from the address bar; everything below reads the captured copy.
  const { params: searchParams, search: linkSearch } = useOneTimeLinkParams()

  const targetEmail = useMemo(() => {
    const raw = params.email || searchParams.get('email') || ''
    if (!raw) return ''
    try {
      return decodeURIComponent(raw).trim().toLowerCase()
    } catch {
      return raw.trim().toLowerCase()
    }
  }, [params.email, searchParams])

  // Current links are token-only: `/auth/verify-email?token=...`. The opaque
  // token alone identifies the account, so no address is in the URL. A link
  // mailed before that change carries `signature` (and the address in the
  // path and signed query) instead.
  const signature = useMemo(() => searchParams.get('signature') || '', [searchParams])
  const token = useMemo(() => searchParams.get('token') || '', [searchParams])
  const isTokenLink = Boolean(token) && !signature

  const [verifying, setVerifying] = useState(true)
  const [success, setSuccess] = useState<boolean | null>(null)
  const [verifiedUserName, setVerifiedUserName] = useState<string>('')
  const [alreadyVerified, setAlreadyVerified] = useState<boolean>(false)
  const [errorMsg, setErrorMsg] = useState('')
  // The link is a real one that predates a token-format change: it can never verify, so the only
  // useful next step is a fresh link.
  const [outdated, setOutdated] = useState(false)
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)
  const [resendFailed, setResendFailed] = useState(false)
  const { secondsRemaining, isCoolingDown, start: startCooldown } = useResendCooldown(
    RESEND_COOLDOWN_SECONDS,
  )

  // Resend WITHOUT the address. The screen never knows it (the link carries none, by design): the
  // outdated token, which only lives in this component's memory, goes in the POST body and the server
  // resolves the account from it and answers the same generic success whatever the account's state.
  // Nothing about the address is typed, put in a URL, a storage key or a log (Zero-PII rule).
  const handleResend = useCallback(async () => {
    if (!token || resending || isCoolingDown) return
    setResending(true)
    setResendFailed(false)
    setResent(false)
    try {
      await authService.resendVerificationByToken(token)
      setResent(true)
      startCooldown()
    } catch {
      setResendFailed(true)
    } finally {
      setResending(false)
    }
  }, [token, resending, isCoolingDown, startCooldown])

  useEffect(() => {
    let isMounted = true

    async function executeEmailVerification() {
      if (!isTokenLink && (!targetEmail || !signature)) {
        if (isMounted) {
          setVerifying(false)
          setSuccess(false)
          setErrorMsg(t('email.missingParams', 'Invalid verification link.'))
        }
        return
      }

      try {
        if (isMounted) setVerifying(true)
        // Token-only link: post the opaque token in the body. Deprecated
        // signed link: forward its query string exactly as it arrived. The
        // backend signature covers it verbatim, so re-serialising it here — via
        // searchParams.toString(), say — could reorder or re-encode a
        // parameter and read as a tampered link.
        const res = isTokenLink
          ? await authService.verifyEmailToken(token)
          : await authService.verifyEmail(linkSearch)

        if (!isMounted) return
        setVerifying(false)

        if (res.status === 200 || res.status === 204) {
          setSuccess(true)
          const data = (res as FetchResponse<EmailVerificationResult>).data
          setVerifiedUserName(data?.user?.name || data?.name || '')
          setAlreadyVerified(data?.alreadyVerified || false)
        } else {
          setSuccess(false)
          setErrorMsg(
            t('email.failedGeneric', 'Email verification failed. The link may have expired.'),
          )
        }
      } catch (err: any) {
        if (!isMounted) return
        setVerifying(false)
        setSuccess(false)
        if (isTokenLink && err?.response?.data?.code === OUTDATED_LINK_CODE) {
          setOutdated(true)
          return
        }
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.detail ||
          err?.message ||
          t('email.failedGeneric', 'Email verification failed. The link may have expired.')
        setErrorMsg(message)
      }
    }

    executeEmailVerification()

    return () => {
      isMounted = false
    }
  }, [isTokenLink, token, targetEmail, signature, linkSearch, t, navigate])

  if (verifying) {
    return (
      <AuthPageLayout maxWidth={480} backdrop='subtle'>
        <AuthCard padding='comfortable'>
          <Box
            role='status'
            aria-live='polite'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              py: 6,
              gap: 2,
            }}
          >
            <CircularProgress size={48} thickness={4} />
            <Typography variant='h6' sx={{ fontWeight: 700, color: 'text.secondary' }}>
              {t('email.verifyingTitle', 'Verifying your email...')}
            </Typography>
          </Box>
        </AuthCard>
      </AuthPageLayout>
    )
  }

  if (success) {
    return (
      <AuthPageLayout maxWidth={480}>
        <Box sx={{ width: '100%' }}>
          <RegistrationSuccess embedded userName={verifiedUserName} redirectPath={AppPaths.dashboard.dashboard} />
        </Box>
      </AuthPageLayout>
    )
  }

  if (outdated) {
    return (
      <AuthPageLayout maxWidth={480} backdrop='subtle'>
        <AuthCard padding='comfortable'>
          <AuthCardHeader
            icon={<History sx={{ fontSize: 32 }} />}
            tone='warning'
            toneTitle
            title={t('email.outdatedHeading', 'This link is outdated')}
            subtitle={t(
              'email.outdatedDescription',
              'This verification link was sent before a security update and can no longer be used. We can send you a fresh one right away.',
            )}
          />

          {resent && (
            <Alert
              severity='success'
              role='status'
              sx={{
                mb: 3,
                borderRadius: 'var(--sf-radius-md, 8px)',
                textAlign: 'left',
                '& .MuiAlert-message': { fontWeight: 600 },
              }}
            >
              {t('email.newLinkSent', 'A new verification link has been sent to your email.')}
            </Alert>
          )}
          {resendFailed && (
            <Alert
              severity='error'
              sx={{
                mb: 3,
                borderRadius: 'var(--sf-radius-md, 8px)',
                textAlign: 'left',
                '& .MuiAlert-message': { fontWeight: 600 },
              }}
            >
              {t('email.newLinkError', 'Failed to send new link. Please try again later.')}
            </Alert>
          )}

          <Stack spacing={2}>
            <AuthResendButton
              onResend={handleResend}
              isPending={resending}
              secondsRemaining={secondsRemaining}
              idleLabel={t('email.resendVerification', 'Resend verification email')}
              pendingLabel={t('email.sending', 'Sending...')}
              cooldownLabel={t('email.resendCooldown', {
                count: secondsRemaining,
                defaultValue: 'Resend in {{count}}s',
              })}
            />
            <AuthBackLink
              label={t('common.backToLogin', 'Back to log in')}
              onClick={() => navigate(Path.auth.signin)}
            />
          </Stack>
        </AuthCard>
      </AuthPageLayout>
    )
  }

  return (
    <AuthPageLayout maxWidth={480} backdrop='subtle'>
      <AuthCard padding='comfortable'>
        <AuthCardHeader
          icon={<ErrorOutline sx={{ fontSize: 32 }} />}
          tone='error'
          toneTitle
          title={t('email.failedHeading', 'Verification failed')}
          subtitle={
            errorMsg ||
            t(
              'email.failedDescription',
              "We couldn't verify your email. The link may be invalid or expired.",
            )
          }
        />

        {errorMsg && (
          <Alert
            severity='error'
            sx={{
              mb: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              textAlign: 'left',
              '& .MuiAlert-message': { fontWeight: 600 },
            }}
          >
            {errorMsg}
          </Alert>
        )}

        <Stack spacing={2}>
          <AuthActionButton
            fullWidth
            onClick={() => navigate(Path.auth.forgotPassword)}
            label={t('email.tryAgain', 'Request a new link')}
          />
          <AuthBackLink
            label={t('common.backToLogin', 'Back to log in')}
            onClick={() => navigate(Path.auth.signin)}
          />
        </Stack>
      </AuthCard>
    </AuthPageLayout>
  )
}
