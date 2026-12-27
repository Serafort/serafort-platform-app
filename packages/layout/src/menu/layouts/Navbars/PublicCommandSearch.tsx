import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box, ButtonBase, IconButton, Typography, alpha, useTheme } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'
import {
  KBarProvider,
  KBarPortal,
  KBarPositioner,
  KBarSearch,
  KBarResults,
  useKBar,
  useMatches,
  type Action,
} from 'kbar'
import { brandTypography, zIndexScale } from '@serafort/theme'
import { useShellNav, useShellSearchItems } from '../../../contexts/ShellAdapterContext'

const translateWithFallback = (
  t: (key: string, options?: Record<string, unknown>) => string,
  raw?: string,
): string => {
  if (!raw) return ''
  const clean = raw.replace(/^navigation\./, '')
  const direct = t(raw, { defaultValue: '' })
  if (direct && direct !== raw) return direct
  const navVal = t(`navigation.${clean}`, { defaultValue: '' })
  if (navVal && navVal !== `navigation.${clean}`) return navVal
  const landingVal = t(`landing.${clean}`, { defaultValue: '' })
  if (landingVal && landingVal !== `landing.${clean}`) return landingVal
  return clean
}

const SearchTriggerButton: React.FC = () => {
  const { t } = useTranslation()
  const { query } = useKBar()
  const ariaLabel = t('search.aria_label', { defaultValue: 'Search documentation and commands' })

  return (
    <>
      <IconButton
        type='button'
        onClick={() => query.toggle()}
        aria-label={ariaLabel}
        sx={{
          display: { xs: 'inline-flex', lg: 'none' },
          minWidth: 44,
          minHeight: 44,
          color: 'text.primary',
          border: 1,
          borderColor: 'divider',
          borderRadius: '10px',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
          },
        }}
      >
        <SearchIcon sx={{ fontSize: 20 }} aria-hidden='true' />
      </IconButton>

      <ButtonBase
        type='button'
        onClick={() => query.toggle()}
        aria-label={ariaLabel}
        sx={{
          display: { xs: 'none', lg: 'inline-flex' },
          alignItems: 'center',
          gap: 1,
          height: 40,
          px: 1.5,
          borderRadius: '9999px',
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          color: 'text.secondary',
          transition: 'border-color 120ms ease-out, color 120ms ease-out',
          '&:hover': {
            borderColor: 'primary.main',
            color: 'text.primary',
          },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 2,
          },
        }}
      >
        <SearchIcon sx={{ fontSize: 16 }} aria-hidden='true' />
        <Typography
          component='span'
          sx={{
            fontSize: '0.75rem',
            fontWeight: 500,
            lineHeight: 1.33,
            letterSpacing: '0.2px',
            whiteSpace: 'nowrap',
          }}
        >
          {t('search.short_placeholder', { defaultValue: 'Search...' })}
        </Typography>
        <Box
          component='kbd'
          sx={{
            fontFamily: brandTypography.mono.stack,
            fontSize: '0.75rem',
            fontWeight: 500,
            lineHeight: 1.5,
            color: 'text.secondary',
            px: 0.75,
            py: 0.25,
            borderRadius: '6px',
            bgcolor: 'background.default',
            border: 1,
            borderColor: 'divider',
            whiteSpace: 'nowrap',
          }}
        >
          Ctrl+K
        </Box>
      </ButtonBase>
    </>
  )
}

const PublicCommandResults: React.FC = () => {
  const { t } = useTranslation()
  const { results } = useMatches()

  if (!results.length) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant='body2' color='text.secondary'>
          {t('search.no_results', { defaultValue: 'No matching results found.' })}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ maxHeight: { xs: '60vh', sm: 360 }, overflowY: 'auto', p: 1 }}>
      <KBarResults
        items={results}
        onRender={({ item, active }) =>
          typeof item === 'string' ? (
            <Typography
              component='div'
              sx={{
                px: 1.5,
                pt: 1.5,
                pb: 0.5,
                fontSize: '0.75rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.4px',
                color: 'text.secondary',
              }}
            >
              {item}
            </Typography>
          ) : (
            <Box
              sx={{
                px: 1.5,
                py: 1.25,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                bgcolor: (theme) =>
                  active ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
                color: active ? 'primary.main' : 'text.primary',
                transition: 'background-color 120ms ease-out',
              }}
            >
              <Typography variant='body2' sx={{ fontWeight: active ? 600 : 500 }}>
                {item.name}
              </Typography>
              {item.subtitle && (
                <Typography
                  variant='caption'
                  sx={{
                    fontFamily: brandTypography.mono.stack,
                    color: 'text.secondary',
                  }}
                >
                  {item.subtitle}
                </Typography>
              )}
            </Box>
          )
        }
      />
    </Box>
  )
}

const PublicCommandDialog: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const { query } = useKBar()

  return (
    <KBarPortal>
      <Box
        aria-hidden='true'
        onClick={() => query.toggle()}
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: zIndexScale.search,
          bgcolor: alpha(theme.palette.background.default, 0.72),
          backdropFilter: 'blur(6px)',
        }}
      />
      <KBarPositioner
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          paddingTop: '8vh',
          paddingInline: 16,
          zIndex: zIndexScale.search + 1,
          pointerEvents: 'none',
        }}
      >
        <Box
          role='dialog'
          aria-modal='true'
          aria-label={t('search.dialog_title', { defaultValue: 'Command Search' })}
          sx={{
            pointerEvents: 'auto',
            width: '100%',
            maxWidth: 560,
            borderRadius: '16px',
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
            overflow: 'hidden',
            boxShadow: (th) => `0 24px 64px ${alpha(th.palette.common.black, 0.45)}`,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: 2,
              py: 1.5,
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <SearchIcon sx={{ fontSize: 20, color: 'text.secondary' }} aria-hidden='true' />
            <KBarSearch
              defaultPlaceholder={t('search.input_placeholder', {
                defaultValue: 'Search pages and commands...',
              })}
              style={{
                flexGrow: 1,
                minInlineSize: 0,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: theme.palette.text.primary,
                fontSize: '0.9375rem',
                fontFamily: theme.typography.fontFamily,
              }}
            />
            <Box
              component='kbd'
              sx={{
                fontFamily: brandTypography.mono.stack,
                fontSize: '0.75rem',
                color: 'text.secondary',
                px: 0.75,
                py: 0.25,
                borderRadius: '6px',
                border: 1,
                borderColor: 'divider',
                bgcolor: 'background.default',
                userSelect: 'none',
              }}
            >
              esc
            </Box>
            <IconButton
              size='small'
              onClick={() => query.toggle()}
              aria-label={t('common.close', { defaultValue: 'Close search' })}
              sx={{ color: 'text.secondary' }}
            >
              <CloseIcon fontSize='small' />
            </IconButton>
          </Box>
          <PublicCommandResults />
        </Box>
      </KBarPositioner>
    </KBarPortal>
  )
}

export const PublicCommandSearch: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const searchItems = useShellSearchItems()
  const publicNavItems = useShellNav('public')

  const actions = useMemo<Action[]>(() => {
    const tFn = t as unknown as (key: string, options?: Record<string, unknown>) => string
    const fromSearch = searchItems.map<Action>((item) => ({
      id: item.id,
      name: translateWithFallback(tFn, item.name),
      section: item.section ? translateWithFallback(tFn, item.section) : undefined,
      subtitle: item.url,
      perform: () => {
        if (item.url.startsWith('http://') || item.url.startsWith('https://')) {
          window.open(item.url, '_blank', 'noopener,noreferrer')
        } else {
          navigate(item.url)
        }
      },
    }))

    if (fromSearch.length > 0) return fromSearch

    return publicNavItems
      .filter((item) => Boolean(item.path))
      .map<Action>((item) => ({
        id: `nav-${item.id}`,
        name: translateWithFallback(tFn, item.label),
        section: t('navigation.pages', { defaultValue: 'Pages' }),
        subtitle: item.path,
        perform: () => {
          if (item.path) navigate(item.path)
        },
      }))
  }, [searchItems, publicNavItems, navigate, t])

  return (
    <KBarProvider actions={actions}>
      <SearchTriggerButton />
      <PublicCommandDialog />
    </KBarProvider>
  )
}

export default PublicCommandSearch
