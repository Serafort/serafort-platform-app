import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { SANDBOX_NAMESPACE } from '../i18n/resources'

/** A command to run in a terminal, with a copy button. Always left-to-right, whatever the page direction. */
export function CopyBlock({ text, label }: { text: string; label: string }) {
  const { t } = useTranslation(SANDBOX_NAMESPACE)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the text is selectable in the block */
    }
  }

  return (
    <Box sx={{ position: 'relative' }}>
      <Box
        component='pre'
        dir='ltr'
        aria-label={label}
        sx={{
          m: 0,
          p: 1.5,
          pr: 9,
          borderRadius: 1,
          bgcolor: 'action.hover',
          fontFamily: 'monospace',
          fontSize: 12,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all',
          textAlign: 'left',
        }}
      >
        {text}
      </Box>
      <Button size='small' onClick={copy} sx={{ position: 'absolute', top: 4, insetInlineEnd: 4 }}>
        {copied ? t('terminal.copied') : t('terminal.copy')}
      </Button>
    </Box>
  )
}
