import { useNavigate } from 'react-router-dom'
import { Button, Box, Typography, alpha, useTheme } from '@mui/material'
import LockOutlined from '@mui/icons-material/LockOutlined'
import Home from '@mui/icons-material/Home'
import { ForwardIcon as ArrowForward } from '../../components/common/DirectionalIcon'
import { useTranslation } from 'react-i18next'
import { AppPaths } from '@serafort/shared-types'
import { Path } from '../../../../routes/path'
import SystemErrorLayout from './components/SystemErrorLayout'

export default function Page401Unauthorized() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const theme = useTheme()

  return (
    <SystemErrorLayout
      icon={<LockOutlined sx={{ fontSize: 32 }} />}
      iconColor="#B45309"
      overline={`401 · ${t('system.error_401', 'UNAUTHORIZED')}`}
      overlineColor="#B45309"
      title={t('system.unauthorizedHeading', 'Access Denied')}
      description={t(
        'system.unauthorizedDescription',
        "You don't have permission to access this page. Please make sure you're signed in with the correct account.",
      )}
      actions={
        <>
          <Button
            variant='outlined'
            onClick={() => navigate(AppPaths.landing.home)}
            startIcon={<Home />}
            sx={{
              fontWeight: 600,
              textTransform: 'none',
              borderColor: '#CBD5E1',
              color: '#0F172A',
              '&:hover': {
                borderColor: '#0F172A',
                bgcolor: alpha(theme.palette.action.hover, 0.5),
              },
            }}
          >
            {t('system.backHome', 'Return to Home')}
          </Button>
          <Button
            variant='contained'
            onClick={() => navigate(Path.auth.signin)}
            endIcon={<ArrowForward />}
            sx={{
              fontWeight: 700,
              textTransform: 'none',
              bgcolor: '#0284C7',
              color: '#FFFFFF',
              boxShadow: 'none',
              '&:hover': {
                bgcolor: '#0369A1',
                boxShadow: 1,
              },
            }}
          >
            {t('common.signinButton', 'Sign In')}
          </Button>
        </>
      }
      footer={
        <Typography
          variant='caption'
          sx={{ display: 'block', color: '#94A3B8', fontWeight: 500, fontFamily: 'monospace' }}
        >
          {t('system.incidentId', 'Trace ID')}: UNAUTH-{new Date().getFullYear()}-REF-4829
        </Typography>
      }
    />
  )
}
