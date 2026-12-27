import React, { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  alpha,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import CloseIcon from '@mui/icons-material/Close'
import { brandTypography, themeConfig } from '@serafort/theme'
import { AppPaths, isObjectEmpty } from '@serafort/shared-types'
import { useShellAuth, useShellNav } from '../../../contexts/ShellAdapterContext'
import { AuthProfile } from '../../../components/auth'
import { ModeDropdown } from '../../shared'
import SerafortLogo from '../../../assets/svg/Logo'
import PublicCommandSearch from './PublicCommandSearch'

export interface PublicHeaderShellProps {
  /** Force authenticated presentation when rendered by `GuestNavbar`. */
  forceAuthenticated?: boolean
}

const normalizePath = (path?: string): string => {
  if (!path) return AppPaths.landing.home
  return path.startsWith('/') ? path : `/${path}`
}

export const PublicHeaderShell: React.FC<PublicHeaderShellProps> = ({
  forceAuthenticated = false,
}) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated: authFlag } = useShellAuth()
  const navItems = useShellNav('public')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const hasUser = user !== undefined && user !== null && !isObjectEmpty(user)
  const isAuthenticated = forceAuthenticated || Boolean(authFlag) || hasUser

  const translateLabel = (label?: string) => {
    if (!label) return ''
    const clean = label.replace(/^navigation\./, '')
    const direct = t(label, { defaultValue: '' })
    if (direct && direct !== label) return direct
    const navVal = t(`navigation.${clean}`, { defaultValue: '' })
    if (navVal && navVal !== `navigation.${clean}`) return navVal
    const landingVal = t(`landing.${clean}`, { defaultValue: '' })
    if (landingVal && landingVal !== `landing.${clean}`) return landingVal
    return clean
  }

  const desktopNavItems = navItems.filter(
    (item) => normalizePath(item.path) !== AppPaths.landing.home,
  )

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false)
    navigate(path, { state: { from: location } })
  }

  return (
    <>
      <Box
        component='header'
        sx={{
          width: '100%',
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: (theme) => alpha(theme.palette.background.default, 0.8),
          backdropFilter: 'blur(12px)',
        }}
      >
        <Box
          sx={{
            maxWidth: 1280,
            mx: 'auto',
            px: { xs: 2, sm: 3 },
            height: { xs: 60, md: 68 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: { xs: 1, sm: 2 },
            boxSizing: 'border-box',
          }}
        >
          {/* Left: Brand */}
          <Box
            component={RouterLink}
            to={AppPaths.landing.home}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexShrink: 0,
              textDecoration: 'none',
              color: 'text.primary',
              borderRadius: '6px',
              '&:focus-visible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: 4,
              },
            }}
          >
            <SerafortLogo
              variant='icon'
              style={{
                height: 32,
                width: 32,
                borderRadius: 6,
                objectFit: 'contain',
              }}
            />
            <Typography
              component='span'
              sx={{
                fontFamily: brandTypography.display.stack,
                fontSize: '1.125rem',
                fontWeight: 700,
                lineHeight: 1.44,
                letterSpacing: '-0.25px',
                color: 'text.primary',
                whiteSpace: 'nowrap',
              }}
            >
              {themeConfig.templateName}
            </Typography>
          </Box>

          {/* Center: Primary Navigation */}
          <Box
            component='nav'
            aria-label={t('navigation.primary', { defaultValue: 'Primary' })}
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: { md: 3, lg: 4 },
              whiteSpace: 'nowrap',
            }}
          >
            {desktopNavItems.map((item) => {
              const targetPath = normalizePath(item.path)
              const isSelected = location.pathname === targetPath
              return (
                <Box
                  key={item.id}
                  component={RouterLink}
                  to={targetPath}
                  state={{ from: location }}
                  aria-current={isSelected ? 'page' : undefined}
                  sx={{
                    fontSize: '0.875rem',
                    fontWeight: isSelected ? 600 : 500,
                    lineHeight: 1.43,
                    color: isSelected ? 'text.primary' : 'text.secondary',
                    textDecoration: 'none',
                    transition: 'color 120ms ease-out',
                    '&:hover': {
                      color: 'text.primary',
                    },
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: 4,
                      borderRadius: '4px',
                    },
                  }}
                >
                  {translateLabel(item.label)}
                </Box>
              )
            })}
          </Box>

          {/* Right: Command Search, Mode Toggle & Auth Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <PublicCommandSearch />
            <ModeDropdown />

            {!isAuthenticated ? (
              <>
                <Button
                  variant='outlined'
                  onClick={() => handleNavigate(AppPaths.auth.signin)}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    minHeight: 44,
                    px: 2,
                    borderRadius: '10px',
                    borderColor: 'divider',
                    color: 'text.primary',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    transition: 'border-color 120ms ease-out, background-color 120ms ease-out',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                    },
                  }}
                >
                  {t('navigation.signIn', { defaultValue: 'Sign In' })}
                </Button>
                <Button
                  variant='contained'
                  color='primary'
                  onClick={() => handleNavigate(AppPaths.auth.signup)}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    minHeight: 44,
                    px: 2,
                    borderRadius: '10px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t('navigation.getStarted', { defaultValue: 'Get Started' })}
                </Button>
              </>
            ) : (
              <>
                {hasUser && (
                  <Box
                    component={RouterLink}
                    to={AppPaths.dashboard.dashboard}
                    sx={{
                      display: { xs: 'none', lg: 'inline-flex' },
                      alignItems: 'center',
                      textDecoration: 'none',
                      color: 'text.primary',
                      px: 1,
                      py: 0.5,
                      borderRadius: '8px',
                      '&:hover': {
                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                      },
                    }}
                  >
                    <AuthProfile />
                  </Box>
                )}
                <Button
                  variant='contained'
                  color='primary'
                  onClick={() => handleNavigate(AppPaths.dashboard.dashboard)}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    minHeight: 44,
                    px: 2,
                    borderRadius: '10px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t('navigation.dashboard', { defaultValue: 'Dashboard' })}
                </Button>
              </>
            )}

            <IconButton
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t('navigation.openMenu', { defaultValue: 'Open menu' })}
              aria-expanded={mobileMenuOpen}
              aria-controls='public-mobile-nav'
              sx={{
                display: { xs: 'inline-flex', md: 'none' },
                minWidth: 44,
                minHeight: 44,
                color: 'text.primary',
                border: 1,
                borderColor: 'divider',
                borderRadius: '10px',
              }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Mobile Navigation Drawer */}
      <Drawer
        id='public-mobile-nav'
        anchor='right'
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: { xs: 'min(86vw, 320px)', sm: 320 },
              bgcolor: 'background.paper',
              borderInlineStart: 1,
              borderColor: 'divider',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SerafortLogo
              variant='icon'
              style={{ height: 28, width: 28, borderRadius: 6, objectFit: 'contain' }}
            />
            <Typography
              component='span'
              sx={{
                fontFamily: brandTypography.display.stack,
                fontSize: '1.05rem',
                fontWeight: 700,
                color: 'text.primary',
              }}
            >
              {themeConfig.templateName}
            </Typography>
          </Box>
          <IconButton
            onClick={() => setMobileMenuOpen(false)}
            aria-label={t('navigation.closeMenu', { defaultValue: 'Close menu' })}
            sx={{ minWidth: 44, minHeight: 44, color: 'text.secondary' }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider />

        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {navItems.map((item) => {
            const targetPath = normalizePath(item.path)
            const isSelected = location.pathname === targetPath
            return (
              <ListItem key={item.id} disablePadding>
                <ListItemButton
                  selected={isSelected}
                  onClick={() => handleNavigate(targetPath)}
                  sx={{ minHeight: 44, borderRadius: '8px' }}
                >
                  <ListItemText
                    primary={translateLabel(item.label)}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: '0.9375rem',
                          fontWeight: isSelected ? 600 : 500,
                          color: isSelected ? 'text.primary' : 'text.secondary',
                        },
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            )
          })}
        </List>

        <Divider />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 'auto' }}>
          {!isAuthenticated ? (
            <>
              <Button
                fullWidth
                variant='outlined'
                onClick={() => handleNavigate(AppPaths.auth.signin)}
                sx={{
                  minHeight: 44,
                  borderRadius: '10px',
                  borderColor: 'divider',
                  color: 'text.primary',
                  textTransform: 'none',
                }}
              >
                {t('navigation.signIn', { defaultValue: 'Sign In' })}
              </Button>
              <Button
                fullWidth
                variant='contained'
                color='primary'
                onClick={() => handleNavigate(AppPaths.auth.signup)}
                sx={{
                  minHeight: 44,
                  borderRadius: '10px',
                  fontWeight: 600,
                  textTransform: 'none',
                }}
              >
                {t('navigation.getStarted', { defaultValue: 'Get Started' })}
              </Button>
            </>
          ) : (
            <Button
              fullWidth
              variant='contained'
              color='primary'
              onClick={() => handleNavigate(AppPaths.dashboard.dashboard)}
              sx={{
                minHeight: 44,
                borderRadius: '10px',
                fontWeight: 600,
                textTransform: 'none',
              }}
            >
              {t('navigation.dashboard', { defaultValue: 'Dashboard' })}
            </Button>
          )}
        </Box>
      </Drawer>
    </>
  )
}

export default PublicHeaderShell
