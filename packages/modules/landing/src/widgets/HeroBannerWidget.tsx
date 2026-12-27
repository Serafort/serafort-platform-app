import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box, Button, Typography, alpha, useTheme } from '@mui/material'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import { AppPaths } from '@serafort/shared-types'
import { brandTypography } from '@serafort/theme'
import { McpApprovalGateCard } from '../components/McpApprovalGateCard'
import { DirectionalArrowIcon } from '../components/shared'
import { getAgentAccent } from '../components/landingTheme'

export const HeroBannerWidget: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)

  return (
    <Box
      component='section'
      sx={{
        pt: { xs: 4, md: 8 },
        pb: 4,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(12, minmax(0, 1fr))' },
          gap: { xs: 3, md: 4 },
          alignItems: 'center',
        }}
      >
        {/* Left Copy Column */}
        <Box
          sx={{
            gridColumn: { xs: 'span 1', lg: 'span 6' },
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: { xs: 2.5, md: 3 },
          }}
        >
          {/* Announcement Status Badge */}
          <Box
            component='span'
            role='status'
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              py: 0.75,
              borderRadius: '9999px',
              bgcolor: alpha(agentAccent, 0.15),
              border: 1,
              borderColor: alpha(agentAccent, 0.4),
              color: 'text.primary',
            }}
          >
            <Box
              component='span'
              aria-hidden='true'
              sx={{
                width: 8,
                height: 8,
                borderRadius: '9999px',
                bgcolor: agentAccent,
              }}
            />
            <Typography
              component='span'
              sx={{
                fontSize: '0.75rem',
                fontWeight: 500,
                lineHeight: 1.33,
                letterSpacing: '0.2px',
              }}
            >
              {t('landing.hero.badge', 'Now with 4-Tier MCP Agent Governance')}
            </Typography>
          </Box>

          {/* Display Headline */}
          <Typography
            component='h1'
            sx={{
              fontFamily: brandTypography.display.stack,
              fontSize: { xs: 'clamp(1.75rem, 7vw, 2.25rem)', md: '3rem', lg: '3.5rem' },
              lineHeight: { xs: 1.18, md: 1.11 },
              letterSpacing: { xs: '-0.75px', md: '-1.5px' },
              fontWeight: 700,
              color: 'text.primary',
              textWrap: 'balance',
            }}
          >
            {t('landing.hero.title', 'One Identity Plane for Humans, AI Agents & Doors')}
          </Typography>

          {/* Supporting Copy */}
          <Typography
            sx={{
              fontSize: '1rem',
              lineHeight: 1.625,
              color: 'text.secondary',
              maxWidth: '60ch',
              textWrap: 'pretty',
            }}
          >
            {t(
              'landing.hero.subtitle',
              'Enforce hardware-bound PostgreSQL RLS isolation, phishing-resistant Passkeys, and human-in-the-loop MCP approval gates from a single obsidian control plane.',
            )}
          </Typography>

          {/* Primary & Secondary CTAs */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, pt: 0.5, width: { xs: '100%', sm: 'auto' } }}>
            <Button
              variant='contained'
              color='primary'
              endIcon={<DirectionalArrowIcon sx={{ fontSize: 18 }} />}
              onClick={() => navigate(AppPaths.auth.signup)}
              sx={{
                flex: { xs: '1 1 140px', sm: '0 0 auto' },
                minHeight: 48,
                px: 3,
                py: 1,
                borderRadius: '10px',
                fontSize: '0.875rem',
                fontWeight: 600,
                textTransform: 'none',
              }}
            >
              {t('landing.hero.primaryCta', 'Start Free')}
            </Button>

            <Button
              variant='outlined'
              onClick={() => navigate(AppPaths.landing.contact)}
              sx={{
                flex: { xs: '1 1 140px', sm: '0 0 auto' },
                minHeight: 48,
                px: 3,
                py: 1,
                borderRadius: '10px',
                borderColor: 'divider',
                bgcolor: alpha(theme.palette.background.paper, 0.8),
                color: 'text.primary',
                fontSize: '0.875rem',
                fontWeight: 500,
                textTransform: 'none',
                transition: 'border-color 120ms ease-out, background-color 120ms ease-out',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'background.paper',
                },
              }}
            >
              {t('landing.hero.secondaryCta', 'Book Demo')}
            </Button>
          </Box>

          {/* Trust Badges */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 3,
              pt: 1,
              color: 'text.secondary',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <VerifiedUserOutlinedIcon sx={{ fontSize: 18, color: 'success.main' }} aria-hidden='true' />
              <Typography component='span' sx={{ fontSize: '0.75rem', fontWeight: 500 }}>
                {t('landing.hero.trust.soc2', 'SOC 2 Type II')}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <KeyOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} aria-hidden='true' />
              <Typography component='span' sx={{ fontSize: '0.75rem', fontWeight: 500 }}>
                {t('landing.hero.trust.fido2', 'FIDO2 / WebAuthn')}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <ShieldOutlinedIcon sx={{ fontSize: 18, color: agentAccent }} aria-hidden='true' />
              <Typography component='span' sx={{ fontSize: '0.75rem', fontWeight: 500 }}>
                {t('landing.hero.trust.rls', 'Zero-Trust RLS')}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Right Column: Interactive MCP Approval Gate */}
        <Box sx={{ gridColumn: { xs: 'span 1', lg: 'span 6' }, minWidth: 0, width: '100%' }}>
          <McpApprovalGateCard />
        </Box>
      </Box>
    </Box>
  )
}

export default HeroBannerWidget
