import React from 'react'
import { useTheme } from '@mui/material/styles'
import classnames from 'classnames'
import Box from '@mui/material/Box'
import { useTranslation } from 'react-i18next'
import RoleIndicator from '../../components/RoleIndicator'
import { useShellSearchItems } from '../../contexts/ShellAdapterContext'

// Component Imports
import { NavToggle } from '../shared'
import NotificationsDropdown from '../shared/NotificationsDropdown'
import ShortcutsDropdown from '../shared/ShortcutsDropdown'
import LanguageDropdown from '../shared/LanguageDropdown'
import ModeDropdown from '../shared/ModeDropdown'
import NavSearch from '../search'
import UserDropdown from '../shared/UserDropdown'
import Logo from '../../assets/svg/Logo'
import { useVerticalNav } from '../contexts/verticalNavContext'

import { layoutMenuTokens, getNavbarIconButtonHoverBg } from '@serafort/theme'
import { verticalLayoutClasses } from '../../utils/layoutClasses'

const NavbarContent = () => {
  const theme = useTheme()
  const { t } = useTranslation()
  const searchItems = useShellSearchItems()
  // Below the mobile breakpoint the sidebar (and the logo inside its header)
  // renders as a closed off-canvas drawer, so nothing on screen carries the
  // brand mark until a visitor opens it. Surface a compact copy in the
  // navbar itself for that state; above the breakpoint the sidebar's own
  // logo is already visible, so this stays hidden to avoid a duplicate.
  const { isBreakpointReached } = useVerticalNav()

  const shortcuts = React.useMemo(() => {
    return searchItems.slice(0, 6).map((item) => {
      const rawName = item.name || ''
      const cleanNameKey = rawName.replace(/^navigation\./, '')
      const translatedName = t(rawName, {
        defaultValue: t(`navigation.${cleanNameKey}`, { defaultValue: rawName }),
      })

      const rawSection = item.section || ''
      const cleanSectionKey = rawSection.replace(/^navigation\./, '')
      const translatedSection = rawSection
        ? t(rawSection, {
            defaultValue: t(`navigation.${cleanSectionKey}`, { defaultValue: rawSection }),
          })
        : ''

      return {
        url: item.url,
        icon: item.icon || 'tabler-link',
        title: translatedName,
        subtitle: translatedSection,
      }
    })
  }, [searchItems, t])

  return (
    <Box
      className={classnames(verticalLayoutClasses.navbarContent)}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: layoutMenuTokens.navbarContent.gap,
        inlineSize: '100%',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: layoutMenuTokens.navbarContent.gap,
          flex: 1,
          minWidth: 0,
        }}
      >
        <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 1 }}>
          <NavToggle />
          {isBreakpointReached && <Logo variant='icon' style={{ height: '1.5rem' }} />}
        </Box>
        <Box sx={{ flexShrink: 1, minWidth: 0, width: '100%' }}>
          <NavSearch />
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 0.5, sm: layoutMenuTokens.navbarContent.actionsGap },
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
          <RoleIndicator showLabel={true} size='small' />
        </Box>
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: layoutMenuTokens.navbarContent.iconGroupGap,
            '& .MuiIconButton-root': {
              transition: layoutMenuTokens.navbarContent.iconButtonTransition,
              '&:hover': {
                background: getNavbarIconButtonHoverBg(theme),
                transform: layoutMenuTokens.navbarContent.iconButtonHoverTranslateY,
                '& i, & svg': { color: 'primary.main' },
              },
            },
          }}
        >
          <LanguageDropdown />
          <ModeDropdown />
          <ShortcutsDropdown shortcuts={shortcuts} />
          <NotificationsDropdown notifications={[]} />
        </Box>
        {/* On mobile, only show notifications and avatar on the right */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center' }}>
          <NotificationsDropdown notifications={[]} />
        </Box>
        <Box sx={{ flexShrink: 0, ml: { xs: 0.5, md: 0 } }}>
          <UserDropdown />
        </Box>
      </Box>
    </Box>
  )
}

export default NavbarContent
