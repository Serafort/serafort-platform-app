import React from 'react'
import { useTranslation } from 'react-i18next'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { brandTypography } from '@serafort/theme'
import type { LandingFaqItem } from '../../data/landingCatalog'

export interface LandingFaqAccordionProps {
  title?: string
  subtitle?: string
  items: readonly LandingFaqItem[]
}

export const LandingFaqAccordion: React.FC<LandingFaqAccordionProps> = ({
  title,
  subtitle,
  items,
}) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const resolvedTitle = title ?? t('landing.faq.defaultTitle', 'Frequently Asked Questions')

  return (
    <Box sx={{ maxWidth: 880, mx: 'auto', width: '100%' }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography
          component='h2'
          sx={{
            fontFamily: brandTypography.display.stack,
            fontSize: { xs: '1.5rem', md: '2rem' },
            lineHeight: 1.25,
            letterSpacing: '-0.5px',
            fontWeight: 700,
            color: 'text.primary',
            mb: 1,
          }}
        >
          {resolvedTitle}
        </Typography>
        {subtitle && (
          <Typography variant='body1' sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      <Stack spacing={1.5}>
        {items.map((faq, index) => (
          <Accordion
            key={faq.question}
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
              sx={{
                minHeight: 56,
                px: 3,
                py: 1,
              }}
            >
              <Typography
                sx={{
                  fontFamily: brandTypography.display.stack,
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                {faq.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 3, pb: 3, pt: 0 }}>
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.65 }}>
                {faq.answer}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </Box>
  )
}

export default LandingFaqAccordion
