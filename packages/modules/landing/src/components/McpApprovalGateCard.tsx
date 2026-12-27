import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Button, Typography, alpha, useTheme } from '@mui/material'
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import { brandTypography } from '@serafort/theme'
import { getAgentAccent, getSemanticTextColor } from './landingTheme'
import { GatePayloadPanel } from './GatePayloadPanel'

type GateStatus = 'pending' | 'approved' | 'denied'

export const McpApprovalGateCard: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)
  const [status, setStatus] = useState<GateStatus>('pending')

  const statusConfig = {
    pending: {
      label: t('landing.hero.gate.statusPending', 'Pending Passkey'),
      color: theme.palette.warning.main,
      textColor: getSemanticTextColor(theme, 'warning'),
    },
    approved: {
      label: t('landing.hero.gate.statusApproved', 'Passkey Approved'),
      color: theme.palette.success.main,
      textColor: getSemanticTextColor(theme, 'success'),
    },
    denied: {
      label: t('landing.hero.gate.statusDenied', 'Gate Denied'),
      color: theme.palette.error.main,
      textColor: getSemanticTextColor(theme, 'error'),
    },
  }[status]

  return (
    <Box
      sx={{
        position: 'relative',
        minWidth: 0,
        maxWidth: '100%',
        borderRadius: '16px',
        border: 1,
        borderColor: alpha(theme.palette.primary.main, 0.35),
        overflow: 'hidden',
      }}
    >
      <Box
        component='article'
        aria-label={t('landing.hero.gate.title', 'Live MCP Approval Gate')}
        sx={{
          minWidth: 0,
          maxWidth: '100%',
          overflow: 'hidden',
          boxSizing: 'border-box',
          p: { xs: 2, sm: 3 },
          borderRadius: '16px',
          bgcolor: alpha(theme.palette.background.paper, 0.95),
          backdropFilter: 'blur(12px)',
          border: 1,
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {/* Header */}
        <Box
          component='header'
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            pb: 2,
            borderBottom: 1,
            borderColor: 'divider',
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: alpha(agentAccent, 0.15),
                border: 1,
                borderColor: alpha(agentAccent, 0.4),
                color: agentAccent,
                flexShrink: 0,
              }}
            >
              <SmartToyOutlinedIcon sx={{ fontSize: 20 }} aria-hidden='true' />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component='h2'
                sx={{
                  fontFamily: brandTypography.display.stack,
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  lineHeight: 1.44,
                  letterSpacing: '-0.25px',
                  color: 'text.primary',
                }}
              >
                {t('landing.hero.gate.title', 'Live MCP Approval Gate')}
              </Typography>
              <Typography
                sx={{
                  fontFamily: brandTypography.mono.stack,
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  color: 'text.secondary',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {t('landing.hero.gate.requestMeta', 'req_mcp_01J9K8 · Tier 3 Privileged')}
              </Typography>
            </Box>
          </Box>

          <Box
            role='status'
            aria-live='polite'
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1.5,
              py: 0.5,
              borderRadius: '9999px',
              bgcolor: alpha(statusConfig.color, 0.15),
              border: 1,
              borderColor: alpha(statusConfig.color, 0.4),
              color: statusConfig.textColor,
              flexShrink: 0,
            }}
          >
            <Box
              component='span'
              aria-hidden='true'
              sx={{
                width: 6,
                height: 6,
                borderRadius: '9999px',
                bgcolor: statusConfig.color,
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
              {statusConfig.label}
            </Typography>
          </Box>
        </Box>

        <GatePayloadPanel />

        {/* Footer Actions */}
        <Box
          component='footer'
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: status === 'pending' ? 'flex-end' : 'flex-start',
            gap: 1.25,
            pt: 0.5,
          }}
        >
          {status === 'pending' ? (
            <>
              <Button
                variant='outlined'
                onClick={() => setStatus('denied')}
                sx={{
                  flex: { xs: '1 1 auto', sm: '0 0 auto' },
                  minHeight: 44,
                  px: 2,
                  borderRadius: '10px',
                  borderColor: 'divider',
                  color: 'text.secondary',
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: 'primary.main',
                    color: 'text.primary',
                  },
                }}
              >
                {t('landing.hero.gate.deny', 'Deny')}
              </Button>
              <Button
                variant='contained'
                startIcon={<KeyOutlinedIcon sx={{ fontSize: 18 }} />}
                onClick={() => setStatus('approved')}
                sx={{
                  flex: { xs: '1 1 auto', sm: '0 0 auto' },
                  minHeight: 44,
                  px: { xs: 2, sm: 3 },
                  borderRadius: '10px',
                  fontWeight: 600,
                  textTransform: 'none',
                  bgcolor: agentAccent,
                  color: theme.palette.getContrastText(agentAccent),
                  '&:hover': {
                    bgcolor: agentAccent,
                    opacity: 0.9,
                  },
                }}
              >
                {t('landing.hero.gate.approve', 'Approve with Passkey')}
              </Button>
            </>
          ) : (
            <Button
              variant='outlined'
              onClick={() => setStatus('pending')}
              sx={{
                flex: { xs: '1 1 auto', sm: '0 0 auto' },
                minHeight: 44,
                px: 2,
                borderRadius: '10px',
                borderColor: 'divider',
                color: 'text.secondary',
                textTransform: 'none',
                '&:hover': {
                  borderColor: 'primary.main',
                  color: 'text.primary',
                },
              }}
            >
              {t('landing.hero.gate.reset', 'Reset Simulation')}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default McpApprovalGateCard
