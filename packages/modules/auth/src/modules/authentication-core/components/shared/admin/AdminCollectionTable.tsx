import React from 'react'
import { Box, Table, TableBody, TableCell, TableContainer, Typography } from '@mui/material'
import {
  AdminDataState,
  AdminTableCard,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
} from '@serafort/layout'

export interface AdminColumn<T> {
  /** Stable key for the header cell. */
  key: string
  /** Already-translated column heading. */
  header: React.ReactNode
  render: (row: T) => React.ReactNode
  align?: 'left' | 'right' | 'center'
}

export interface AdminCollectionTableProps<T> {
  /** Already-translated accessible name of the table. */
  ariaLabel: string
  rows: T[]
  columns: AdminColumn<T>[]
  getRowId: (row: T) => string | number
  loading?: boolean
  error?: unknown
  onRetry?: () => void
  emptyIcon?: React.ReactNode
  emptyTitle: React.ReactNode
  emptyDescription?: React.ReactNode
  /** Shown under the table, e.g. "Showing 20 of 42". */
  footer?: React.ReactNode
}

/**
 * One table for the admin screens whose backend route is a plain list.
 *
 * Loading, error, empty and the rows are resolved in one place (`AdminDataState`), so a failed request can never
 * be mistaken for "there is nothing here", which is what the hand-rolled tables did when they dropped the error
 * branch. Each screen supplies its columns and what a row shows; nothing here knows what the rows are.
 */
export function AdminCollectionTable<T>({
  ariaLabel,
  rows,
  columns,
  getRowId,
  loading,
  error,
  onRetry,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  footer,
}: AdminCollectionTableProps<T>) {
  return (
    <AdminTableCard>
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table size='small' aria-label={ariaLabel}>
          <AdminTableHead>
            <AdminTableRow>
              {columns.map((column) => (
                <AdminTableHeadCell key={column.key} align={column.align}>
                  {column.header}
                </AdminTableHeadCell>
              ))}
            </AdminTableRow>
          </AdminTableHead>
          <TableBody>
            <AdminDataState
              asTableRow
              loading={loading}
              error={error}
              empty={!loading && !error && rows.length === 0}
              onRetry={onRetry}
              skeletonColumns={columns.length}
              emptyIcon={emptyIcon}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
            >
              {rows.map((row) => (
                <AdminTableRow key={getRowId(row)}>
                  {columns.map((column) => (
                    <TableCell key={column.key} align={column.align}>
                      {column.render(row)}
                    </TableCell>
                  ))}
                </AdminTableRow>
              ))}
            </AdminDataState>
          </TableBody>
        </Table>
      </TableContainer>
      {footer && (
        <Box sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant='caption' color='text.secondary'>
            {footer}
          </Typography>
        </Box>
      )}
    </AdminTableCard>
  )
}

export default AdminCollectionTable
