import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useAppStore } from '@serafort/platform-store'
import { SANDBOX_NAMESPACE } from '../i18n/resources'
import { useSandboxStore } from '../store/sandboxStore'
import { formatRemaining } from '../time'
import { useRemainingMs } from './useRemainingMs'

export interface SandboxBannerProps {
  /** Where "Create a real account" goes. The button is left out when the deployment gives none. */
  signUpUrl?: string
}

/**
 * The countdown of the throwaway tenant, pinned to the top centre so it overlays no layout: it is a small
 * pill, not a bar that would have to push every layout's fixed navbar down.
 */
export function SandboxBanner({ signUpUrl }: SandboxBannerProps) {
  const { t } = useTranslation(SANDBOX_NAMESPACE)
  const tenant = useSandboxStore((s) => s.tenant)
  const remaining = useRemainingMs(tenant?.expiresAt)
  const [restarting, setRestarting] = useState(false)

  if (!tenant) return null
  const expired = remaining <= 0

  const startOver = async () => {
    setRestarting(true)
    try {
      // Sign out first so the launch card, not a stale session, is what the visitor lands on.
      await useAppStore.getState().signOut()
    } finally {
      useSandboxStore.getState().reset()
      setRestarting(false)
    }
  }

  return (
    <Paper
      elevation={6}
      role='status'
      sx={{
        position: 'fixed',
        top: 8,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: (theme) => theme.zIndex.snackbar,
        maxWidth: 'calc(100vw - 32px)',
        px: 1.5,
        py: 0.5,
        borderRadius: 999,
        border: 1,
        borderColor: expired ? 'error.main' : 'warning.main',
        bgcolor: 'background.paper',
      }}
    >
      <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' justifyContent='center'>
        <Chip size='small' color={expired ? 'error' : 'warning'} label={t('banner.label')} />
        <Typography
          variant='body2'
          component='span'
          sx={{ display: { xs: 'none', sm: 'inline' }, color: 'text.secondary' }}
        >
          {tenant.organizationName}
        </Typography>
        <Typography variant='body2' component='span' sx={{ fontVariantNumeric: 'tabular-nums' }}>
          <time dateTime={tenant.expiresAt} data-testid='sandbox-countdown'>
            {expired ? t('banner.expired') : t('banner.remaining', { time: formatRemaining(remaining) })}
          </time>
        </Typography>
        <Button size='small' onClick={startOver} disabled={restarting}>
          {t('banner.newSandbox')}
        </Button>
        {signUpUrl ? (
          <Button size='small' variant='contained' component='a' href={signUpUrl} rel='noopener'>
            {t('banner.signUp')}
          </Button>
        ) : null}
      </Stack>
    </Paper>
  )
}
