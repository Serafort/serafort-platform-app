import { useState, useEffect } from 'react'
import { Typography, LinearProgress, Button, Box, alpha, useTheme, Link } from '@mui/material'
import Speed from '@mui/icons-material/Speed'
import Refresh from '@mui/icons-material/Refresh'
import Home from '@mui/icons-material/Home'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AppPaths } from '@serafort/shared-types'
import SystemErrorLayout from './components/SystemErrorLayout'

export default function Page429TooManyRequests() {
  const { t } = useTranslation('auth')
  const theme = useTheme()
  const navigate = useNavigate()

  const [secondsRemaining, setSecondsRemaining] = useState(10)

  useEffect(() => {
    if (secondsRemaining <= 0) {
      window.location.reload()
      return
    }

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [secondsRemaining])

  const progressPercent = Math.max(0, Math.min(100, ((10 - secondsRemaining) / 10) * 100))

  return (
    <SystemErrorLayout
      icon={<Speed sx={{ fontSize: 32 }} />}
      iconColor="#C2410C"
      overline={`429 · ${t('system.error_429', 'TOO MANY REQUESTS')}`}
      overlineColor="#C2410C"
      title={t('system.rateLimitHeading', 'Please Slow Down')}
      description={t(
        'system.rateLimitDescription',
        "We've detected a high number of requests from your connection. Auto-retrying in a few moments.",
      )}
      dynamicStatus={
        <Box sx={{ width: '100%', mb: 2 }}>
          <Typography variant='caption' sx={{ fontWeight: 500, color: '#334155', mb: 1, display: 'block', textAlign: 'center' }}>
            {secondsRemaining > 0 ? `Retrying automatically in ${secondsRemaining}s...` : 'Retrying now...'}
          </Typography>
          <LinearProgress
            variant='determinate'
            value={progressPercent}
            sx={{
              height: 6,
              borderRadius: '3px',
              bgcolor: '#F1F5F9',
              '& .MuiLinearProgress-bar': {
                borderRadius: '3px',
                bgcolor: '#EA580C',
              },
            }}
          />
        </Box>
      }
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
            onClick={() => window.location.reload()}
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
            {t('system.retryNow', 'Try Again Now')}
          </Button>
        </>
      }
      footer={
        <Typography variant='caption' sx={{ display: 'block', color: '#64748B', fontWeight: 500 }}>
          Experiencing persistent limits?{' '}
          <Link
            component="button"
            variant="caption"
            onClick={() => navigate(AppPaths.landing.contact)}
            sx={{ color: '#0284C7', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
          >
            Contact support.
          </Link>
        </Typography>
      }
    />
  )
}
