import React from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, Box, Typography, alpha, useTheme } from '@mui/material'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import NfcIcon from '@mui/icons-material/Nfc'
import { brandTypography, themeConfig } from '@serafort/theme'
import {
  SERAFORT_ABOUT_PILLARS,
  SERAFORT_ENGINEERING_TEAM,
  SERAFORT_TELEMETRY_SPECS,
  type AboutPillarItem,
} from '../data/landingCatalog'
import { getAgentAccent } from '../components/landingTheme'
import {
  LandingCtaBanner,
  LandingPageHeader,
  LandingSection,
  LandingSurfaceCard,
} from '../components/shared'

const renderPillarIcon = (id: AboutPillarItem['id']) => {
  switch (id) {
    case 'isolation':
      return <ShieldOutlinedIcon sx={{ fontSize: 20 }} aria-hidden='true' />
    case 'cryptography':
      return <KeyOutlinedIcon sx={{ fontSize: 20 }} aria-hidden='true' />
    case 'physical':
      return <NfcIcon sx={{ fontSize: 20 }} aria-hidden='true' />
  }
}

export const AboutUs: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)

  return (
    <>
      <title>{t('landing.aboutScreen.seoTitle', `About - ${themeConfig.templateName}`)}</title>
      <meta
        name='description'
        content={t(
          'landing.aboutScreen.seoDescription',
          `Learn how ${themeConfig.templateName} unifies human, AI agent, and physical access inside one cryptographic control plane.`,
        )}
      />

      <LandingPageHeader
        badge={t('landing.aboutScreen.badge', 'About Serafort')}
        tone='agent'
        title={t('landing.aboutScreen.title', 'One Cryptographic Graph for Every Identity.')}
        subtitle={t(
          'landing.aboutScreen.subtitle',
          'We build zero-trust infrastructure that unifies human Passkeys, autonomous AI agent MCP governance, and physical NFC access control.',
        )}
      />

      {/* Mission + Architecture Telemetry */}
      <LandingSection sx={{ pt: 2 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(12, minmax(0, 1fr))' },
            gap: { xs: 3, md: 4 },
            alignItems: 'center',
          }}
        >
          {/* Left: Token-driven Telemetry Surface (no external images) */}
          <Box sx={{ gridColumn: { xs: 'span 1', lg: 'span 6' }, minWidth: 0 }}>
            <LandingSurfaceCard
              sx={{
                borderColor: alpha(theme.palette.primary.main, 0.35),
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
                gap: 2,
              }}
            >
              {SERAFORT_TELEMETRY_SPECS.map((spec) => (
                <Box
                  key={spec.label}
                  sx={{
                    p: 2.5,
                    borderRadius: '12px',
                    bgcolor: 'background.default',
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: brandTypography.display.stack,
                      fontSize: '1.75rem',
                      fontWeight: 700,
                      color: 'primary.main',
                      fontVariantNumeric: 'tabular-nums',
                      lineHeight: 1.2,
                      mb: 0.5,
                    }}
                  >
                    {spec.metric}
                  </Typography>
                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'text.primary' }}>
                    {t(spec.labelKey, spec.label)}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                    {t(spec.detailKey, spec.detail)}
                  </Typography>
                </Box>
              ))}
            </LandingSurfaceCard>
          </Box>

          {/* Right: Mission Copy */}
          <Box sx={{ gridColumn: { xs: 'span 1', lg: 'span 6' }, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography
              component='h2'
              sx={{
                fontFamily: brandTypography.display.stack,
                fontSize: { xs: '1.75rem', md: '2.25rem' },
                fontWeight: 700,
                letterSpacing: '-0.5px',
                color: 'text.primary',
              }}
            >
              {t('landing.aboutScreen.missionTitle', 'Our Mission')}
            </Typography>
            <Typography sx={{ fontSize: '1rem', lineHeight: 1.7, color: 'text.secondary' }}>
              {t(
                'landing.aboutScreen.missionP1',
                'Modern organizations no longer secure only human logins. Autonomous AI agents invoke privileged tools via MCP, services share multi-tenant databases, and teams move through physical vaults and offices.',
              )}
            </Typography>
            <Typography sx={{ fontSize: '1rem', lineHeight: 1.7, color: 'text.secondary' }}>
              {t(
                'landing.aboutScreen.missionP2',
                'Serafort replaces fragmented IAM silos with one deterministic control plane backed by kernel-level PostgreSQL Row-Level Security, hardware-bound WebAuthn assertions, and tamper-evident Merkle audit anchors.',
              )}
            </Typography>
          </Box>
        </Box>
      </LandingSection>

      {/* Core Engineering Principles */}
      <LandingSection bordered>
        <Box sx={{ maxWidth: 640, mb: 4 }}>
          <Typography
            component='h2'
            sx={{
              fontFamily: brandTypography.display.stack,
              fontSize: { xs: '1.5rem', md: '2rem' },
              fontWeight: 700,
              letterSpacing: '-0.5px',
              color: 'text.primary',
              mb: 1,
            }}
          >
            {t('landing.aboutScreen.principlesTitle', 'Engineering Principles')}
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '1rem' }}>
            {t(
              'landing.aboutScreen.principlesSubtitle',
              'Every primitive in the platform follows three non-negotiable guarantees.',
            )}
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' }, gap: { xs: 2, md: 3 } }}>
          {SERAFORT_ABOUT_PILLARS.map((pillar) => (
            <LandingSurfaceCard key={pillar.id} interactive sx={{ height: '100%' }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: alpha(agentAccent, 0.15),
                  border: 1,
                  borderColor: alpha(agentAccent, 0.4),
                  color: agentAccent,
                  mb: 2,
                }}
              >
                {renderPillarIcon(pillar.id)}
              </Box>
              <Typography
                component='h3'
                sx={{ fontFamily: brandTypography.display.stack, fontSize: '1.125rem', fontWeight: 600, color: 'text.primary', mb: 1 }}
              >
                {t(pillar.titleKey, pillar.title)}
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.65 }}>
                {t(pillar.descriptionKey, pillar.description)}
              </Typography>
            </LandingSurfaceCard>
          ))}
        </Box>
      </LandingSection>

      {/* Leadership Team (monogram avatars — CSP safe, zero external images) */}
      <LandingSection bordered>
        <Box sx={{ textAlign: 'center', maxWidth: 640, mx: 'auto', mb: 5 }}>
          <Typography
            component='h2'
            sx={{ fontFamily: brandTypography.display.stack, fontSize: { xs: '1.5rem', md: '2rem' }, fontWeight: 700, letterSpacing: '-0.5px', color: 'text.primary', mb: 1 }}
          >
            {t('landing.aboutScreen.teamTitle', 'Security Leadership')}
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '1rem' }}>
            {t(
              'landing.aboutScreen.teamSubtitle',
              'Cryptographers, database engineers, and hardware security specialists building the Serafort control plane.',
            )}
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 2, md: 3 } }}>
          {SERAFORT_ENGINEERING_TEAM.map((member) => (
            <LandingSurfaceCard
              key={member.name}
              interactive
              sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 1.5 }}
            >
              <Avatar
                aria-hidden='true'
                sx={{
                  width: 64,
                  height: 64,
                  fontFamily: brandTypography.display.stack,
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  bgcolor: alpha(theme.palette.primary.main, 0.15),
                  border: 1,
                  borderColor: alpha(theme.palette.primary.main, 0.4),
                  color: 'primary.main',
                }}
              >
                {member.initials}
              </Avatar>
              <Box>
                <Typography
                  component='h3'
                  sx={{ fontFamily: brandTypography.display.stack, fontSize: '1rem', fontWeight: 600, color: 'text.primary' }}
                >
                  {member.name}
                </Typography>
                <Typography variant='body2' sx={{ color: 'primary.main', fontWeight: 500, mt: 0.25 }}>
                  {t(member.roleKey, member.role)}
                </Typography>
                <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                  {t(member.focusKey, member.focus)}
                </Typography>
              </Box>
            </LandingSurfaceCard>
          ))}
        </Box>
      </LandingSection>

      <LandingSection sx={{ pt: 2 }}>
        <LandingCtaBanner />
      </LandingSection>
    </>
  )
}

export default AboutUs
