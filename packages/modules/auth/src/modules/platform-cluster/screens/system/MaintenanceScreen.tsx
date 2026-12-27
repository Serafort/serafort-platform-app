import { useEffect } from 'react'
import { Box, Typography, Paper, Button, alpha, useTheme } from '@mui/material'
import Engineering from '@mui/icons-material/Engineering'
import Info from '@mui/icons-material/Info'
import Refresh from '@mui/icons-material/Refresh'
import OpenInNew from '@mui/icons-material/OpenInNew'
import { useTranslation } from 'react-i18next'
import SystemErrorLayout from './components/SystemErrorLayout'

const STATUS_PAGE_URL = import.meta.env.VITE_STATUS_PAGE_URL || 'https://status.serafort.com'

export default function MaintenanceScreen() {
  const { t } = useTranslation('auth')
  const theme = useTheme()

  useEffect(() => {
    const timer = setInterval(() => {
      fetch('/health')
        .then((res) => {
          if (res.ok) {
            window.location.href = '/'
          }
        })
        .catch(() => {})
    }, 30000)

    return () => clearInterval(timer)
  }, [])

  const handleCheckConnection = async () => {
    try {
      const res = await fetch('/health')
      if (res.ok) {
        window.location.href = '/'
      }
    } catch {
      // still offline
    }
  }

  return (
    <SystemErrorLayout
      icon={<Engineering sx={{ fontSize: 32 }} />}
      iconColor="#0369A1"
      overline={`503 · ${t('system.error_503', 'SERVICE UNAVAILABLE')}`}
      overlineColor="#0369A1"
      title={t('system.maintenanceHeading', 'Scheduled Maintenance')}
      description={t(
        'system.maintenanceDescription',
        "We're performing a planned update to improve our services. We'll be back online shortly.",
      )}
      dynamicStatus={
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: '8px',
            bgcolor: '#F0F9FF',
            border: '1px solid',
            borderColor: '#BAE6FD',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 2,
            textAlign: 'left',
          }}
        >
          <Info sx={{ color: '#0369A1', flexShrink: 0, mt: 0.5 }} />
          <Box>
            <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 0.5, color: '#0369A1' }}>
              {t('system.maintenanceExpectedTitle', 'Expected downtime')}
            </Typography>
            <Typography variant='body2' sx={{ color: '#0369A1', opacity: 0.8 }}>
              {t(
                'system.maintenanceExpectedDesc',
                'The maintenance is scheduled to conclude in approximately 45 minutes. Thank you for your patience.',
              )}
            </Typography>
          </Box>
        </Paper>
      }
      actions={
        <>
          {STATUS_PAGE_URL && (
            <Button
              variant='outlined'
              onClick={() => window.open(STATUS_PAGE_URL, '_blank')}
              endIcon={<OpenInNew sx={{ fontSize: '18px !important' }} />}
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
              {t('system.checkStatus', 'Status Page')}
            </Button>
          )}
          <Button
            variant='contained'
            onClick={handleCheckConnection}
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
            {t('system.checkConnection', 'Check Connection')}
          </Button>
        </>
      }
    />
  )
}
