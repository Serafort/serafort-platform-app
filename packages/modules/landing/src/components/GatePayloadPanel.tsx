import React from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Typography, alpha, useTheme } from '@mui/material'
import FingerprintIcon from '@mui/icons-material/Fingerprint'
import { brandTypography } from '@serafort/theme'
import { getAgentAccent } from './landingTheme'

export const GatePayloadPanel: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)

  return (
    <>
      {/* Payload Panel */}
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
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {t('landing.hero.gate.agentIdentityLabel', 'Agent Identity')}
          </Typography>
          <Typography
            sx={{
              fontFamily: brandTypography.mono.stack,
              fontSize: '0.75rem',
              fontWeight: 500,
              color: agentAccent,
              wordBreak: 'break-all',
            }}
          >
            did:serafort:agent:finops-v2
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {t('landing.hero.gate.targetScopeLabel', 'Target Scope')}
          </Typography>
          <Typography
            sx={{
              fontFamily: brandTypography.mono.stack,
              fontSize: '0.75rem',
              fontWeight: 500,
              color: 'text.primary',
              wordBreak: 'break-all',
            }}
          >
            pg_rls://prod-ledger (org_acme_94f2)
          </Typography>
        </Box>

        <Box sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Typography
            variant='caption'
            sx={{ color: 'text.secondary', fontWeight: 500, display: 'block', mb: 0.5 }}
          >
            {t('landing.hero.gate.toolCallLabel', 'Requested MCP Tool Call')}
          </Typography>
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
            {'stripe.refund_invoice(invoice="in_98f2a", amount=420000)'}
          </Box>
        </Box>
      </Box>

      {/* WebAuthn Assertion Bar */}
        <Box
          sx={{
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: { xs: 1.25, sm: 2 },
            p: { xs: 1.5, sm: 2 },
            borderRadius: '12px',
            bgcolor: alpha(theme.palette.background.default, 0.55),
            border: 1,
            borderColor: 'divider',
            flexWrap: 'wrap',
          }}
        >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <FingerprintIcon sx={{ fontSize: 20, color: 'primary.main' }} aria-hidden='true' />
          <Box>
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'text.primary' }}>
              {t('landing.hero.gate.webauthnTitle', 'WebAuthn Assertion Required')}
            </Typography>
            <Typography
              sx={{
                fontFamily: brandTypography.mono.stack,
                fontSize: '0.75rem',
                color: 'text.secondary',
              }}
            >
              {t('landing.hero.gate.policyLabel', 'Policy: finops_high_value_gate')}
            </Typography>
          </Box>
        </Box>

        <Typography
          sx={{
            fontFamily: brandTypography.mono.stack,
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'text.secondary',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {t('landing.hero.gate.ttl', 'TTL 04:42')}
        </Typography>
      </Box>
    </>
  )
}

export default GatePayloadPanel
