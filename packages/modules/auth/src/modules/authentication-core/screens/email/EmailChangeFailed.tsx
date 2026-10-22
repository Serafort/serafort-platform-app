import { useNavigate } from 'react-router-dom'
import { Button, Typography, Link as MuiLink } from '@mui/material'
import TimerOffOutlined from '@mui/icons-material/TimerOffOutlined'
import ArrowForward from '@mui/icons-material/ArrowForward'
import { useTranslation } from 'react-i18next'
import { Path } from '@auth/routes/path'
import { AuthOutcomeScreen, AuthBackLink } from '../../components/shared/auth'
import { AppPaths } from '@serafort/shared-types'

export default function EmailChangeFailed() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()

  return (
    <AuthOutcomeScreen
      tone='error'
      icon={<TimerOffOutlined sx={{ fontSize: 36 }} />}
      title={t('email.expiredHeading', 'Link Expired')}
      description={t(
        'email.expiredDescription',
        'The email change verification link has expired or is invalid. For your security, these links are only active for a short period.',
      )}
      actions={
        <>
          <Button
            variant='contained'
            size='large'
            fullWidth
            onClick={() => navigate(Path.account.initiateEmailChange)}
            endIcon={<ArrowForward />}
            sx={{
              minHeight: 48,
              borderRadius: 'var(--sf-radius-lg, 12px)',
              fontWeight: 700,
              fontSize: '1rem',
              textTransform: 'none',
            }}
          >
            {t('email.requestNewLink', 'Request New Link')}
          </Button>

          <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', mt: 1.5 }}>
            {t('common.needHelp', 'Need help?')}{' '}
            <MuiLink
              component='button'
              type='button'
              onClick={() => navigate(AppPaths.landing.contact)}
              sx={{
                fontWeight: 600,
                color: 'primary.main',
                textDecoration: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              {t('common.contactSupport', 'Contact support')}
            </MuiLink>
          </Typography>

          <AuthBackLink
            label={t('common.returnToSignIn', 'Return to Sign In')}
            onClick={() => navigate(Path.auth.signin)}
          />
        </>
      }
    />
  )
}
