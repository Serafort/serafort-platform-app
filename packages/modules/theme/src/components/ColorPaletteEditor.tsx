import React, { useState } from "react";
import { useTranslation, Trans } from "react-i18next";
import {
  Box,
  Chip,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
} from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeIcon from "@mui/icons-material/DarkModeOutlined";
import type { ColorToken } from "@serafort/theme";
import { brandMeshGradient } from "@serafort/theme";
import { getWcagComplianceBadge } from "../services/aiThemePromptService";
import {
  AutoGrid,
  PanelHeader,
  SectionLabel,
  useSurfaceSx,
} from "./studioUi";

interface ColorPaletteEditorProps {
  colors: Record<string, ColorToken>;
  onChange: (colors: Record<string, ColorToken>) => void;
  /** Optional: knobs for the brand gradient recipes (`--gradient-brand-*`). */
  gradients?: { meshIntensity?: number };
  onGradientsChange?: (gradients: { meshIntensity?: number }) => void;
}

const colorLabels: Record<string, string> = {
  primary: "Primary",
  secondary: "Secondary",
  background: "Background",
  surface: "Surface",
  text: "Text",
  textMuted: "Text muted",
  border: "Border",
  success: "Success",
  warning: "Warning",
  error: "Error",
  info: "Info",
};

type PreviewMode = "light" | "dark";

const ColorSwatch = ({
  color,
  label,
  onColorChange,
  contrastTarget,
  /**
   * When set, this swatch edits `color[modeKey]` (falling back to
   * `color.value` for display when unset) instead of `color.value` directly -
   * see composeMuiTheme's resolveChromeColor, which reads `.light`/`.dark`
   * before `.value`.
   */
  modeKey,
  isFirst,
}: {
  color: ColorToken;
  label: string;
  onColorChange: (value: string) => void;
  contrastTarget?: string;
  modeKey?: PreviewMode;
  isFirst: boolean;
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const displayValue = (modeKey ? color[modeKey] : undefined) ?? color.value;
  const isInherited = Boolean(modeKey) && color[modeKey!] === undefined;
  const contrastBadge = contrastTarget
    ? getWcagComplianceBadge(displayValue, contrastTarget)
    : null;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 3,
        paddingInline: 4,
        paddingBlock: 3,
        borderBlockStart: isFirst
          ? "none"
          : `1px solid ${theme.palette.divider}`,
      }}
    >
      {/* The well is the picker: clicking anywhere on the color opens it. */}
      <Box
        component="label"
        title={t("theme.colors.pick", {
          label,
          defaultValue: "Pick {{label}}",
        })}
        sx={{
          position: "relative",
          inlineSize: 40,
          blockSize: 40,
          borderRadius: 1,
          border: `1px solid ${theme.palette.divider}`,
          flexShrink: 0,
          overflow: "hidden",
          cursor: "pointer",
          "&:hover": { borderColor: "primary.main" },
          "&:focus-within": {
            borderColor: "primary.main",
            boxShadow: `0 0 0 3px ${theme.palette.primary.main}26`,
          },
        }}
      >
        <Box
          sx={{ position: "absolute", inset: 0, backgroundColor: displayValue }}
        />
        <input
          type="color"
          value={displayValue}
          onChange={(e) => onColorChange(e.target.value)}
          aria-label={t("theme.colors.pick_for", {
            label,
            defaultValue: "Pick color for {{label}}",
          })}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            opacity: 0,
            cursor: "pointer",
          }}
        />
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {label}
        </Typography>
        {(contrastBadge || isInherited) && (
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              mt: 1,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            {contrastBadge && (
              <Chip
                size="small"
                label={contrastBadge.label}
                color={contrastBadge.color}
                variant="outlined"
                sx={{ blockSize: 20, fontSize: "0.6875rem" }}
              />
            )}
            {isInherited && (
              <Typography variant="caption" color="text.disabled">
                {t("theme.colors.inherits_light", "inherits light")}
              </Typography>
            )}
          </Box>
        )}
      </Box>

      <TextField
        size="small"
        value={displayValue}
        onChange={(e) => onColorChange(e.target.value)}
        placeholder="#000000"
        aria-label={t("theme.colors.hex_value", {
          label,
          defaultValue: "{{label}} hex value",
        })}
        sx={{ inlineSize: 108 }}
        slotProps={{
          input: { sx: { fontFamily: "monospace", fontSize: "0.8125rem" } },
        }}
      />
    </Box>
  );
};

export const ColorPaletteEditor: React.FC<ColorPaletteEditorProps> = ({
  colors,
  onChange,
  gradients,
  onGradientsChange,
}) => {
  // Which mode the chrome swatches (background/surface/text/textMuted/border)
  // are currently editing. Brand and semantic colors have no mode dimension -
  // a brand blue is a brand blue in both modes - so they ignore this toggle
  // and always edit `.value` directly.
  const [previewMode, setPreviewMode] = useState<PreviewMode>("light");
  const { t } = useTranslation();
  const surface = useSurfaceSx();
  const theme = useTheme();

  const colorLabel = (key: string) =>
    t(`theme.colors.label.${key}`, colorLabels[key] ?? key);

  const handleColorChange = (key: string, value: string) => {
    onChange({ ...colors, [key]: { ...colors[key], value } });
  };

  const handleChromeColorChange = (key: string, value: string) => {
    onChange({ ...colors, [key]: { ...colors[key], [previewMode]: value } });
  };

  const chromeContrastTarget =
    colors.background?.[previewMode] ?? colors.background?.value ?? "#f8fafc";

  const brandTarget = colors.background?.value || "#f8fafc";

  return (
    <Box>
      <PanelHeader
        title={t("theme.colors.title", "Color palette")}
        description={t(
          "theme.colors.description",
          "Brand and semantic colors are shared by both modes. Surface and text colors can differ.",
        )}
      />

      <Box sx={{ mb: 7 }}>
        <SectionLabel>{t("theme.colors.brand", "Brand")}</SectionLabel>
        <Box sx={{ ...surface, overflow: "hidden" }}>
          <ColorSwatch
            isFirst
            color={colors.primary || { value: "#6366f1" }}
            label={colorLabel("primary")}
            contrastTarget={brandTarget}
            onColorChange={(value) => handleColorChange("primary", value)}
          />
          <ColorSwatch
            isFirst={false}
            color={colors.secondary || { value: "#8b5cf6" }}
            label={colorLabel("secondary")}
            contrastTarget={brandTarget}
            onColorChange={(value) => handleColorChange("secondary", value)}
          />
        </Box>
      </Box>

      <Box sx={{ mb: 7 }}>
        <SectionLabel
          action={
            <ToggleButtonGroup
              size="small"
              exclusive
              value={previewMode}
              onChange={(_e, next: PreviewMode | null) => {
                if (next) setPreviewMode(next);
              }}
              aria-label={t(
                "theme.colors.mode_toggle_aria",
                "Mode being edited for surface and text colors",
              )}
              sx={{ "& .MuiToggleButton-root": { paddingInline: 2.5 } }}
            >
              <ToggleButton
                value="light"
                aria-label={t("theme.colors.light_mode", "Light mode")}
              >
                <LightModeIcon sx={{ fontSize: 16, mr: 1 }} />
                {t("theme.colors.light", "Light")}
              </ToggleButton>
              <ToggleButton
                value="dark"
                aria-label={t("theme.colors.dark_mode", "Dark mode")}
              >
                <DarkModeIcon sx={{ fontSize: 16, mr: 1 }} />
                {t("theme.colors.dark", "Dark")}
              </ToggleButton>
            </ToggleButtonGroup>
          }
        >
          {t("theme.colors.surface_text", "Surface & text")}
        </SectionLabel>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mb: 3, lineHeight: 1.5 }}
        >
          {t(
            "theme.colors.mode_fallback_note",
            "A swatch left unset for a mode falls back to its light value — set dark explicitly where the light one would not survive a dark screen.",
          )}
        </Typography>

        <AutoGrid min={260} gap={3}>
          <Box sx={{ ...surface, overflow: "hidden" }}>
            <ColorSwatch
              isFirst
              color={colors.background || { value: "#f8fafc" }}
              label={colorLabel("background")}
              modeKey={previewMode}
              onColorChange={(value) =>
                handleChromeColorChange("background", value)
              }
            />
            <ColorSwatch
              isFirst={false}
              color={colors.surface || { value: "#ffffff" }}
              label={colorLabel("surface")}
              modeKey={previewMode}
              onColorChange={(value) =>
                handleChromeColorChange("surface", value)
              }
            />
            <ColorSwatch
              isFirst={false}
              color={colors.border || { value: "#e2e8f0" }}
              label={colorLabel("border")}
              modeKey={previewMode}
              onColorChange={(value) => handleChromeColorChange("border", value)}
            />
          </Box>

          <Box sx={{ ...surface, overflow: "hidden" }}>
            <ColorSwatch
              isFirst
              color={colors.text || { value: "#0f172a" }}
              label={colorLabel("text")}
              modeKey={previewMode}
              contrastTarget={chromeContrastTarget}
              onColorChange={(value) => handleChromeColorChange("text", value)}
            />
            <ColorSwatch
              isFirst={false}
              color={colors.textMuted || { value: "#64748b" }}
              label={colorLabel("textMuted")}
              modeKey={previewMode}
              contrastTarget={chromeContrastTarget}
              onColorChange={(value) =>
                handleChromeColorChange("textMuted", value)
              }
            />
          </Box>
        </AutoGrid>
      </Box>

      <Box>
        <SectionLabel>{t("theme.colors.semantic", "Semantic")}</SectionLabel>
        <Box sx={{ ...surface, overflow: "hidden" }}>
          <ColorSwatch
            isFirst
            color={colors.success || { value: "#22c55e" }}
            label={colorLabel("success")}
            onColorChange={(value) => handleColorChange("success", value)}
          />
          <ColorSwatch
            isFirst={false}
            color={colors.warning || { value: "#f59e0b" }}
            label={colorLabel("warning")}
            onColorChange={(value) => handleColorChange("warning", value)}
          />
          <ColorSwatch
            isFirst={false}
            color={colors.error || { value: "#ef4444" }}
            label={colorLabel("error")}
            onColorChange={(value) => handleColorChange("error", value)}
          />
          <ColorSwatch
            isFirst={false}
            color={colors.info || { value: "#3b82f6" }}
            label={colorLabel("info")}
            onColorChange={(value) => handleColorChange("info", value)}
          />
        </Box>
      </Box>

      {onGradientsChange && (
        <Box sx={{ mt: 7 }}>
          <SectionLabel>
            {t("theme.colors.brand_gradient", "Brand gradient")}
          </SectionLabel>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mb: 3, lineHeight: 1.5 }}
          >
            <Trans
              i18nKey="theme.colors.brand_gradient_desc"
              defaults="A four-lobe mesh wash built from Primary and Secondary, published as <code>--gradient-brand-mesh</code>. Intensity scales every lobe’s opacity."
              components={{
                code: (
                  <Box component="code" sx={{ fontFamily: "monospace" }} />
                ),
              }}
            />
          </Typography>
          <Box sx={{ ...surface, overflow: "hidden" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 3,
                paddingInline: 4,
                paddingBlock: 3,
              }}
            >
              <Box
                aria-hidden
                sx={{
                  inlineSize: 96,
                  blockSize: 48,
                  flexShrink: 0,
                  borderRadius: 1,
                  border: `1px solid ${theme.palette.divider}`,
                  bgcolor: "background.paper",
                  backgroundImage: brandMeshGradient(
                    colors.primary?.value || "#047BFA",
                    colors.secondary?.value ||
                      colors.info?.value ||
                      colors.primary?.value ||
                      "#047BFA",
                    { intensity: gradients?.meshIntensity ?? 1 },
                  ),
                }}
              />
              <Typography
                variant="body2"
                sx={{ flex: 1, minWidth: 0, fontWeight: 500 }}
              >
                {t("theme.colors.mesh_intensity", "Mesh intensity")}
              </Typography>
              <TextField
                size="small"
                type="number"
                value={String(gradients?.meshIntensity ?? 1)}
                onChange={(e) => {
                  // Empty / non-numeric falls back to 1 rather than snapping the
                  // wash to nothing while the field is mid-edit.
                  const next = parseFloat(e.target.value);
                  onGradientsChange({
                    ...gradients,
                    meshIntensity: Number.isFinite(next) ? next : 1,
                  });
                }}
                slotProps={{
                  htmlInput: {
                    min: 0,
                    max: 2,
                    step: 0.1,
                    "aria-label": t(
                      "theme.colors.mesh_intensity",
                      "Mesh intensity",
                    ),
                  },
                  input: {
                    sx: { fontFamily: "monospace", fontSize: "0.8125rem" },
                  },
                }}
                sx={{ inlineSize: 104 }}
              />
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ColorPaletteEditor;
