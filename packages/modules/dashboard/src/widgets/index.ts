import type { GridLayout } from "@serafort/shared-types";

export { default as RecentOrders } from "./RecentOrders";
export { default as RevenueChart } from "./RevenueChart";
export { default as Weather } from "./Weather";
export { default as SplitPaneWidget } from "./SplitPaneWidget";
export { default as TabbedCanvasWidget } from "./TabbedCanvasWidget";
export { default as AiChat } from "./AiChat";
export { default as StatCard } from "./StatCard";
export { WidgetFallback, WidgetSkeleton } from "./WidgetFallback";

import { DASHBOARD_WIDGET_IDS } from "./widgetIds";
export { DASHBOARD_WIDGET_IDS, type DashboardWidgetId } from "./widgetIds";

export const DEFAULT_DASHBOARD_GRID_LAYOUT: GridLayout = {
  slots: ["slot-welcome", "slot-security", "slot-activity"],
  slotWidgets: {
    "slot-welcome": DASHBOARD_WIDGET_IDS.welcome,
    "slot-security": DASHBOARD_WIDGET_IDS.mySecurity,
    "slot-activity": DASHBOARD_WIDGET_IDS.myActivity,
  },
  slotSizes: {
    "slot-welcome": { span: 12, height: 200 },
    "slot-security": { span: 4, height: 280 },
    "slot-activity": { span: 8, height: 280 },
  },
};
