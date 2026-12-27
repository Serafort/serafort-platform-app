import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { SANDBOX_NAMESPACE } from '../i18n/resources'
import { CLI_INIT_COMMAND, buildClaudeMcpAddCommand, looksLikeDidKey } from '../mcp/cli'
import { sandboxService } from '../services/sandbox.service'
import { useSandboxStore } from '../store/sandboxStore'
import { apiBaseUrl } from './apiBaseUrl'
import { CopyBlock } from './CopyBlock'

/**
 * The "from your terminal" path. The visitor makes an agent key on their own machine (`init`), pastes the
 * public `did:key` here, and gets a token bound to it. The page never sees the private key, so the page's
 * own browser agent and this one are separate identities.
 */
export function SandboxTerminalPanel() {
  const { t } = useTranslation(SANDBOX_NAMESPACE)
  const canSignInBrowser = useSandboxStore((s) => s.canSignInBrowser)
  const [did, setDid] = useState('')
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [command, setCommand] = useState<string | null>(null)

  const valid = looksLikeDidKey(did)

  const issue = async () => {
    setBusy(true)
    setFailed(false)
    try {
      const grant = await sandboxService.renewAgent(did.trim())
      setCommand(buildClaudeMcpAddCommand({ baseUrl: apiBaseUrl(), token: grant.token }))
    } catch {
      setCommand(null)
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant='body2'>{t('terminal.intro')}</Typography>
      {canSignInBrowser === false ? <Alert severity='info'>{t('terminal.unsupported')}</Alert> : null}

      <Typography variant='subtitle2'>{t('terminal.stepInit')}</Typography>
      <CopyBlock text={CLI_INIT_COMMAND} label={t('terminal.stepInit')} />

      <Typography variant='subtitle2'>{t('terminal.stepDid')}</Typography>
      <TextField
        size='small'
        value={did}
        onChange={(event) => {
          setDid(event.target.value)
          setCommand(null)
        }}
        onBlur={() => setTouched(true)}
        placeholder={t('terminal.didPlaceholder')}
        error={touched && did.length > 0 && !valid}
        helperText={touched && did.length > 0 && !valid ? t('terminal.didInvalid') : undefined}
        slotProps={{ htmlInput: { dir: 'ltr', spellCheck: false, 'aria-label': t('terminal.stepDid') } }}
      />
      <Button variant='contained' size='small' disabled={!valid || busy} onClick={issue}>
        {busy ? t('terminal.generating') : t('terminal.generate')}
      </Button>
      {failed ? <Alert severity='error'>{t('terminal.renewFailed')}</Alert> : null}

      {command ? (
        <>
          <Typography variant='subtitle2'>{t('terminal.stepAdd')}</Typography>
          <CopyBlock text={command} label={t('terminal.stepAdd')} />
          <Typography variant='caption' color='text.secondary'>
            {t('terminal.tokenNote')}
          </Typography>
        </>
      ) : null}
    </Stack>
  )
}
