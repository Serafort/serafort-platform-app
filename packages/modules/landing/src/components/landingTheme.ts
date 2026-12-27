import { getContrastRatio, type Theme } from '@mui/material/styles'

const FALLBACK_AGENT_ACCENT = {
  dark: '#8B5CF6',
  light: '#7C3AED',
} as const

/**
 * Returns a high-contrast accent color for AI agent governance elements.
 *
 * In the default Serafort dark theme, `theme.palette.secondary.main` is brand
 * navy (`#032457`), identical to `background.paper`. When a tenant theme's
 * secondary color lacks sufficient contrast against `background.paper`, fall
 * back to the design system violet accent while honoring contrasting tenant
 * theme presets.
 */
export function getAgentAccent(theme: Theme): string {
  const candidate = theme.palette.secondary.main
  const paper = theme.palette.background.paper
  try {
    if (getContrastRatio(candidate, paper) >= 3) {
      return candidate
    }
  } catch {
    // Non-parseable CSS color token; fall back safely.
  }
  return theme.palette.mode === 'dark'
    ? FALLBACK_AGENT_ACCENT.dark
    : FALLBACK_AGENT_ACCENT.light
}

/**
 * Returns a mode-appropriate semantic text color with strong contrast on both
 * dark and light surfaces.
 */
export function getSemanticTextColor(
  theme: Theme,
  tone: 'success' | 'warning' | 'error' | 'primary',
): string {
  return theme.palette.mode === 'dark'
    ? theme.palette[tone].main
    : theme.palette[tone].dark
}
