import { Typography, Button, alpha, useTheme } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LockOutlined from '@mui/icons-material/LockOutlined'
import { useAuthStore } from '@serafort/platform-store'
import {
  BackIcon as ArrowBack,
  ForwardIcon as ArrowForward,
} from '../../components/common/DirectionalIcon'
import SystemErrorLayout from './components/SystemErrorLayout'

const Page403Forbidden = () => {
  const navigate = useNavigate()
  const { t } = useTranslation('auth')
  const theme = useTheme()
  const { user } = useAuthStore()
  const userEmail = user?.email ?? 'your account'

  return (
    <SystemErrorLayout
      icon={<LockOutlined sx={{ fontSize: 32 }} />}
      iconColor="#B91C1C"
      overline={`403 · ${t('errors.forbidden', 'FORBIDDEN')}`}
      overlineColor="#B91C1C"
      title={t('errors.forbiddenTitle', 'Access Forbidden')}
      description={
        <>
          {t(
            'errors.forbiddenDescContext',
            'Signed in as ',
          )}
          <strong>{userEmail}</strong>.
          <br />
          {t(
            'errors.forbiddenDescAction',
            "You need the 'admin.cluster' role to view this page. Please contact your administrator to request access.",
          )}
        </>
      }
      actions={
        <>
          <Button
            variant='outlined'
            onClick={() => navigate(-1)}
            startIcon={<ArrowBack />}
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
            {t('common.goBack', 'Go Back')}
          </Button>
          <Button
            variant='contained'
            onClick={() => {
              // Trigger inline access request modal in the future
              alert('Access request workflow initiated.')
            }}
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
            {t('auth.common.requestAccess', 'Request Access')}
          </Button>
        </>
      }
      footer={
        <Typography
          variant='caption'
          sx={{ display: 'block', color: '#94A3B8', fontWeight: 500, fontFamily: 'monospace' }}
        >
          {t('system.incidentId', 'Trace ID')}: FORBID-{new Date().getFullYear()}-REF-9921
        </Typography>
      }
    />
  )
}

export default Page403Forbidden
