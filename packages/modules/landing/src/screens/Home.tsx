import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { WidgetCanvas, CustomModeFab } from '@serafort/layout'
import { useLayoutEngineContext } from '@serafort/platform-core'
import { useAppStore } from '@serafort/platform-store'
import { themeConfig } from '@serafort/theme'
import { DEFAULT_LANDING_GRID_LAYOUT, registerLandingWidgets } from '../widgets'

// Register landing widgets deterministically at module load (outside render)
registerLandingWidgets()

const PAGE_ID = 'landing'

export default function Home() {
  const { t } = useTranslation()
  const { isCustomMode, toggleCustomMode } = useLayoutEngineContext()
  const currentLayout = useAppStore((state) => state.layouts[PAGE_ID])
  const initializeLayout = useAppStore((state) => state.initializeLayout)
  const resetLayout = useAppStore((state) => state.resetLayout)

  useEffect(() => {
    if (!currentLayout) {
      initializeLayout(PAGE_ID, DEFAULT_LANDING_GRID_LAYOUT)
    } else if (currentLayout.id !== DEFAULT_LANDING_GRID_LAYOUT.id) {
      resetLayout(PAGE_ID, DEFAULT_LANDING_GRID_LAYOUT)
    }
  }, [currentLayout, initializeLayout, resetLayout])

  return (
    <>
      <title>
        {t('landing.seo.homeTitle', `${themeConfig.templateName} — One Identity Plane for Humans, AI Agents & Doors`)}
      </title>
      <meta
        name='description'
        content={t(
          'landing.seo.homeDescription',
          `Enforce hardware-bound PostgreSQL RLS isolation, phishing-resistant Passkeys, and human-in-the-loop MCP approval gates with ${themeConfig.templateName}.`,
        )}
      />
      <WidgetCanvas
        pageId={PAGE_ID}
        mode={isCustomMode ? 'custom' : 'classic'}
        defaultLayout={DEFAULT_LANDING_GRID_LAYOUT}
      />
      <CustomModeFab
        pageId={PAGE_ID}
        customMode={isCustomMode}
        onToggle={toggleCustomMode}
      />
    </>
  )
}
