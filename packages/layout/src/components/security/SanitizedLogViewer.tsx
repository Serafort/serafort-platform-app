import React, { useMemo, useState } from 'react'
import { Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'

const ANSI_ESCAPE_RE = /\u001b\[[0-9;]*[A-Za-z]/g
const BEARER_RE = /\b(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi
const JWT_RE = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g
const AGENT_TOKEN_RE = /\bsft_agt_(?:ro|gated)_[A-Za-z0-9._-]+/g
const SECRET_KV_RE =
  /("(?:password|secret|token|authorization|client_secret|api_?key|access_?token|refresh_?token)"\s*:\s*")[^"]*(")/gi
const SECRET_PLAIN_RE =
  /\b(password|secret|token|authorization|client_secret|api_?key|access_?token|refresh_?token)=([^\s&;,]+)/gi

export function sanitizeLogText(raw: string): string {
  return String(raw)
    .replace(ANSI_ESCAPE_RE, '')
    .replace(BEARER_RE, '$1[REDACTED]')
    .replace(JWT_RE, '[REDACTED_JWT]')
    .replace(AGENT_TOKEN_RE, '[REDACTED_AGENT_TOKEN]')
    .replace(SECRET_KV_RE, '$1[REDACTED]$2')
    .replace(SECRET_PLAIN_RE, '$1=[REDACTED]')
}

export interface SanitizedLogViewerProps {
  lines: string[]
  title?: string
  maxHeight?: number | string
  placeholder?: string
}

/**
 * Monospace structured log/audit viewer with CWE-532 secret redaction, search filtering, and copy.
 */
export const SanitizedLogViewer: React.FC<SanitizedLogViewerProps> = ({
  lines,
  title = 'Audit Log',
  maxHeight = 320,
  placeholder = 'Filter logs...',
}) => {
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState(false)

  const sanitizedLines = useMemo(() => lines.map((line) => sanitizeLogText(line)), [lines])

  const filteredLines = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sanitizedLines
    return sanitizedLines.filter((line) => line.toLowerCase().includes(q))
  }, [sanitizedLines, query])

  const handleCopy = async () => {
    const text = filteredLines.join('\n')
    try {
      await navigator.clipboard?.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Paper variant='outlined' sx={{ p: 1.5 }}>
      <Stack spacing={1}>
        <Stack direction='row' spacing={1} alignItems='center' justifyContent='space-between'>
          <Typography variant='subtitle2'>{title}</Typography>
          <Stack direction='row' spacing={1} alignItems='center'>
            <TextField
              size='small'
              placeholder={placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              inputProps={{ 'aria-label': placeholder }}
            />
            <Button
              size='small'
              variant='outlined'
              startIcon={<ContentCopyIcon fontSize='small' />}
              onClick={handleCopy}
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </Stack>
        </Stack>
        <Box
          component='pre'
          role='log'
          aria-label={title}
          sx={{
            m: 0,
            p: 1.25,
            maxHeight,
            overflow: 'auto',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '0.75rem',
            lineHeight: 1.5,
            bgcolor: 'action.hover',
            borderRadius: 1,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {filteredLines.length > 0 ? filteredLines.join('\n') : 'No matching log entries.'}
        </Box>
      </Stack>
    </Paper>
  )
}

export default SanitizedLogViewer
