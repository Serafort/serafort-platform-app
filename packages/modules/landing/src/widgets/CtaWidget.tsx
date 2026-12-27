import React from 'react'
import { useTranslation } from 'react-i18next'
import { AppPaths } from '@serafort/shared-types'
import { LandingCtaBanner } from '../components/shared'

export const CtaWidget: React.FC = () => {
  const { t } = useTranslation()

  return (
    <LandingCtaBanner
      title={t('landing.cta.title', 'Ready to get started?')}
      subtitle={t(
        'landing.cta.subtitle',
        'Create your workspace and bring your team onto a single, secure identity platform.',
      )}
      primaryLabel={t('landing.cta.primary', 'Create an account')}
      secondaryLabel={t('landing.cta.secondary', 'See pricing')}
      primaryPath={AppPaths.auth.signup}
      secondaryPath={AppPaths.landing.pricing}
    />
  )
}

export default CtaWidget
