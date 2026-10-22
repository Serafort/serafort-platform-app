import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import { SANDBOX_NAMESPACE } from '../i18n/resources'
import { useSandboxStore } from '../store/sandboxStore'

/**
 * The way in for an anonymous visitor. A button rather than a launch on page load: starting a sandbox
 * creates a tenant, and a crawler or a link preview must not be able to do that by fetching the page.
 */
export function SandboxLaunchCard() {
  const { t } = useTranslation(SANDBOX_NAMESPACE)
  const status = useSandboxStore((s) => s.status)
  const failure = useSandboxStore((s) => s.failure)
  const start = useSandboxStore((s) => s.start)
  const launching = status === 'launching'

  return (
    <Dialog open fullWidth maxWidth='xs' disableEscapeKeyDown aria-labelledby='sandbox-launch-title'>
      <DialogTitle id='sandbox-launch-title'>{t('launch.title')}</DialogTitle>
      <DialogContent>
        <Typography variant='body2' color='text.secondary'>
          {t('launch.body')}
        </Typography>
        {failure ? (
          <Alert severity='error' sx={{ mt: 2 }}>
            {t(`launch.${failure}`)}
          </Alert>
        ) : null}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          variant='contained'
          onClick={() => void start()}
          disabled={launching || failure === 'unavailable'}
          startIcon={launching ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          {launching ? t('launch.starting') : t('launch.start')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
