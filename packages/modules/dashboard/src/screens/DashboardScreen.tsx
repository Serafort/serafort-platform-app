import React, { useEffect, useState, useCallback } from "react";
import { Alert, Box, Container, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { WidgetCanvas, CustomModeFab } from "@serafort/layout";
import { useLayoutEngineContext } from "@serafort/platform-core";
import { useAppStore, useAuthStore, type AppStore } from "@serafort/platform-store";
import { useShallow } from "zustand/shallow";
import { DEFAULT_DASHBOARD_GRID_LAYOUT } from "../widgets";
import {
  DndContext,
  DragEndEvent,
  pointerWithin,
  DragOverlay,
  DragStartEvent,
} from "@dnd-kit/core";
import { globalPluginRegistry } from "@serafort/platform-core";
import { dashboardService } from "@serafort/auth-contracts";

const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const { isCustomMode, toggleCustomMode } = useLayoutEngineContext();
  const { initializeLayout, resetLayout, transferWidget, moveWidget } =
    useAppStore(
      useShallow((state: AppStore) => ({
        initializeLayout: state.initializeLayout,
        resetLayout: state.resetLayout,
        transferWidget: state.transferWidget,
        moveWidget: state.moveWidget,
      })),
    );
  const { user } = useAuthStore();
  const activeOrgId =
    (user as { organizationId?: string; tenantId?: string } | null)
      ?.organizationId ||
    (user as { organizationId?: string; tenantId?: string } | null)?.tenantId ||
    undefined;
  const PAGE_ID = "dashboard";

  const [activeWidgetInfo, setActiveWidgetInfo] = useState<{
    id: string;
    widgetId?: string;
  } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadSavedLayout() {
      try {
        const response = await dashboardService.getLayout(PAGE_ID, activeOrgId);
        const savedLayout = response?.data?.layoutConfig;
        if (
          isMounted &&
          savedLayout &&
          Array.isArray(savedLayout.slots) &&
          savedLayout.slots.length > 0
        ) {
          // WidgetCanvas seeds the empty default layout on mount, which would
          // make initializeLayout (a no-op when a layout exists) drop the
          // saved one; resetLayout overwrites it.
          resetLayout(PAGE_ID, savedLayout);
          return;
        }
      } catch {
        // Use default layout on load error
      }
      if (isMounted) {
        resetLayout(PAGE_ID, DEFAULT_DASHBOARD_GRID_LAYOUT);
      }
    }

    loadSavedLayout();
    return () => {
      isMounted = false;
    };
  }, [activeOrgId, initializeLayout, resetLayout]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const data = event.active.data.current;
    setActiveWidgetInfo({
      id: String(event.active.id),
      widgetId: data?.widgetId,
    });
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveWidgetInfo(null);

      if (!over) {
        return;
      }

      const activeData = active.data.current;
      const overData = over.data.current;

      if (activeData && overData) {
        const fromLayout = activeData.layoutId;
        const fromSlot = activeData.slotId;
        const toLayout = overData.layoutId;
        const toSlot = overData.slotId;

        if (fromLayout === toLayout) {
          if (fromSlot !== toSlot) {
            moveWidget(fromLayout, fromSlot, toSlot);
          }
        } else {
          transferWidget(fromLayout, fromSlot, toLayout, toSlot);
        }

        // Persist updated layout to backend
        try {
          const store = useAppStore.getState();
          const currentLayout = store.layouts?.[PAGE_ID];
          if (currentLayout) {
            await dashboardService.saveLayout(
              PAGE_ID,
              {
                layoutConfig: currentLayout,
              },
              activeOrgId,
            );
            setSaveError(null);
          }
        } catch (err: unknown) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to save dashboard layout";
          setSaveError(message);
        }
      }
    },
    [activeOrgId, moveWidget, transferWidget],
  );

  return (
    <DndContext
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <Container maxWidth="xl" sx={{ pt: 4, pb: 12 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4">{t("dashboard.title")}</Typography>
          <Typography variant="body1" color="text.secondary">
            {t("dashboard.subtitle")}
          </Typography>
        </Box>

        {saveError && (
          <Alert
            severity="warning"
            onClose={() => setSaveError(null)}
            sx={{ mb: 3 }}
          >
            {saveError}
          </Alert>
        )}

        {isCustomMode && (
          <Alert severity="info" sx={{ mb: 3 }}>
            {t("dashboard.customModeHint")}
          </Alert>
        )}

        <WidgetCanvas
          pageId={PAGE_ID}
          mode={isCustomMode ? "custom" : "classic"}
          defaultLayout={DEFAULT_DASHBOARD_GRID_LAYOUT}
        />

        <CustomModeFab customMode={isCustomMode} onToggle={toggleCustomMode} />

        {/* AI Widget Studio Panel — optional plug-and-play drawer */}
        {(() => {
          const StudioPanel = globalPluginRegistry.getComponent(
            "WidgetStudioPanel"
          ) as React.ComponentType | undefined;
          return StudioPanel ? <StudioPanel /> : null;
        })()}
      </Container>
      <DragOverlay>
        {activeWidgetInfo ? (
          <Box
            sx={{
              p: 1.5,
              px: 2.5,
              bgcolor: "background.paper",
              borderRadius: 2,
              boxShadow: 6,
              border: (theme) => `2px solid ${theme.palette.primary.main}`,
              opacity: 0.9,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              cursor: "grabbing",
            }}
          >
            <Typography variant="subtitle2" fontWeight={600}>
              {activeWidgetInfo.widgetId || "Widget"}
            </Typography>
          </Box>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default DashboardScreen;
