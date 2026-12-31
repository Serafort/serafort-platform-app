import React from 'react'
import { AuthRouteConfig } from '@serafort/platform-core'
import Path from './../screens/path'
import { createAdminRoute } from '../../../routes/routeHelpers'
// --- Developer screens ---

const ApplicationDashboard = React.lazy(() => import('../screens/developer/ApplicationDashboard'))
const ApplicationDetailView = React.lazy(() => import('../screens/developer/ApplicationDetailView'))
const ModuleManagementDashboard = React.lazy(
  () => import('../screens/developer/ModuleManagementDashboard'),
)

const WebhookManagement = React.lazy(() => import('../screens/developer/WebhookManagement'))
// --- Montoring screens ---

const UnifiedAuthEventsConsole = React.lazy(
  () => import('../screens/monitoring/UnifiedAuthEventsConsole'),
)





const AlertTriageQueue = React.lazy(() => import('../screens/monitoring/AlertTriageQueue'))
const AnomalyDashboard = React.lazy(() => import('../screens/monitoring/AnomalyDashboard'))
const AdminSessionsOverview = React.lazy(
  () => import('../screens/monitoring/AdminSessionsOverview'),
)
const SecurityHealthCheck = React.lazy(() => import('../screens/monitoring/SecurityHealthCheck'))
const SystemHealthDashboard = React.lazy(
  () => import('../screens/monitoring/SystemHealthDashboard'),
)






const BrowserNotSupported = React.lazy(() => import('../screens/system/BrowserNotSupported'))
const CsrfErrorScreen = React.lazy(() => import('../screens/system/CsrfErrorScreen'))
const MaintenanceScreen = React.lazy(() => import('../screens/system/MaintenanceScreen'))

const Page401Unauthorized = React.lazy(() => import('../screens/system/Page401Unauthorized'))
const Page403Forbidden = React.lazy(() => import('../screens/system/Page403Forbidden'))
const Page429TooManyRequests = React.lazy(() => import('../screens/system/Page429TooManyRequests'))

export const platformClusterRouteConfig: AuthRouteConfig[] = [
  createAdminRoute(Path.developer.application, <ApplicationDashboard />),
  createAdminRoute(Path.developer.application_detail_view, <ApplicationDetailView />),
  createAdminRoute(
    Path.developer.module_management,
    <ModuleManagementDashboard />,
    'Module Management',
    { platformOnly: true },
  ),
  createAdminRoute(Path.developer.webhooks, <WebhookManagement />),
  createAdminRoute(Path.monitor.events, <UnifiedAuthEventsConsole initialTab={0} />),
  createAdminRoute(Path.monitor.real_time, <UnifiedAuthEventsConsole initialTab={1} />),
  createAdminRoute(Path.monitor.health, <SystemHealthDashboard />),
  createAdminRoute(Path.monitor.security_health, <SecurityHealthCheck />),
  createAdminRoute(Path.monitor.alerts, <AlertTriageQueue />),
  createAdminRoute(Path.monitor.anomalies, <AnomalyDashboard />),
  createAdminRoute(Path.monitor.sessions, <AdminSessionsOverview />),

  // --- System routes (public by design: pre-auth error / status screens) ---
  { path: Path.system.browserNotSupported, element: <BrowserNotSupported />, layout: 'noLayout' },
  { path: Path.system.csrfError, element: <CsrfErrorScreen />, layout: 'noLayout' },
  { path: Path.system.unauthorized401, element: <Page401Unauthorized />, layout: 'noLayout' },
  { path: Path.system.maintenance, element: <MaintenanceScreen />, layout: 'noLayout' },
  { path: Path.system.tooManyRequests429, element: <Page429TooManyRequests />, layout: 'noLayout' },
  { path: Path.system.forbidden403, element: <Page403Forbidden />, layout: 'noLayout' },]
