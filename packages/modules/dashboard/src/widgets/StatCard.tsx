import React from "react";
import { Box, Paper, Stack, Typography, Chip, Skeleton } from "@mui/material";
import TrendingUpRounded from "@mui/icons-material/TrendingUpRounded";
import TrendingDownRounded from "@mui/icons-material/TrendingDownRounded";
import TrendingFlatRounded from "@mui/icons-material/TrendingFlatRounded";
import VerifiedUserRounded from "@mui/icons-material/VerifiedUserRounded";
import PeopleRounded from "@mui/icons-material/PeopleRounded";
import { useTranslation } from "react-i18next";
import { useDashboardStats } from "../hooks/useDashboardData";

interface StatCardWidgetProps {
  label?: string;
  value?: string | number;
  trend?: "up" | "down" | "flat";
  trendValue?: string;
  icon?: "people" | "trending";
  color?: "primary" | "success" | "warning" | "error" | "info";
}

/**
 * StatCard / KPI Widget
 *
 * Displays an explicit metric when props are supplied (e.g., from AI Widget Studio),
 * or falls back to the caller's live session / MFA posture from `/api/v1/dashboard/stats`.
 */
const StatCardWidget: React.FC<StatCardWidgetProps> = ({
  label,
  value,
  trend,
  trendValue,
  color = "primary",
}) => {
  const { t } = useTranslation();
  const hasExplicitValue = value !== undefined && value !== null;
  const { data: stats, isLoading } = useDashboardStats();

  const displayLabel =
    label ??
    t("dashboard.widgets.statCard.defaultLabel", "Active Sessions");
  const displayValue = hasExplicitValue
    ? value
    : stats
      ? String(stats.activeSessions)
      : "—";

  const derivedTrend = trend ?? (stats?.mfaEnabled ? "up" : "flat");
  const derivedTrendLabel =
    trendValue ??
    (stats?.mfaEnabled
      ? t("dashboard.widgets.statCard.mfaProtected", "MFA Protected")
      : t("dashboard.widgets.statCard.mfaRecommended", "Enable MFA"));
  const showFooterHint = hasExplicitValue && trendValue !== undefined;

  const TrendIcon =
    derivedTrend === "up"
      ? TrendingUpRounded
      : derivedTrend === "down"
        ? TrendingDownRounded
        : TrendingFlatRounded;

  const trendColor =
    derivedTrend === "up"
      ? "success"
      : derivedTrend === "down"
        ? "error"
        : "default";

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        minHeight: 200,
        position: "relative",
        overflow: "hidden",
        transition: "box-shadow 0.2s ease",
        "&:hover": { boxShadow: 4 },
      }}
    >
      {/* Decorative gradient blob */}
      <Box
        sx={{
          position: "absolute",
          top: -24,
          right: -24,
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: (theme) =>
            `radial-gradient(circle, ${theme.palette[color].main}22 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {/* Icon + Label row */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Box>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>
            {displayLabel}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            background: (theme) =>
              `linear-gradient(135deg, ${theme.palette[color].main}cc, ${theme.palette[color].dark ?? theme.palette[color].main})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: (theme) => `0 4px 12px ${theme.palette[color].main}44`,
          }}
        >
          {hasExplicitValue ? (
            <PeopleRounded sx={{ color: "white", fontSize: 22 }} />
          ) : (
            <VerifiedUserRounded sx={{ color: "white", fontSize: 22 }} />
          )}
        </Box>
      </Stack>

      {/* Main value */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {!hasExplicitValue && isLoading ? (
          <Skeleton width={96} height={52} sx={{ mt: 1 }} />
        ) : (
          <Typography
            variant="h3"
            fontWeight={800}
            sx={{
              lineHeight: 1,
              mt: 1.5,
              background: (theme) =>
                `linear-gradient(135deg, ${theme.palette.text.primary}, ${theme.palette[color].main})`,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {displayValue}
          </Typography>
        )}
      </Box>

      {/* Trend / Posture badge */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
        <Chip
          icon={<TrendIcon sx={{ fontSize: "14px !important" }} />}
          label={derivedTrendLabel}
          size="small"
          color={trendColor as "success" | "error" | "default"}
          variant="outlined"
          sx={{ fontWeight: 700, fontSize: "0.7rem" }}
        />
        <Typography variant="caption" color="text.disabled">
          {showFooterHint
            ? "vs last period"
            : t(
                "dashboard.widgets.statCard.liveHint",
                "Live workspace posture",
              )}
        </Typography>
      </Stack>
    </Paper>
  );
};

export default StatCardWidget;
