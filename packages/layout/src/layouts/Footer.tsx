import React from 'react'
import { Box, Link as MuiLink, Typography, alpha } from '@mui/material'
import { brandTypography, themeConfig } from '@serafort/theme'
import { AppPaths } from '@serafort/shared-types'
import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import SerafortLogo from '../assets/svg/Logo'

interface FooterColumnLink {
  key: string
  defaultLabel: string
  to: string
}

interface FooterColumn {
  headingKey: string
  defaultHeading: string
  links: FooterColumnLink[]
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    headingKey: 'footer.columns.product',
    defaultHeading: 'Product',
    links: [
      {
        key: 'footer.links.postgresRls',
        defaultLabel: 'PostgreSQL RLS',
        to: `${AppPaths.landing.features}#rls`,
      },
      {
        key: 'footer.links.mcpAgentGates',
        defaultLabel: 'MCP Agent Gates',
        to: `${AppPaths.landing.features}#mcp`,
      },
      {
        key: 'footer.links.passkeysSso',
        defaultLabel: 'Passkeys & SSO',
        to: `${AppPaths.landing.features}#identity`,
      },
      {
        key: 'footer.links.pricing',
        defaultLabel: 'Pricing',
        to: AppPaths.landing.pricing,
      },
    ],
  },
  {
    headingKey: 'footer.columns.company',
    defaultHeading: 'Company',
    links: [
      {
        key: 'footer.links.about',
        defaultLabel: 'About Serafort',
        to: AppPaths.landing.about,
      },
      {
        key: 'footer.links.contactSales',
        defaultLabel: 'Contact Sales',
        to: `${AppPaths.landing.contact}?topic=sales`,
      },
      {
        key: 'footer.links.trustSecurity',
        defaultLabel: 'Trust & Security',
        to: `${AppPaths.landing.features}#audit`,
      },
    ],
  },
  {
    headingKey: 'footer.columns.legal',
    defaultHeading: 'Legal',
    links: [
      {
        key: 'landing.privacyPolicy',
        defaultLabel: 'Privacy Policy',
        to: AppPaths.landing.privacyPolicy,
      },
      {
        key: 'landing.termsOfService',
        defaultLabel: 'Terms of Service',
        to: AppPaths.landing.termsOfService,
      },
      {
        key: 'footer.links.dpa',
        defaultLabel: 'Data Processing Addendum',
        to: AppPaths.landing.dpa,
      },
      {
        key: 'footer.links.soc2',
        defaultLabel: 'SOC 2 Report',
        to: `${AppPaths.landing.contact}?topic=soc2`,
      },
    ],
  },
]

export default function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <Box
      component='footer'
      sx={{
        width: '100%',
        borderTop: 1,
        borderColor: 'divider',
        bgcolor: (theme) => alpha(theme.palette.background.paper, 0.6),
      }}
    >
      <Box
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          py: { xs: 5, md: 8 },
          boxSizing: 'border-box',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(4, minmax(0, 1fr))',
            },
            gap: { xs: 3.5, sm: 4 },
          }}
        >
          {/* Column 1: Brand */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <Box
              component={RouterLink}
              to={AppPaths.landing.home}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                color: 'text.primary',
                alignSelf: 'flex-start',
              }}
            >
              <SerafortLogo
                variant='icon'
                style={{
                  height: 28,
                  width: 28,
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
                  color: 'text.primary',
                }}
              >
                {themeConfig.templateName}
              </Typography>
            </Box>

            <Typography
              variant='body2'
              sx={{
                color: 'text.secondary',
                lineHeight: 1.57,
              }}
            >
              {t('footer.tagline', {
                defaultValue:
                  'Identity & Zero-Trust Control Plane for Humans, AI Agents, and Physical Access.',
              })}
            </Typography>

            <Typography
              variant='caption'
              sx={{
                color: 'text.secondary',
                fontSize: '0.75rem',
                fontWeight: 500,
              }}
            >
              {t('footer.copyright', {
                year,
                name: themeConfig.templateName,
                defaultValue: '© {{year}} {{name}} Inc. All rights reserved.',
              })}
            </Typography>
          </Box>

          {/* Columns 2-4: Product, Company, Legal */}
          {FOOTER_COLUMNS.map((column) => (
            <Box
              key={column.headingKey}
              sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}
            >
              <Typography
                component='h4'
                sx={{
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  lineHeight: 1.43,
                  color: 'text.primary',
                  m: 0,
                }}
              >
                {t(column.headingKey, { defaultValue: column.defaultHeading })}
              </Typography>
              <Box
                component='ul'
                sx={{
                  listStyle: 'none',
                  m: 0,
                  p: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                {column.links.map((link) => (
                  <Box component='li' key={link.key}>
                    <MuiLink
                      component={RouterLink}
                      to={link.to}
                      underline='none'
                      sx={{
                        fontSize: '0.875rem',
                        lineHeight: 1.57,
                        color: 'text.secondary',
                        transition: 'color 120ms ease-out',
                        '&:hover': {
                          color: 'text.primary',
                        },
                      }}
                    >
                      {t(link.key, { defaultValue: link.defaultLabel })}
                    </MuiLink>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
