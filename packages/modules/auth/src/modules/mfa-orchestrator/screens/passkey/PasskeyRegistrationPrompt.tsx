import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box } from '@mui/material'
import PasskeySetup from './PasskeySetup'
import { AppPaths } from '@serafort/shared-types'

/**
 * Standardized passkey registration prompt using the canonical PasskeySetup modal.
 * Retires the redundant standalone full-page prompt card in favor of the modal dialog.
 */
export default function PasskeyRegistrationPrompt() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(true)

  const handleClose = () => {
    setOpen(false)
    navigate(AppPaths.dashboard.dashboard)
  }

  const handleSuccess = () => {
    setOpen(false)
    navigate(AppPaths.dashboard.dashboard)
  }

  return (
    <Box sx={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <PasskeySetup
        open={open}
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </Box>
  )
}
