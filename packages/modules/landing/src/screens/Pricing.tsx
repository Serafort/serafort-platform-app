import React, { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box, Link as MuiLink, ToggleButton, ToggleButtonGroup, Typography, alpha, useTheme } from '@mui/material'
import { AppPaths } from '@serafort/shared-types'
import { themeConfig } from '@serafort/theme'
import { SERAFORT_PRICING_FAQS } from '../data/landingCatalog'
import {
  DirectionalArrowIcon,
  LandingCtaBanner,
  LandingFaqAccordion,
  LandingPageHeader,
  LandingSection,
  PricingTierGrid,
} from '../components/shared'

export const Pricing: React.FC = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly')

  const handleBillingChange = (
    _event: React.MouseEvent<HTMLElement>,
    next: 'monthly' | 'annual' | null,
  ) => {
    if (next !== null) {
      setBillingCycle(next)
    }
  }

  const localizedFaqs = SERAFORT_PRICING_FAQS.map((faq) => ({
    question: faq.questionKey ? t(faq.questionKey, faq.question) : faq.question,
    answer: faq.answerKey ? t(faq.answerKey, faq.answer) : faq.answer,
  }))

  return (
    <>
      <title>{t('landing.pricingScreen.seoTitle', `Pricing - ${themeConfig.templateName}`)}</title>
      <meta
        name='description'
        content={t(
          'landing.pricingScreen.seoDescription',
          `Predictable zero-trust identity pricing for ${themeConfig.templateName}: Developer, Growth, and Enterprise tiers.`,
        )}
      />

      <LandingPageHeader
        badge={t('landing.pricingScreen.badge', 'Transparent Zero-Trust Pricing')}
        tone='primary'
        title={t('landing.pricingTeaser.title', 'Predictable zero-trust pricing.')}
        subtitle={t(
          'landing.pricingScreen.subtitle',
          'Start free with PostgreSQL RLS and Passkeys; scale to multi-region AI Agent governance and Edge NFC physical access.',
        )}
      />

      {/* Billing Cycle Toggle */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 5 }}>
        <ToggleButtonGroup
          value={billingCycle}
          exclusive
          onChange={handleBillingChange}
          aria-label={t('landing.pricingScreen.billingCycleLabel', 'Billing cycle')}
          sx={{
            maxWidth: '100%',
            bgcolor: alpha(theme.palette.background.paper, 0.85),
            border: 1,
            borderColor: 'divider',
            borderRadius: '9999px',
            p: 0.5,
            gap: 0.5,
            '& .MuiToggleButton-root': {
              border: 'none',
              borderRadius: '9999px',
              minHeight: 44,
              px: { xs: 2, sm: 3 },
              fontSize: '0.875rem',
              fontWeight: 500,
              textTransform: 'none',
              whiteSpace: 'nowrap',
              color: 'text.secondary',
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'primary.main',
                },
              },
            },
          }}
        >
          <ToggleButton value='monthly' aria-label={t('landing.pricingScreen.monthlyAria', 'Monthly billing')}>
            {t('landing.pricingScreen.monthly', 'Monthly')}
          </ToggleButton>
          <ToggleButton value='annual' aria-label={t('landing.pricingScreen.annualAria', 'Annual billing')}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
              <span>{t('landing.pricingScreen.annual', 'Annual')}</span>
              <Box
                component='span'
                sx={{
                  px: 1,
                  py: 0.2,
                  borderRadius: '9999px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  bgcolor:
                    billingCycle === 'annual'
                      ? alpha(theme.palette.primary.contrastText, 0.2)
                      : alpha(theme.palette.primary.main, 0.15),
                  color: billingCycle === 'annual' ? 'primary.contrastText' : 'primary.main',
                }}
              >
                {t('landing.pricingScreen.save20', 'Save 20%')}
              </Box>
            </Box>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Shared Pricing Tier Grid (same SSOT as Home) */}
      <PricingTierGrid variant='detailed' billingCycle={billingCycle} />

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <MuiLink
          component={RouterLink}
          to={AppPaths.landing.features}
          underline='none'
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            fontSize: '0.875rem',
            fontWeight: 500,
            color: 'primary.main',
            '&:hover': { color: 'primary.light' },
          }}
        >
          <Typography component='span' sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
            {t('landing.pricingTeaser.compareLink', 'Compare full security matrix')}
          </Typography>
          <DirectionalArrowIcon sx={{ fontSize: 18 }} />
        </MuiLink>
      </Box>

      <LandingSection bordered sx={{ mt: 6 }}>
        <LandingFaqAccordion
          title={t('landing.pricingScreen.faqTitle', 'Pricing & Licensing FAQ')}
          subtitle={t(
            'landing.pricingScreen.faqSubtitle',
            'Answers on tenant isolation, annual discounts, and enterprise VPC migrations.',
          )}
          items={localizedFaqs}
        />
      </LandingSection>

      <LandingSection sx={{ pt: 2 }}>
        <LandingCtaBanner />
      </LandingSection>
    </>
  )
}

export default Pricing
