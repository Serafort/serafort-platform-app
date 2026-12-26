import React from 'react'
import { Box } from '@mui/material'
import { zIndexScale } from '@serafort/theme'
import LayoutContent from '../components/horizontal/LayoutContent'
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
      }}
    >
      {backdrop !== false && <AmbientBackdrop intensity={backdrop} />}

      {/* Header Section */}
      <Box
        component='header'
        sx={{
          // Token, not the bare `white` keyword — the public navbar still
          // controls its own foreground; this is only the inherited default.
          color: 'common.white',
          width: '100%',
          zIndex: zIndexScale.layout.header,
        }}
      >
        {header || null}
      </Box>

      {/* Main Content Area */}
      <Box component='main' sx={{ flex: '1 1 auto', position: 'relative', zIndex: 1 }}>
        <LayoutContent>{children}</LayoutContent>
      </Box>

      {/* Footer Section */}
      <Box
        component='footer'
        sx={{
          backgroundColor: 'background.paper',
          color: 'text.primary',
          width: '100%',
          borderTop: 1,
          borderColor: 'divider',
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
