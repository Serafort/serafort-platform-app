import React from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Link as MuiLink,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { AppPaths } from '@serafort/shared-types'
import { brandTypography } from '@serafort/theme'
import { LandingPageHeader } from './LandingPageHeader'
import { LandingSection } from './LandingSection'
import { LandingSurfaceCard } from './LandingSurfaceCard'

export interface LegalClause {
  title: string
  paragraphs: string[]
  bullets?: Array<{ label: string; text: string }>
}

export interface LegalDocumentLayoutProps {
  badge?: string
  title: string
  lastUpdated: string
  introduction: string
  clauses: LegalClause[]
  contactEmail: string
  contactHeading?: string
}

export const LegalDocumentLayout: React.FC<LegalDocumentLayoutProps> = ({
  badge,
  title,
  lastUpdated,
  introduction,
  clauses,
  contactEmail,
  contactHeading,
}) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const resolvedBadge = badge ?? t('landing.legal.defaultBadge', 'Legal & Compliance')
  const resolvedContactHeading =
    contactHeading ?? t('landing.legal.defaultContactHeading', 'Questions about this document?')

  return (
    <Box sx={{ maxWidth: 880, mx: 'auto', width: '100%' }}>
      <LandingPageHeader
        badge={resolvedBadge}
        tone='primary'
        title={title}
        meta={t('landing.legal.lastUpdated', 'Last Updated: {{date}}', { date: lastUpdated })}
        align='left'
      />

      <LandingSection sx={{ pt: 0 }}>
        <LandingSurfaceCard sx={{ mb: 4 }}>
          <Typography
            component='h2'
            sx={{
              fontFamily: brandTypography.display.stack,
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'text.primary',
              mb: 1,
            }}
          >
            {t('landing.legal.introductionHeading', 'Introduction')}
          </Typography>
          <Typography variant='body1' sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
            {introduction}
          </Typography>
        </LandingSurfaceCard>

        <Stack spacing={1.5} sx={{ mb: 5 }}>
          {clauses.map((clause, index) => (
            <Accordion
              key={clause.title}
              defaultExpanded={index === 0}
              elevation={0}
              disableGutters
              sx={{
                bgcolor: alpha(theme.palette.background.paper, 0.85),
                backdropFilter: 'blur(12px)',
                border: 1,
                borderColor: 'divider',
                borderRadius: '12px !important',
                overflow: 'hidden',
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: 'text.secondary' }} />}
                sx={{ minHeight: 56, px: { xs: 2, sm: 3 }, py: 1 }}
              >
                <Typography
                  sx={{
                    fontFamily: brandTypography.display.stack,
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: 'text.primary',
                  }}
                >
                  {clause.title}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2.5, sm: 3 }, pt: 0 }}>
                <Stack spacing={1.5}>
                  {clause.paragraphs.map((paragraph) => (
                    <Typography
                      key={paragraph}
                      variant='body2'
                      sx={{ color: 'text.secondary', lineHeight: 1.7 }}
                    >
                      {paragraph}
                    </Typography>
                  ))}
                  {clause.bullets && clause.bullets.length > 0 && (
                    <Box component='ul' sx={{ m: 0, ps: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {clause.bullets.map((bullet) => (
                        <Box component='li' key={bullet.label} sx={{ color: 'text.secondary' }}>
                          <Typography variant='body2' sx={{ lineHeight: 1.65 }}>
                            <Box component='strong' sx={{ color: 'text.primary' }}>
                              {bullet.label}:
                            </Box>{' '}
                            {bullet.text}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Stack>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>

        <LandingSurfaceCard
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: brandTypography.display.stack,
                fontSize: '1rem',
                fontWeight: 600,
                color: 'text.primary',
              }}
            >
              {resolvedContactHeading}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.25 }}>
              {t('landing.legal.reachTeamPrefix', 'Reach our legal and compliance team directly at')}{' '}
              <MuiLink
                href={`mailto:${contactEmail}`}
                underline='hover'
                sx={{ color: 'primary.main', fontWeight: 500, wordBreak: 'break-word' }}
              >
                {contactEmail}
              </MuiLink>
              .
            </Typography>
          </Box>
          <MuiLink
            component={RouterLink}
            to={AppPaths.landing.contact}
            underline='hover'
            sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'primary.main' }}
          >
            {t('landing.legal.contactFormLink', 'Contact Form')}
          </MuiLink>
        </LandingSurfaceCard>
      </LandingSection>
    </Box>
  )
}

export default LegalDocumentLayout
