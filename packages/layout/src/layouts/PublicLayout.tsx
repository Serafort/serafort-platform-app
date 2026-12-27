import React from 'react'
import { Box, alpha } from '@mui/material'
import { ErrorBoundary, zIndexScale } from '@serafort/theme'
import AmbientBackdrop, { type AmbientBackdropIntensity } from '../components/AmbientBackdrop'
import type { ChildrenType } from '@serafort/shared-types'

const PublicLayout: React.FC<
  ChildrenType & {
    header?: React.ReactNode
    footer?: React.ReactNode
    /**
     * Ambient gradient wash behind the page. Off by default; marketing and
     * landing surfaces opt in for the same branded ground the auth funnel uses.
     */
    backdrop?: AmbientBackdropIntensity | false
  }
> = ({ header, footer, children, backdrop = false }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        width: '100%',
        margin: 0,
        padding: 0,
        position: 'relative',
        bgcolor: 'background.default',
        color: 'text.primary',
        overflowX: 'clip',
        backgroundImage: (theme) => {
          const pAlpha = theme.palette.mode === 'dark' ? 0.14 : 0.08
          const sAlpha = theme.palette.mode === 'dark' ? 0.1 : 0.06
          return [
            `radial-gradient(640px 360px at 78% 22%, ${alpha(theme.palette.primary.main, pAlpha)}, transparent 70%)`,
            `radial-gradient(520px 320px at 22% 18%, ${alpha(theme.palette.secondary.main, sAlpha)}, transparent 70%)`,
          ].join(', ')
        },
      }}
    >
      {backdrop !== false && <AmbientBackdrop intensity={backdrop} />}

      {/* Sticky Header Slot */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          width: '100%',
          zIndex: zIndexScale.layout.header,
        }}
      >
        {header || null}
      </Box>

      {/* Main Content Area (single <main> landmark) */}
      <Box
        component='main'
        id='main-content'
        tabIndex={-1}
        sx={{
          flex: '1 1 auto',
          position: 'relative',
          zIndex: 1,
          outline: 'none',
          width: '100%',
          minWidth: 0,
          maxWidth: 1280,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          pb: { xs: 3, sm: 0 },
          boxSizing: 'border-box',
        }}
      >
        <ErrorBoundary>{children}</ErrorBoundary>
      </Box>

      {/* Footer Slot (Footer component renders the <footer> landmark) */}
      <Box
        sx={{
          width: '100%',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {footer || null}
      </Box>
    </Box>
  )
}

export default PublicLayout
