import React, { forwardRef } from 'react'
import { toneVars } from './tone'
import {
  Box,
  Card,
  IconButton,
  TableCell,
  TableHead,
  TableRow,
  alpha,
  type CardProps,
  type IconButtonProps,
  type SxProps,
  type TableCellProps,
  type TableHeadProps,
  type TableRowProps,
  type Theme,
} from '@mui/material'

const mergeSx = (
  base: SxProps<Theme>,
  extra?: SxProps<Theme>,
): SxProps<Theme> => [base, ...(Array.isArray(extra) ? extra : [extra])] as SxProps<Theme>

export type AdminTableCardProps = CardProps

export const AdminTableCard: React.FC<AdminTableCardProps> = ({ sx, children, ...props }) => (
  <Card
    variant='outlined'
    {...props}
    sx={mergeSx(
      {
        borderRadius: 'var(--sf-radius-lg, 12px)',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        boxShadow: 'var(--sf-shadow-sm, none)',
        overflow: 'hidden',
      },
      sx,
    )}
  >
    {children}
  </Card>
)

export type AdminTableHeadProps = TableHeadProps

export const AdminTableHead: React.FC<AdminTableHeadProps> = ({ sx, children, ...props }) => (
  <TableHead {...props} sx={sx}>
    {children}
  </TableHead>
)

export type AdminTableHeadCellProps = TableCellProps

export const AdminTableHeadCell: React.FC<AdminTableHeadCellProps> = ({ sx, children, ...props }) => (
  <TableCell
    {...props}
    sx={mergeSx(
      {
        fontFamily: 'var(--sf-font-sans, inherit)',
        fontSize: 'var(--sf-text-2xs, 0.6875rem)',
        fontWeight: 600,
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        color: 'text.secondary',
        borderColor: 'divider',
        whiteSpace: 'nowrap',
      },
      sx,
    )}
  >
    {children}
  </TableCell>
)

export interface AdminTableRowProps extends TableRowProps {
  clickable?: boolean
}

export const AdminTableRow: React.FC<AdminTableRowProps> = ({
  clickable = false,
  onClick,
  onKeyDown,
  sx,
  children,
  ...props
}) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTableRowElement>) => {
    onKeyDown?.(event)
    if (!clickable || !onClick || event.defaultPrevented) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onClick(event as unknown as React.MouseEvent<HTMLTableRowElement>)
    }
  }

  return (
    <TableRow
      hover
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={clickable && onClick ? 'button' : undefined}
      tabIndex={clickable && onClick ? 0 : undefined}
      {...props}
      sx={mergeSx(
        {
          transition: 'background-color var(--sf-duration-fast, 120ms) var(--sf-ease-standard, ease)',
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          '& > .MuiTableCell-root': { borderColor: 'divider' },
          '&:last-of-type > .MuiTableCell-root': { border: 0 },
          ...(clickable && {
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: (theme: Theme) =>
                `var(--sf-surface-sunken, ${theme.palette.action.hover})`,
            },
            '&:focus-visible': {
              outline: '2px solid var(--sf-cyan, currentColor)',
              outlineOffset: '-2px',
            },
          }),
        },
        sx,
      )}
    >
      {children}
    </TableRow>
  )
}

export interface AdminRowActionButtonProps extends Omit<IconButtonProps, 'color'> {
  color?: 'default' | 'primary' | 'error'
}

export const AdminRowActionButton = forwardRef<HTMLButtonElement, AdminRowActionButtonProps>(
  ({ color = 'default', sx, ...props }, ref) => (
    <IconButton
      ref={ref}
      {...props}
      sx={mergeSx(
        (theme: Theme) => {
          const swatch = color === 'default' ? theme.palette.text.secondary : theme.palette[color].main
          const hoverBg =
            color === 'default'
              ? alpha(theme.palette.text.primary, 0.05)
              : alpha(theme.palette[color].main, 0.08)
          return {
            width: 44,
            height: 44,
            borderRadius: 'var(--sf-radius-md, 8px)',
            color: swatch,
            '&:hover': { backgroundColor: hoverBg },
          }
        },
        sx,
      )}
    />
  ),
)
AdminRowActionButton.displayName = 'AdminRowActionButton'

export type AdminStatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

export interface AdminStatusBadgeProps {
  tone: AdminStatusTone
  label: React.ReactNode
  sx?: SxProps<Theme>
}

export const AdminStatusBadge: React.FC<AdminStatusBadgeProps> = ({ tone, label, sx }) => (
  <Box
    component='span'
    sx={mergeSx(
      (theme: Theme) => {
        const isNeutral = tone === 'neutral'
        const vars = isNeutral ? null : toneVars(theme, tone === 'info' ? 'primary' : tone)
        const main = isNeutral ? theme.palette.text.secondary : theme.palette[tone].main
        const textColor = vars ? vars.text : theme.palette.text.secondary
        return {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontFamily: 'var(--sf-font-mono, ui-monospace, monospace)',
          fontSize: 'var(--sf-text-xs, 0.75rem)',
          fontWeight: 500,
          lineHeight: 1,
          padding: '4px 10px',
          borderRadius: 'var(--sf-radius-full, 9999px)',
          border: '1px solid',
          borderColor: vars ? vars.border : 'var(--sf-border, currentColor)',
          backgroundColor: vars ? vars.bg : 'var(--sf-surface-sunken, transparent)',
          color: textColor,
          '& .dot': {
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: main,
            flex: 'none',
          },
        }
      },
      sx,
    )}
  >
    <Box component='span' className='dot' />
    {label}
  </Box>
)
