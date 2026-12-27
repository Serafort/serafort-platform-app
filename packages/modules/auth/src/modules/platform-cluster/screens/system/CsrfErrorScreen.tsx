import { useNavigate } from 'react-router-dom'
import { Typography, Link as MuiLink, Button, alpha, useTheme } from '@mui/material'
import SecurityUpdateWarning from '@mui/icons-material/SecurityUpdateWarning'
import HelpOutline from '@mui/icons-material/HelpOutline'
import Refresh from '@mui/icons-material/Refresh'
import Home from '@mui/icons-material/Home'

import { useTranslation } from 'react-i18next'
import { apiClient } from '@serafort/platform-core'
import { ENDPOINTS } from '@serafort/platform-core'
import { AppPaths } from '@serafort/shared-types'
import SystemErrorLayout from './components/SystemErrorLayout'

export default function CsrfErrorScreen() {
  const { t } = useTranslation('auth')
  const theme = useTheme()
  const navigate = useNavigate()

  return (
    <SystemErrorLayout
      icon={<SecurityUpdateWarning sx={{ fontSize: 32 }} />}
      iconColor="#D97706"
      overline={`419 · ${t('system.error_419', 'SESSION EXPIRED')}`}
      overlineColor="#D97706"
      title={t('system.csrfErrorHeading', 'Security Session Mismatch')}
      description={t(
        'system.csrfErrorDescription',
        "We couldn't verify your request. This usually happens when multiple tabs are open or your session has timed out.",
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
            onClick={async () => {
              // The v1 API checks the request origin rather than a fetched CSRF token, so a retry is a plain reload.
              window.location.reload()
            }}
            startIcon={<Refresh />}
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
            {t('system.refreshButton', 'Refresh and Try Again')}
          </Button>
        </>
      }
      footer={
        <Typography variant='caption' sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, color: '#64748B', fontWeight: 500 }}>
          <HelpOutline sx={{ fontSize: 16 }} />
          {t('system.whyThisHappening', 'Why am I seeing this?')}{' '}
          <MuiLink
            href='#'
            sx={{
              color: '#0284C7',
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {t('common.learnMore', 'Learn more')}
          </MuiLink>
        </Typography>
      }
    />
  )
}
