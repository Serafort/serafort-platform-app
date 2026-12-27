import { Box, Typography, Grid, Link, Avatar, alpha, useTheme } from '@mui/material'
import { useTranslation } from 'react-i18next'
import WarningAmber from '@mui/icons-material/WarningAmber'
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline'
import { AuthPageLayout } from '@idaas/authentication-core/components/shared/auth'

const browsers = [
  { name: 'Google Chrome', url: 'https://www.google.com/chrome/' },
  { name: 'Mozilla Firefox', url: 'https://www.mozilla.org/firefox/' },
  { name: 'Microsoft Edge', url: 'https://www.microsoft.com/edge' },
  { name: 'Apple Safari', url: 'https://www.apple.com/safari/' },
]

const BrowserNotSupported = () => {
  const { t } = useTranslation('auth')
  const theme = useTheme()

  return (
    <AuthPageLayout maxWidth={560}>
      <Box sx={{ width: '100%', textAlign: 'center' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Avatar
            variant='rounded'
            sx={{
              width: 64,
              height: 64,
              bgcolor: alpha(theme.palette.warning.main, 0.1),
              color: 'warning.main',
              borderRadius: 'var(--sf-radius-lg, 16px)',
              border: '1px solid',
              borderColor: alpha(theme.palette.warning.main, 0.2),
            }}
          >
            <WarningAmber sx={{ fontSize: 32 }} />
          </Avatar>
        </Box>

        <Typography variant='h4' sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.025em' }}>
          {t('browser.notSupportedTitle', 'Update Required')}
        </Typography>
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{ fontWeight: 500, mb: 4, maxWidth: 480, mx: 'auto', lineHeight: 1.6 }}
        >
          {t(
            'browser.notSupportedDesc',
            'Your current browser version is not supported. For optimal security and performance, please use a modern browser.',
          )}
        </Typography>

        <Grid container spacing={2} justifyContent='center' sx={{ mb: 4 }}>
          {browsers.map((browser) => (
            <Grid key={browser.name} size={{ xs: 6, sm: 3 }}>
              <Link
                href={browser.url}
                target='_blank'
                rel='noopener noreferrer'
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 88,
                  p: 2,
                  borderRadius: 'var(--sf-radius-md, 8px)',
                  bgcolor: alpha(theme.palette.action.hover, 0.5),
                  border: '1px solid',
                  borderColor: 'divider',
                  textDecoration: 'none',
                  color: 'text.primary',
                  transition: 'all 0.2s',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.action.selected, 0.8),
                    borderColor: 'primary.main',
                  },
                }}
              >
                {browser.name === 'Google Chrome' && (
                  <svg width="32" height="32" viewBox="0 0 24 24" style={{ marginBottom: 8 }}>
                    <path fill="#4285F4" d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" opacity="0.3"/>
                    <path fill="#4285F4" d="M12 16.5C14.4853 16.5 16.5 14.4853 16.5 12C16.5 9.51472 14.4853 7.5 12 7.5C9.51472 7.5 7.5 9.51472 7.5 12C7.5 14.4853 9.51472 16.5 12 16.5Z" />
                    <path fill="#34A853" d="M12 7.5L8.5 2C15.5 2 20.5 7.5 22 12L16.5 12C16.5 9 14.5 7.5 12 7.5Z"/>
                    <path fill="#EA4335" d="M12 16.5L16 22C10 24 3 20 2 12H7.5C7.5 15 9.5 16.5 12 16.5Z"/>
                    <path fill="#FBBC04" d="M7.5 12L2 9C2 4 8 2 8.5 2L12 7.5C9.5 7.5 7.5 9.5 7.5 12Z"/>
                  </svg>
                )}
                {browser.name === 'Mozilla Firefox' && (
                  <svg width="32" height="32" viewBox="0 0 24 24" style={{ marginBottom: 8 }}>
                    <path fill="#FF7139" d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" opacity="0.3"/>
                    <path fill="#FF7139" d="M22 12C22 17.5228 17.5228 22 12 22C7.30932 22 3.37254 18.7663 2.27402 14.0041C4.43657 14.8872 7.02611 15 9.5 14C8 12 6 10 3 9C4 5.5 7 3 11 2C10 4 11 7 14 7C14 7 16 3 19 4C18 7 15 9 17 12C19 15 22 12 22 12Z"/>
                  </svg>
                )}
                {browser.name === 'Microsoft Edge' && (
                  <svg width="32" height="32" viewBox="0 0 24 24" style={{ marginBottom: 8 }}>
                    <path fill="#0078D7" d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" opacity="0.3"/>
                    <path fill="#0078D7" d="M12 22C6.47715 22 2 17.5228 2 12C2 7.06943 5.5683 2.97341 10.287 2.15858C7.15174 4.88147 5 8 5 12C5 17 10 20 15 20C17 20 20 19 22 17C20.6722 20.0076 16.6434 22 12 22Z"/>
                    <path fill="#00BCF2" d="M21.8414 10.287C21.9442 10.8427 22 11.4146 22 12C22 16.4862 18.9103 20.2526 14.713 21.5796C17.8483 18.8567 20 15 20 11C20 6 15 3 10 3C8 3 5 4 3 6C4.32782 2.9924 8.35655 1 12 1C16.4862 1 20.2526 4.08967 21.8414 10.287Z"/>
                  </svg>
                )}
                {browser.name === 'Apple Safari' && (
                  <svg width="32" height="32" viewBox="0 0 24 24" style={{ marginBottom: 8 }}>
                    <path fill="#1E88E5" d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/>
                    <path fill="#FFFFFF" d="M14.5 14.5L16 8L9.5 9.5L8 16L14.5 14.5Z" />
                    <circle cx="12" cy="12" r="1.5" fill="#EF5350"/>
                  </svg>
                )}
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                  {browser.name}
                </Typography>
              </Link>
            </Grid>
          ))}
        </Grid>

        <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 500 }}>
          {t(
            'browser.securityNotice',
            'Security is our priority. Older browsers may lack critical protection.',
          )}
        </Typography>
      </Box>
    </AuthPageLayout>
  )
}

export default BrowserNotSupported
