import React from "react";
import { useTranslation } from "react-i18next";
import { Box, useTheme } from "@mui/material";
import { PreviewCard } from "./PreviewCard";
import { PreviewButton } from "./PreviewButton";
import { PreviewInput } from "./PreviewInput";
import { PreviewNavbar } from "./PreviewNavbar";
import type { EffectType, TenantThemeConfig } from "@serafort/theme";
import { EFFECT_TYPES } from "@serafort/theme";
import { AutoGrid, PanelHeader, SectionLabel, useSurfaceSx } from "../studioUi";

interface LivePreviewProps {
  theme: TenantThemeConfig;
}

export const LivePreview: React.FC<LivePreviewProps> = ({ theme }) => {
  const { t } = useTranslation();
  const muiTheme = useTheme();
  const surface = useSurfaceSx();
  const effects = theme.effects || ({} as any);
  const components = theme.components || ({} as any);
  const globalEffectType: EffectType = effects.globalType || "standard";
  const effectMeta = EFFECT_TYPES.find(
    (option) => option.value === globalEffectType,
  );
  const effectLabel = effectMeta
    ? t(`theme.effects.type.${effectMeta.value}`, effectMeta.label)
    : undefined;

  // The preview used to show a glass row and a neumorphic row side by side
  // whenever either config had `enabled` set, whatever the selected effect
  // actually was - so it advertised effects that were not applied and stayed
  // silent about the six it had no variant for. Each row now shows the plain
  // baseline next to whatever effect is genuinely active, and the effect side
  // is drawn from the same --effect-* variables the app paints with.
  const getEffectStyle = (
    componentKey: keyof typeof components,
  ): "standard" | "effect" => {
    const component = components[componentKey];
    const style =
      component?.style === "global"
        ? globalEffectType
        : component?.style || "standard";
    return style === "standard" ? "standard" : "effect";
  };

  const activeVariant: "standard" | "effect" =
    globalEffectType === "standard" ? "standard" : "effect";

  return (
    <Box sx={{ ...surface, p: 5 }}>
      <PanelHeader
        title={t("theme.preview.title", "Live preview")}
        description={t(
          "theme.preview.description",
          "Your tokens on real components, updating as you edit.",
        )}
      />

      {/* The stage sits on the tenant's own background so the components are
          judged against the surface they will actually live on. */}
      <Box
        sx={{
          backgroundColor:
            theme.tokens?.colors?.background?.value ||
            muiTheme.palette.background.default,
          border: `1px solid ${muiTheme.palette.divider}`,
          borderRadius: 1.5,
          p: 4,
          display: "flex",
          flexDirection: "column",
          gap: 7,
        }}
      >
        <Box>
          <SectionLabel>
            {t("theme.preview.section.navigation", "Navigation")}
          </SectionLabel>
          <PreviewNavbar
            effectStyle={getEffectStyle("navbar")}
            label={effectLabel}
          />
        </Box>

        <Box>
          <SectionLabel>
            {t("theme.preview.section.cards", "Cards")}
          </SectionLabel>
          {/* AutoGrid reflows on this stage's width rather than the browser
              viewport, so the preview stays honest inside the editor drawer. */}
          <AutoGrid min={150} gap={3}>
            <PreviewCard variant="standard" />
            <PreviewCard variant={activeVariant} label={effectLabel} />
          </AutoGrid>
        </Box>

        <AutoGrid min={220} gap={7}>
          <Box>
            <SectionLabel>
              {t("theme.preview.section.buttons", "Buttons")}
            </SectionLabel>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <PreviewButton effectStyle="standard" />
              <PreviewButton
                effectStyle={getEffectStyle("button")}
                label={effectLabel}
              />
            </Box>
          </Box>

          <Box>
            <SectionLabel>
              {t("theme.preview.section.inputs", "Inputs")}
            </SectionLabel>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <PreviewInput effectStyle="standard" />
              <PreviewInput
                effectStyle={getEffectStyle("input")}
                label={effectLabel}
              />
            </Box>
          </Box>
        </AutoGrid>
      </Box>
    </Box>
  );
};

export default LivePreview;
