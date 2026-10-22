import React from 'react'
import { Button, Stack } from '@mui/material'
import { useTranslation } from 'react-i18next'

export interface AdminPagerProps {
  /** Current page, 1-based. */
  page: number
  lastPage: number
  total: number
  onPageChange: (page: number) => void
}

/**
 * The footer line under an admin table: "N total" while everything fits on one page, previous / next once it
 * does not. Meant for `AdminCollectionTable`'s `footer`.
 */
export const AdminPager: React.FC<AdminPagerProps> = ({ page, lastPage, total, onPageChange }) => {
  const { t } = useTranslation()
  if (lastPage <= 1) return <>{t('admin.pager.total', '{{count}} total', { count: total })}</>
  return (
    <Stack direction='row' spacing={1} alignItems='center'>
      <Button size='small' disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        {t('admin.pager.previous', 'Previous')}
      </Button>
      <span>{t('admin.pager.pageOf', 'Page {{page}} of {{last}}', { page, last: lastPage })}</span>
      <Button size='small' disabled={page >= lastPage} onClick={() => onPageChange(page + 1)}>
        {t('admin.pager.next', 'Next')}
      </Button>
    </Stack>
  )
}

export default AdminPager
