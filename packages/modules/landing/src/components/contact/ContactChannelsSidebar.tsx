import React from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Button,
  Chip,
  Link as MuiLink,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import { AppPaths } from '@serafort/shared-types'
import { brandTypography } from '@serafort/theme'
import { SERAFORT_CONTACT_CHANNELS } from '../../data/landingCatalog'
import { getAgentAccent, getSemanticTextColor } from '../landingTheme'
import { DirectionalArrowIcon, LandingSurfaceCard } from '../shared'
import type { ContactTopicId } from './contactTopics'

export interface ContactChannelsSidebarProps {
  onRequestSoc2: (topic: ContactTopicId) => void
}

export const ContactChannelsSidebar: React.FC<ContactChannelsSidebarProps> = ({
  onRequestSoc2,
}) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)

  const iconBoxSx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: '10px',
    bgcolor: alpha(theme.palette.primary.main, 0.12),
    border: 1,
    borderColor: alpha(theme.palette.primary.main, 0.35),
    color: 'primary.main',
    flexShrink: 0,
  }

  const resourceLinks = [
    {
      label: t('landing.contactScreen.sidebar.resources.matrix', 'Security & Architecture Matrix'),
      to: AppPaths.landing.features,
    },
    {
      label: t('landing.contactScreen.sidebar.resources.pricing', 'Pricing & Tier Limits'),
      to: AppPaths.landing.pricing,
    },
    {
      label: t('landing.contactScreen.sidebar.resources.dpa', 'Data Processing Addendum (DPA)'),
      to: AppPaths.landing.dpa,
    },
  ]

  const assuranceItems = [
    t('landing.hero.trust.soc2', 'SOC 2 Type II'),
    t('landing.hero.trust.fido2', 'FIDO2 / WebAuthn'),
    t('landing.contactScreen.sidebar.assurance.rls', 'PostgreSQL RLS'),
    t('landing.contactScreen.sidebar.assurance.gdpr', 'GDPR Art. 28 DPA'),
  ]

  return (
    <Stack spacing={2.5} sx={{ gridColumn: { xs: 'span 1', lg: 'span 5' }, minWidth: 0 }}>
      <LandingSurfaceCard interactive>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Box sx={iconBoxSx}>
            <EmailOutlinedIcon sx={{ fontSize: 22 }} aria-hidden='true' />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
              <Typography
                component='h3'
                sx={{ fontFamily: brandTypography.display.stack, fontSize: '1rem', fontWeight: 600, color: 'text.primary' }}
              >
                {t('landing.contactScreen.sidebar.sales.title', 'Enterprise Sales & Support')}
              </Typography>
              <Chip
                label={t('landing.contactScreen.sidebar.sales.slaBadge', '< 1 day SLA')}
                size='small'
                variant='outlined'
                sx={{ fontFamily: brandTypography.mono.stack, fontSize: '0.7rem', height: 22, borderColor: 'divider', color: 'text.secondary' }}
              />
            </Box>
            <Typography variant='body2' sx={{ color: 'text.secondary', my: 0.5 }}>
              {t('landing.contactScreen.sidebar.sales.description', 'Custom VPC sizing, SLA quotes, and onboarding support.')}
            </Typography>
            <MuiLink
              href={`mailto:${SERAFORT_CONTACT_CHANNELS.salesEmail}`}
              underline='hover'
              sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'primary.main', wordBreak: 'break-word' }}
            >
              {SERAFORT_CONTACT_CHANNELS.salesEmail}
            </MuiLink>
          </Box>
        </Box>
      </LandingSurfaceCard>

      <LandingSurfaceCard interactive>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Box
            sx={{
              ...iconBoxSx,
              bgcolor: alpha(agentAccent, 0.14),
              borderColor: alpha(agentAccent, 0.35),
              color: agentAccent,
            }}
          >
            <ShieldOutlinedIcon sx={{ fontSize: 22 }} aria-hidden='true' />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              component='h3'
              sx={{ fontFamily: brandTypography.display.stack, fontSize: '1rem', fontWeight: 600, color: 'text.primary' }}
            >
              {t('landing.contactScreen.sidebar.security.title', 'Security & SOC 2 Compliance')}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', my: 0.5 }}>
              {t('landing.contactScreen.sidebar.security.description', 'Responsible disclosure, penetration test summaries, and mutual NDA reports.')}
            </Typography>
            <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap' useFlexGap>
              <MuiLink
                href={`mailto:${SERAFORT_CONTACT_CHANNELS.securityEmail}`}
                underline='hover'
                sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'primary.main', wordBreak: 'break-word' }}
              >
                {SERAFORT_CONTACT_CHANNELS.securityEmail}
              </MuiLink>
              <Button
                size='small'
                variant='text'
                onClick={() => onRequestSoc2('soc2')}
                sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.8125rem', color: agentAccent, px: 0.5, minWidth: 0 }}
              >
                {t('landing.contactScreen.sidebar.security.requestSoc2', 'Request SOC 2 Report')}
              </Button>
            </Stack>
          </Box>
        </Box>
      </LandingSurfaceCard>

      <LandingSurfaceCard interactive>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Box sx={iconBoxSx}>
            <MenuBookOutlinedIcon sx={{ fontSize: 22 }} aria-hidden='true' />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              component='h3'
              sx={{ fontFamily: brandTypography.display.stack, fontSize: '1rem', fontWeight: 600, color: 'text.primary', mb: 1 }}
            >
              {t('landing.contactScreen.sidebar.resources.title', 'Resources & Legal')}
            </Typography>
            <Stack spacing={0.75}>
              {resourceLinks.map((item) => (
                <MuiLink
                  key={item.to}
                  component={RouterLink}
                  to={item.to}
                  underline='none'
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: 'text.secondary',
                    py: 0.25,
                    transition: 'color 120ms ease-out',
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  <span>{item.label}</span>
                  <DirectionalArrowIcon sx={{ fontSize: 16 }} />
                </MuiLink>
              ))}
            </Stack>
          </Box>
        </Box>
      </LandingSurfaceCard>

      <LandingSurfaceCard sx={{ py: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {assuranceItems.map((item) => (
            <Chip
              key={item}
              icon={<VerifiedUserOutlinedIcon sx={{ fontSize: 14 }} />}
              label={item}
              size='small'
              variant='outlined'
              sx={{
                borderColor: 'divider',
                color: 'text.secondary',
                fontSize: '0.75rem',
                fontWeight: 500,
                '& .MuiChip-icon': { color: getSemanticTextColor(theme, 'success') },
              }}
            />
          ))}
        </Box>
      </LandingSurfaceCard>
    </Stack>
  )
}

export default ContactChannelsSidebar
