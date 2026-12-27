import React, { useState } from 'react'
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import FingerprintIcon from '@mui/icons-material/Fingerprint'
import SecurityIcon from '@mui/icons-material/Security'

export type StepUpMethod = 'passkey' | 'totp'

export interface StepUpAuthDialogProps {
  open: boolean
  title?: string
  reason?: string
  methods?: StepUpMethod[]
  isSubmitting?: boolean
  error?: string | null
  onVerify: (payload: { method: StepUpMethod; code?: string }) => void | Promise<void>
  onCancel: () => void
}

/**
 * Reusable IAM step-up authentication dialog supporting passkey and TOTP challenges.
 */
export const StepUpAuthDialog: React.FC<StepUpAuthDialogProps> = ({
  open,
  title = 'Additional verification required',
  reason = 'Confirm your identity before performing this sensitive action.',
  methods = ['passkey', 'totp'],
  isSubmitting = false,
  error = null,
  onVerify,
  onCancel,
}) => {
  const [method, setMethod] = useState<StepUpMethod>(methods[0] ?? 'passkey')
  const [code, setCode] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void onVerify(method === 'totp' ? { method, code: code.trim() } : { method })
  }

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onCancel} maxWidth='xs' fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SecurityIcon color='primary' fontSize='small' />
          {title}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <Typography variant='body2' color='text.secondary'>
              {reason}
            </Typography>
            {methods.length > 1 && (
              <ToggleButtonGroup
                exclusive
                size='small'
                value={method}
                onChange={(_e, next) => next && setMethod(next)}
                fullWidth
                aria-label='Step-up verification method'
              >
                {methods.includes('passkey') && (
                  <ToggleButton value='passkey'>
                    <FingerprintIcon fontSize='small' sx={{ mr: 0.75 }} />
                    Passkey
                  </ToggleButton>
                )}
                {methods.includes('totp') && (
                  <ToggleButton value='totp'>Authenticator code</ToggleButton>
                )}
              </ToggleButtonGroup>
            )}
            {method === 'totp' && (
              <TextField
                label='6-digit verification code'
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputProps={{ inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 8 }}
                autoFocus
                fullWidth
                required
                disabled={isSubmitting}
              />
            )}
            {error && <Alert severity='error'>{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={isSubmitting || (method === 'totp' && code.trim().length < 6)}
            startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            Verify
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default StepUpAuthDialog
