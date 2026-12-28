import React, { useEffect } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box, Button, Typography, alpha, useTheme } from '@mui/material'
import { AppPaths } from '@serafort/shared-types'
import { brandTypography, themeConfig } from '@serafort/theme'
import {
  SERAFORT_PRICING_PLANS,
  SERAFORT_SECURITY_FAQS,
  SERAFORT_SECURITY_MATRIX,
} from '../data/landingCatalog'
import {
  DirectionalArrowIcon,
  LandingCtaBanner,
  LandingFaqAccordion,
  LandingPageHeader,
  LandingSection,
  LandingSurfaceCard,
  SecurityMatrixTable,
} from '../components/shared'

export const FeatureComparison: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const theme = useTheme()
  const activeSectionId = hash.replace(/^#/, '')

  useEffect(() => {
    if (!activeSectionId) return
    const target = document.getElementById(activeSectionId)
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [activeSectionId])

  const localizedFaqs = SERAFORT_SECURITY_FAQS.map((faq) => ({
    question: faq.questionKey ? t(faq.questionKey, faq.question) : faq.question,
    answer: faq.answerKey ? t(faq.answerKey, faq.answer) : faq.answer,
  }))

  return (
    <>
      <title>{t('landing.featuresScreen.seoTitle', `Security Matrix - ${themeConfig.templateName}`)}</title>
      <meta
        name='description'
        content={t(
          'landing.featuresScreen.seoDescription',
          `Compare ${themeConfig.templateName} capabilities across Developer, Growth, and Enterprise tiers.`,
        )}
      />

      <LandingPageHeader
        badge={t('landing.featuresScreen.badge', 'Security & Architecture Matrix')}
        tone='agent'
        title={t('landing.featuresScreen.title', 'Compare every zero-trust capability.')}
        subtitle={t(
          'landing.featuresScreen.subtitle',
          'Every tier runs on the same cryptographic policy graph—upgrade seamlessly from shared RLS pools to dedicated VPCs and physical Edge NFC.',
        )}
        actions={
          <>
            <Button
              variant='contained'
              color='primary'
              endIcon={<DirectionalArrowIcon sx={{ fontSize: 18 }} />}
              onClick={() => navigate(AppPaths.auth.signup)}
              sx={{ minHeight: 48, px: 3, borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}
            >
              {t('landing.hero.primaryCta', 'Start Free')}
            </Button>
            <Button
              variant='outlined'
              onClick={() => navigate(AppPaths.landing.pricing)}
              sx={{
                minHeight: 48,
                px: 3,
                borderRadius: '10px',
                borderColor: 'divider',
                color: 'text.primary',
                textTransform: 'none',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                },
              }}
            >
              {t('landing.featuresScreen.viewPricing', 'View Pricing')}
            </Button>
          </>
        }
      />

      {/* Summary Tier Cards (SSOT from SERAFORT_PRICING_PLANS) */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
          gap: { xs: 2, md: 3 },
          mb: 4,
        }}
      >
        {SERAFORT_PRICING_PLANS.map((plan) => (
          <LandingSurfaceCard key={plan.id} highlighted={plan.highlighted}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, mb: 1 }}>
              <Typography
                component='h2'
                sx={{
                  fontFamily: brandTypography.display.stack,
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                {t(plan.nameKey, plan.name)}
              </Typography>
              <Typography
                sx={{
                  fontFamily: brandTypography.mono.stack,
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: plan.highlighted ? 'primary.main' : 'text.secondary',
                }}
              >
                {plan.monthlyPrice === null
                  ? t(plan.customPriceKey || 'landing.pricingTeaser.enterprise.price', plan.customPriceLabel || 'Custom')
                  : `$${plan.monthlyPrice}/mo`}
              </Typography>
            </Box>
            <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.57 }}>
              {t(plan.summaryKey, plan.summary)}
            </Typography>
          </LandingSurfaceCard>
        ))}
      </Box>

      {/* Quick-Jump Capability Pill Bar */}
      <Box
        component='nav'
        aria-label={t('landing.featuresScreen.jumpNavLabel', 'Jump to capability section')}
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 2.5 }}
      >
        {SERAFORT_SECURITY_MATRIX.map((category) => {
          const isActive = activeSectionId === category.id
          return (
            <Box
              key={category.id}
              component={RouterLink}
              to={`${AppPaths.landing.features}#${category.id}`}
              aria-current={isActive ? 'location' : undefined}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 40,
                px: 1.75,
                borderRadius: '9999px',
                fontSize: '0.8125rem',
                fontWeight: isActive ? 600 : 500,
                textDecoration: 'none',
                border: 1,
                borderColor: isActive ? 'primary.main' : 'divider',
                bgcolor: isActive
                  ? alpha(theme.palette.primary.main, 0.14)
                  : alpha(theme.palette.background.paper, 0.75),
                color: isActive ? 'primary.main' : 'text.secondary',
                transition: 'border-color 120ms ease-out, color 120ms ease-out, background-color 120ms ease-out',
                '&:hover': {
                  borderColor: 'primary.main',
                  color: 'text.primary',
                },
              }}
            >
              {category.shortLabelKey ? t(category.shortLabelKey, category.shortLabel || category.title) : category.title}
            </Box>
          )
        })}
      </Box>

      <SecurityMatrixTable categories={SERAFORT_SECURITY_MATRIX} activeSectionId={activeSectionId} />

      <LandingSection bordered sx={{ mt: 6 }}>
        <LandingFaqAccordion
          title={t('landing.featuresScreen.faqTitle', 'Architecture & Security FAQ')}
          subtitle={t(
            'landing.featuresScreen.faqSubtitle',
            'How Serafort enforces isolation across data, AI agents, and physical space.',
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

export default FeatureComparison
