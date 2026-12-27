import type { Theme } from '@mui/material'

/**
 * Semantic tone shared by admin screen primitives.
 */
export type AdminTone = 'primary' | 'success' | 'error' | 'warning' | 'info'
export type AuthTone = AdminTone

export const resolveToneColor = (theme: Theme, tone: AdminTone): string => theme.palette[tone].main

export const resolveToneDark = (theme: Theme, tone: AdminTone): string => theme.palette[tone].dark

export const isAuthTone = (value: unknown): value is AdminTone =>
  value === 'primary' ||
  value === 'success' ||
  value === 'error' ||
  value === 'warning' ||
  value === 'info'

/**
 * Brand-kit semantic CSS variables for a tone.
 */
export const toneVars = (
  theme: Theme,
  tone: AdminTone,
): { text: string; bg: string; border: string; dot: string } => {
  const key = tone === 'primary' ? 'info' : tone
  const main = theme.palette[tone].main
  return {
    text: `var(--sf-${key}-text, ${theme.palette[tone].dark})`,
    bg: `var(--sf-${key}-bg, ${main}1a)`,
    border: `var(--sf-${key}-border, ${main}59)`,
    dot: main,
  }
}
