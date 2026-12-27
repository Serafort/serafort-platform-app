import type { ReactElement } from 'react'
import { RouteLayoutEnum, LayoutModeEnum, type SystemMode } from '@serafort/shared-types'
import { useSettings, useAppStore, useStateHydration, type AppStore } from '@serafort/platform-store'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import useLayoutInit from '../hooks/useLayoutInit'
import { ImpersonationBanner } from '../components/impersonation/ImpersonationBanner'
import SkipLink from '../components/SkipLink'

type LayoutWrapperProps = {
  systemMode: SystemMode
  verticalLayout: ReactElement
  horizontalLayout: ReactElement
  noLayout?: ReactElement
  publicLayout?: ReactElement
}

const LayoutWrapper = ({
  systemMode,
  verticalLayout,
  horizontalLayout,
  noLayout,
  publicLayout,
}: LayoutWrapperProps) => {
  const { settings } = useSettings()
  const { isHydrating } = useStateHydration()
  const theme = useTheme()

  // Use direct selectors for better performance
  const layoutOverride = useAppStore((state: AppStore) => state.layoutOverride)

  useLayoutInit(systemMode)

  // The horizontal layout's top menu bar is a desktop-only surface - there's
  // no room for it on a phone-width screen. Same breakpoint the horizontal
  // and vertical nav components themselves already switch to their own
  // mobile/off-canvas behaviour at ('lg', see defaultBreakpoints), so this
  // decision lines up with theirs instead of introducing a second threshold.
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))

  const isNoLayout = layoutOverride === RouteLayoutEnum.NO_LAYOUT
  const isAdminLayout = layoutOverride === RouteLayoutEnum.ADMIN
  const isVerticalLayout = layoutOverride === RouteLayoutEnum.VERTICAL
  const isHorizontalLayout = layoutOverride === RouteLayoutEnum.HORIZONTAL

  const renderDashboardShell = (forcedLayout?: LayoutModeEnum) => {
    const wantsHorizontal =
      (forcedLayout || settings.layout) === LayoutModeEnum.HORIZONTAL
    // Downgrades to vertical on mobile even when a route's layoutOverride
    // explicitly forces horizontal - the constraint is about the viewport,
    // not about who asked for the layout.
    const activeLayout =
      wantsHorizontal && !isMobile ? LayoutModeEnum.HORIZONTAL : LayoutModeEnum.VERTICAL
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: '1 1 auto',
          backgroundColor: 'transparent',
        }}
        data-skin={settings.skin}
      >
        <SkipLink />
        <ImpersonationBanner />
        {activeLayout === LayoutModeEnum.HORIZONTAL ? horizontalLayout : verticalLayout}
      </Box>
    )
  }

  // While hydrating: render the actual layout tree invisibly behind a
  // transparent overlay. This prevents layout-shift / blink because the DOM
  // is already in its final state when we make it visible.
  // A centred spinner still floats on top so the user sees activity.
  if (isHydrating) {
    return (
      <Box sx={{ position: 'relative', minBlockSize: '100vh' }}>
        {/* Invisible pre-render of final layout — eliminates pop-in */}
        <Box sx={{ visibility: 'hidden', pointerEvents: 'none' }}>
          {isNoLayout
            ? (noLayout ?? null)
            : isVerticalLayout
              ? renderDashboardShell(LayoutModeEnum.VERTICAL)
              : isHorizontalLayout
                ? renderDashboardShell(LayoutModeEnum.HORIZONTAL)
                : isAdminLayout
                  ? renderDashboardShell()
                  : (publicLayout ?? null)}
        </Box>

        {/* Centered spinner overlay */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.palette.background.default || 'inherit',
          }}
        >
          <CircularProgress />
        </Box>
      </Box>
    )
  }

  if (isNoLayout) return noLayout ?? null
  if (isVerticalLayout) return renderDashboardShell(LayoutModeEnum.VERTICAL)
  if (isHorizontalLayout) return renderDashboardShell(LayoutModeEnum.HORIZONTAL)
  if (isAdminLayout) return renderDashboardShell()

  return publicLayout ?? null
}

export default LayoutWrapper
