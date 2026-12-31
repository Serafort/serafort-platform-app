import React from "react";
import type {
  CAPModule,
  NavItemConfig,
  SearchItemConfig,
} from "@serafort/shared-types";
import { dashboardRouteConfig } from "./routes/routes";
import { DashboardPath } from "./routes/path";
import { dashboardDictionaries, registerDictionary } from "./i18n/registry";
import { globalWidgetRegistry } from "@serafort/platform-core";
import { DASHBOARD_WIDGET_IDS } from "./widgets";

export { dashboardRouteConfig };
export { default as DashboardScreen } from "./screens/DashboardScreen";

const DASHBOARD_WIDGET_DESCRIPTORS = [
  { id: DASHBOARD_WIDGET_IDS.welcome, titleKey: "dashboard.widgets.welcome.title", Component: React.lazy(() => import("./widgets/Welcome")) },
  { id: DASHBOARD_WIDGET_IDS.mySecurity, titleKey: "dashboard.widgets.mySecurity.title", Component: React.lazy(() => import("./widgets/MySecurity")) },
  { id: DASHBOARD_WIDGET_IDS.myActivity, titleKey: "dashboard.widgets.myActivity.title", Component: React.lazy(() => import("./widgets/MyActivity")) },
  { id: DASHBOARD_WIDGET_IDS.tenantOverview, titleKey: "dashboard.widgets.tenantOverview.title", Component: React.lazy(() => import("./widgets/TenantOverview")) },
  { id: DASHBOARD_WIDGET_IDS.platformKpis, titleKey: "dashboard.widgets.platformKpis.title", Component: React.lazy(() => import("./widgets/PlatformKpis")) },
  { id: DASHBOARD_WIDGET_IDS.tenantGrowth, titleKey: "dashboard.widgets.tenantGrowth.title", Component: React.lazy(() => import("./widgets/TenantGrowth")) },
  { id: DASHBOARD_WIDGET_IDS.tenantGeography, titleKey: "dashboard.widgets.tenantGeography.title", Component: React.lazy(() => import("./widgets/TenantGeography")) },
  { id: DASHBOARD_WIDGET_IDS.topTenants, titleKey: "dashboard.widgets.topTenants.title", Component: React.lazy(() => import("./widgets/TopTenants")) },
  { id: DASHBOARD_WIDGET_IDS.revenueChart, titleKey: "dashboard.widgets.revenueChart.title", Component: React.lazy(() => import("./widgets/RevenueChart")) },
  { id: DASHBOARD_WIDGET_IDS.recentOrders, titleKey: "dashboard.widgets.recentOrders.title", Component: React.lazy(() => import("./widgets/RecentOrders")) },
  { id: DASHBOARD_WIDGET_IDS.weather, titleKey: "dashboard.widgets.weather.title", Component: React.lazy(() => import("./widgets/Weather")) },
  { id: DASHBOARD_WIDGET_IDS.splitPane, titleKey: "dashboard.widgets.splitPane.title", Component: React.lazy(() => import("./widgets/SplitPaneWidget")) },
  { id: DASHBOARD_WIDGET_IDS.tabbedCanvas, titleKey: "dashboard.widgets.tabbedCanvas.title", Component: React.lazy(() => import("./widgets/TabbedCanvasWidget")) },
  { id: DASHBOARD_WIDGET_IDS.statCard, titleKey: "dashboard.widgets.statCard.title", Component: React.lazy(() => import("./widgets/StatCard")) },
  { id: DASHBOARD_WIDGET_IDS.aiChat, titleKey: "dashboard.widgets.aiChat.title", Component: React.lazy(() => import("./widgets/AiChat")) },
];

// Deterministically and idempotently register dashboard widgets (replaces the
// broken runtime `typeof import.meta.glob === 'function'` guard — Vite's glob
// is a compile-time macro, never a runtime function on `import.meta`).
for (const descriptor of DASHBOARD_WIDGET_DESCRIPTORS) {
  if (!globalWidgetRegistry.get(descriptor.id)) {
    globalWidgetRegistry.register(descriptor);
  }
}

// I18n Registry & Dictionaries
export {
  dashboardDictionaries,
  registerDictionary,
  getMergedDictionary,
  getAvailableLocales,
  i18n,
  type Locale,
} from "./i18n/registry";

registerDictionary(dashboardDictionaries as any);

export const dashboardNavItems: Array<NavItemConfig> = [
  {
    id: "dashboard",
    label: "navigation.dashboard",
    icon: "tabler-dashboard",
    path: DashboardPath.dashboard,
    variant: ["vertical", "horizontal"],
    // Below every section marker's order (all start at 10) so Dashboard is
    // always the first item processed, landing in its own unlabeled leading
    // group instead of getting swept into whichever section happens to be
    // registered first - that group renders as a standalone top-level entry
    // rather than an option nested inside a dropdown/section.
    order: 1,
  },
];

export const dashboardSearchItems: Array<SearchItemConfig> = [
  {
    id: "search-dashboard",
    name: "Dashboard",
    url: DashboardPath.dashboard,
    icon: "tabler-dashboard",
    section: "Overview",
  },
];

export const DashboardModule: CAPModule = {
  id: "dashboard-module",
  version: "1.0.0",
  name: "Dashboard Module",
  description: "Multi-tenant dashboard builder with Swapy drag-and-drop",
  routes: dashboardRouteConfig as any,
  i18n: dashboardDictionaries,
  plugins: [],
  navItems: dashboardNavItems,
  searchItems: dashboardSearchItems,
};

export default DashboardModule;
