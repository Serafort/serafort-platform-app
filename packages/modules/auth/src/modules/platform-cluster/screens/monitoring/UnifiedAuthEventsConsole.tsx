import React, { useState, Suspense } from 'react'
import { Box, Tabs, Tab, CircularProgress, Container } from '@mui/material'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { AdminPageHeader } from '@auth/modules/authentication-core/components/shared/admin'
import Security from '@mui/icons-material/Security'

// Lazy load the two components
const AuthEventsMonitor = React.lazy(() => import('./AuthEventsMonitor'))
const RealTimeAuthEventsMonitor = React.lazy(() => import('./RealTimeAuthEventsMonitor'))

export default function UnifiedAuthEventsConsole() {
  const { t } = useTranslation('common')
  const [activeTab, setActiveTab] = useState(0)

  return (
    <Container
      maxWidth='xl'
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      sx={{ py: 4 }}
    >
      <AdminPageHeader
        icon={<Security />}
        title={t('auth.admin.eventsMonitor', 'Authentication Events Console')}
        description={t(
          'auth.admin.eventsMonitor_subtitle',
          'Comprehensive overview of authentication events, policy evaluations, and real-time actor tracking.',
        )}
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          aria-label='auth events tabs'
        >
          <Tab label={t('monitoring.events.historical', 'Historical Events')} />
          <Tab label={t('monitoring.events.liveStream', 'Live Stream')} />
        </Tabs>
      </Box>

      <Box sx={{ minHeight: 600, position: 'relative' }}>
        <Suspense
          fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
              <CircularProgress />
            </Box>
          }
        >
          <Box sx={{ display: activeTab === 0 ? 'block' : 'none' }}>
            <AuthEventsMonitor />
          </Box>
          <Box sx={{ display: activeTab === 1 ? 'block' : 'none' }}>
            <RealTimeAuthEventsMonitor />
          </Box>
        </Suspense>
      </Box>
    </Container>
  )
}
