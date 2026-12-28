import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box, Button, Divider, List, ListItem, ListItemIcon, ListItemText, Typography, alpha, useTheme } from '@mui/material'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import { brandTypography } from '@serafort/theme'
import { SERAFORT_PRICING_PLANS, type LandingPricingPlan } from '../../data/landingCatalog'
import { getSemanticTextColor } from '../landingTheme'
import { LandingSurfaceCard } from './LandingSurfaceCard'

export interface PricingTierGridProps {
  variant?: 'teaser' | 'detailed'
  billingCycle?: 'monthly' | 'annual'
  plans?: readonly LandingPricingPlan[]
}

export const PricingTierGrid: React.FC<PricingTierGridProps> = ({
  variant = 'teaser',
  billingCycle = 'monthly',
  plans = SERAFORT_PRICING_PLANS,
}) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const theme = useTheme()
  const checkColor = getSemanticTextColor(theme, 'primary')

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
        gap: { xs: 2, md: 2.5, lg: 3 },
        alignItems: 'stretch',
      }}
    >
      {plans.map((tier) => {
        const activePrice =
          billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice
        const isCustom = activePrice === null

        return (
          <Box component='article' key={tier.id} sx={{ height: '100%', minWidth: 0 }}>
            <LandingSurfaceCard
              highlighted={tier.highlighted}
              interactive
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 3,
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Typography
                    component='h3'
                    sx={{
                      fontFamily: brandTypography.display.stack,
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      color: 'text.primary',
                    }}
                  >
                    {t(tier.nameKey, tier.name)}
                  </Typography>

                  {tier.highlighted && (
                    <Box
                      component='span'
                      sx={{
                        px: 1.25,
                        py: 0.25,
                        borderRadius: '9999px',
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        lineHeight: 1.33,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {t('landing.pricingTeaser.mostPopular', 'Most Popular')}
                    </Box>
                  )}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 0.75 }}>
                  <Typography
                    component='span'
                    sx={{
                      fontFamily: brandTypography.display.stack,
                      fontSize: '2.25rem',
                      fontWeight: 700,
                      lineHeight: 1.22,
                      letterSpacing: '-0.9px',
                      color: 'text.primary',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {isCustom
                      ? t(tier.customPriceKey || 'landing.pricingTeaser.enterprise.price', tier.customPriceLabel || 'Custom')
                      : `$${activePrice}`}
                  </Typography>
                  {!isCustom && (
                    <Typography
                      component='span'
                      sx={{
                        fontSize: '0.875rem',
                        fontWeight: 400,
                        color: 'text.secondary',
                      }}
                    >
                      {t('landing.pricingTeaser.perMonth', '/ month')}
                    </Typography>
                  )}
                </Box>

                {variant === 'detailed' && !isCustom && billingCycle === 'annual' && (activePrice ?? 0) > 0 && (
                  <Typography
                    sx={{
                      fontFamily: brandTypography.mono.stack,
                      fontSize: '0.75rem',
                      color: getSemanticTextColor(theme, 'success'),
                    }}
                  >
                    {t('landing.pricingScreen.billedAnnually', 'Billed annually · Save 20%')}
                  </Typography>
                )}

                <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.57 }}>
                  {t(tier.summaryKey, tier.summary)}
                </Typography>

                {variant === 'detailed' && (
                  <>
                    <Divider sx={{ my: 1 }} />
                    <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                      {tier.features.map((feature, idx) => (
                        <ListItem key={feature} disableGutters sx={{ py: 0.25, alignItems: 'flex-start' }}>
                          <ListItemIcon sx={{ minWidth: 28, mt: 0.25 }}>
                            <CheckCircleOutlinedIcon
                              sx={{ fontSize: 18, color: checkColor }}
                              aria-hidden='true'
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={tier.featureKeys[idx] ? t(tier.featureKeys[idx], feature) : feature}
                            slotProps={{
                              primary: {
                                sx: {
                                  fontSize: '0.875rem',
                                  lineHeight: 1.5,
                                  color: 'text.primary',
                                },
                              },
                            }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
              </Box>

              <Button
                fullWidth
                variant={tier.highlighted ? 'contained' : 'outlined'}
                color='primary'
                onClick={() => navigate(tier.targetPath)}
                sx={{
                  minHeight: 44,
                  px: 2,
                  borderRadius: '10px',
                  fontWeight: tier.highlighted ? 600 : 500,
                  textTransform: 'none',
                  ...(tier.highlighted
                    ? {}
                    : {
                        borderColor: 'divider',
                        color: 'text.primary',
                        '&:hover': {
                          borderColor: 'primary.main',
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                        },
                      }),
                }}
              >
                {t(tier.ctaKey, tier.ctaLabel)}
              </Button>
            </LandingSurfaceCard>
          </Box>
        )
      })}
    </Box>
  )
}

export default PricingTierGrid
