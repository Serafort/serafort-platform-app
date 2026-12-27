import React from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Typography, alpha, useTheme } from '@mui/material'
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import NfcIcon from '@mui/icons-material/Nfc'
import { brandTypography } from '@serafort/theme'
import { getAgentAccent, getSemanticTextColor } from '../landingTheme'
import {
  BentoCard,
  IconBadge,
  StatusPill,
  bentoCardTitleSx,
  bentoMonoSmSx,
} from './BentoPrimitives'

export const RlsBentoCard: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const successText = getSemanticTextColor(theme, 'success')
  const errorText = getSemanticTextColor(theme, 'error')
  const primaryText = getSemanticTextColor(theme, 'primary')

  return (
    <BentoCard colSpanLg={2}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ flex: '1 1 260px' }}>
          <Typography component='h3' sx={bentoCardTitleSx}>
            {t('landing.featuresSection.rls.title', 'Kernel-Level PostgreSQL RLS')}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.57 }}>
            {t(
              'landing.featuresSection.rls.description',
              'Inject verified tenant and agent claims directly into Postgres connection pools—zero cross-tenant leaks even if application code fails.',
            )}
          </Typography>
        </Box>
        <StatusPill label={t('landing.featuresSection.rls.badge', 'RLS Enforced')} colorKey='success' />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        <Box sx={{ minWidth: 0, overflow: 'hidden', p: { xs: 1.5, sm: 2 }, borderRadius: '12px', bgcolor: 'background.default', border: 1, borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.5, mb: 1, color: 'text.secondary' }}>
            <Typography sx={bentoMonoSmSx}>vault.tenant_isolation</Typography>
            <Typography sx={{ ...bentoMonoSmSx, color: successText }}>
              {t('landing.featuresSection.rls.active', 'ACTIVE')}
            </Typography>
          </Box>
          <Box
            component='pre'
            sx={{
              m: 0,
              maxWidth: '100%',
              fontFamily: brandTypography.mono.stack,
              fontSize: { xs: '0.75rem', sm: '0.8125rem' },
              lineHeight: 1.54,
              color: 'text.primary',
              overflowX: 'auto',
            }}
          >
            {"CREATE POLICY rls_org_scope ON vault.secrets\n  USING (org_id = current_setting('serafort.org_id')::uuid);"}
          </Box>
        </Box>

        <Box
          sx={{
            minWidth: 0,
            overflow: 'hidden',
            p: { xs: 1.5, sm: 2 },
            borderRadius: '12px',
            bgcolor: 'background.default',
            border: 1,
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.5 }}>
            <Typography sx={{ ...bentoMonoSmSx, color: 'text.secondary' }}>Session: org_acme_94f2</Typography>
            <Typography sx={{ ...bentoMonoSmSx, color: primaryText }}>0.12ms</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.5, px: 1.25, py: 0.75, borderRadius: '6px', bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
            <Typography sx={{ ...bentoMonoSmSx, color: 'text.primary' }}>acme_prod_keys</Typography>
            <Typography sx={{ ...bentoMonoSmSx, color: successText }}>VISIBLE (14)</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.5, px: 1.25, py: 0.75, borderRadius: '6px', bgcolor: alpha(theme.palette.background.paper, 0.5), border: 1, borderColor: 'divider' }}>
            <Typography sx={{ ...bentoMonoSmSx, color: 'text.secondary' }}>nova_corp_keys</Typography>
            <Typography sx={{ ...bentoMonoSmSx, color: errorText }}>ISOLATED (0)</Typography>
          </Box>
        </Box>
      </Box>
    </BentoCard>
  )
}

export const AgentTiersBentoCard: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)
  const successText = getSemanticTextColor(theme, 'success')
  const warningText = getSemanticTextColor(theme, 'warning')
  const errorText = getSemanticTextColor(theme, 'error')
  const primaryText = getSemanticTextColor(theme, 'primary')

  const tiers = [
    { label: t('landing.featuresSection.tiers.t1', 'T1 · Read-Only'), badge: 'AUTO', color: successText, highlight: false },
    { label: t('landing.featuresSection.tiers.t2', 'T2 · Scoped Write'), badge: 'RATE-LIMITED', color: primaryText, highlight: false },
    { label: t('landing.featuresSection.tiers.t3', 'T3 · Privileged MCP'), badge: 'PASSKEY SIG', color: warningText, highlight: true },
    { label: t('landing.featuresSection.tiers.t4', 'T4 · Global Kill-Switch'), badge: 'INSTANT', color: errorText, highlight: false },
  ]

  return (
    <BentoCard>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Typography component='h3' sx={bentoCardTitleSx}>
            {t('landing.featuresSection.tiers.title', '4-Tier AI Agent Control Plane')}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.57 }}>
            {t('landing.featuresSection.tiers.description', 'Graduated autonomy bounded by Passkey signatures.')}
          </Typography>
        </Box>
        <StatusPill label={t('landing.featuresSection.tiers.badge', '4 Tiers')} colorKey='secondary' />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {tiers.map((tier) => (
          <Box
            key={tier.label}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 0.75,
              minWidth: 0,
              px: 1.25,
              py: 1,
              borderRadius: '6px',
              bgcolor: tier.highlight ? alpha(agentAccent, 0.12) : 'background.default',
              border: 1,
              borderColor: tier.highlight ? alpha(agentAccent, 0.5) : 'divider',
            }}
          >
            <Typography sx={{ ...bentoMonoSmSx, color: 'text.primary' }}>{tier.label}</Typography>
            <Typography sx={{ ...bentoMonoSmSx, color: tier.color }}>{tier.badge}</Typography>
          </Box>
        ))}
      </Box>
    </BentoCard>
  )
}

export const SsoPasskeyBentoCard: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const successText = getSemanticTextColor(theme, 'success')

  return (
    <BentoCard>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
        <Box>
          <Typography component='h3' sx={bentoCardTitleSx}>
            {t('landing.featuresSection.sso.title', 'Enterprise SSO, SCIM & Passkeys')}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.57 }}>
            {t('landing.featuresSection.sso.description', 'Okta, Entra ID, SAML 2.0, and FIDO2 hardware assertions out of the box.')}
          </Typography>
        </Box>
        <IconBadge icon={<KeyOutlinedIcon sx={{ fontSize: 18 }} aria-hidden='true' />} />
      </Box>

      <Box sx={{ minWidth: 0, p: { xs: 1.5, sm: 2 }, borderRadius: '12px', bgcolor: 'background.default', border: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.75 }}>
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.primary' }}>
            YubiKey 5C · Ed25519
          </Typography>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 500, color: successText }}>
            {t('landing.featuresSection.sso.verified', 'Verified')}
          </Typography>
        </Box>
        <Box sx={{ pt: 1, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.75, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
          <Typography sx={bentoMonoSmSx}>SCIM 2.0 Sync</Typography>
          <Typography sx={bentoMonoSmSx}>418 users · 12 groups</Typography>
        </Box>
      </Box>
    </BentoCard>
  )
}

export const AuditAnchorBentoCard: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const successText = getSemanticTextColor(theme, 'success')
  const primaryText = getSemanticTextColor(theme, 'primary')

  return (
    <BentoCard>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Typography component='h3' sx={bentoCardTitleSx}>
            {t('landing.featuresSection.audit.title', 'On-Chain Audit Anchor')}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.57 }}>
            {t('landing.featuresSection.audit.description', 'Tamper-evident Merkle roots anchored every 60 seconds.')}
          </Typography>
        </Box>
        <StatusPill label={t('landing.featuresSection.audit.badge', 'Live')} colorKey='neutral' />
      </Box>

      <Box sx={{ minWidth: 0, overflow: 'hidden', p: { xs: 1.5, sm: 2 }, borderRadius: '12px', bgcolor: 'background.default', border: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1, fontVariantNumeric: 'tabular-nums' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.75, color: 'text.secondary' }}>
          <Typography sx={bentoMonoSmSx}>Merkle Root</Typography>
          <Typography sx={{ ...bentoMonoSmSx, color: primaryText }}>0x9f84...c2a1</Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Typography sx={{ ...bentoMonoSmSx, color: 'text.secondary', flexShrink: 0 }}>15:34:12</Typography>
          <Typography sx={{ ...bentoMonoSmSx, color: 'text.primary', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>mcp.gate.approved</Typography>
          <Typography sx={{ ...bentoMonoSmSx, color: successText, flexShrink: 0 }}>SEALED</Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Typography sx={{ ...bentoMonoSmSx, color: 'text.secondary', flexShrink: 0 }}>15:34:18</Typography>
          <Typography sx={{ ...bentoMonoSmSx, color: 'text.primary', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>pg.rls.claim_bound</Typography>
          <Typography sx={{ ...bentoMonoSmSx, color: successText, flexShrink: 0 }}>SEALED</Typography>
        </Box>
      </Box>
    </BentoCard>
  )
}

export const EdgeNfcBentoCard: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const successText = getSemanticTextColor(theme, 'success')

  return (
    <BentoCard>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
        <Box>
          <Typography component='h3' sx={bentoCardTitleSx}>
            {t('landing.featuresSection.nfc.title', 'Edge NFC Physical Badges')}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.57 }}>
            {t('landing.featuresSection.nfc.description', 'DESFire EV3 & Apple Wallet credentials synced to your IAM graph.')}
          </Typography>
        </Box>
        <IconBadge icon={<NfcIcon sx={{ fontSize: 18 }} aria-hidden='true' />} />
      </Box>

      <Box sx={{ minWidth: 0, p: { xs: 1.5, sm: 2 }, borderRadius: '12px', bgcolor: 'background.default', border: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.75 }}>
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.primary' }}>
            HQ · Server Vault B2
          </Typography>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 500, color: successText }}>
            {t('landing.featuresSection.nfc.unlocked', 'Unlocked')}
          </Typography>
        </Box>
        <Box sx={{ pt: 1, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.75, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
          <Typography sx={bentoMonoSmSx}>NFC Tap · 38ms</Typography>
          <Typography sx={bentoMonoSmSx}>Badge #SF-8821</Typography>
        </Box>
      </Box>
    </BentoCard>
  )
}
