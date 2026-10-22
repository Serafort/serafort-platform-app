import React, { useState, useMemo } from 'react'
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Chip,
  IconButton,
  Button,
  TextField,
  InputAdornment,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  useTheme,
  alpha,
  Pagination,
  Stack,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Popover,
  Tooltip,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import DeleteIcon from '@mui/icons-material/Delete'
import SecurityIcon from '@mui/icons-material/Security'
import GroupIcon from '@mui/icons-material/Group'
import ShieldIcon from '@mui/icons-material/Shield'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useDebounce } from 'use-debounce'
import { toast } from 'react-toastify'
import Path from '../../screens/path'
import {
  AdminDataState,
  AdminPageHeader,
  AdminStatCard,
  AdminTableCard,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  AdminRowActionButton,
} from '../../../authentication-core/components/shared/admin'

import {
  useRoles,
  useDeleteRole,
  useDuplicateRole,
  useRoleStats,
} from '@auth/authorization-engine/hooks/useAdminQuery'
import { Role } from '@auth/authorization-engine/services/adminService'

export default function RoleList() {
  const { t } = useTranslation('common')
  const navigate = useNavigate()
  const theme = useTheme()
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch] = useDebounce(searchTerm, 500)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [permPopoverAnchor, setPermPopoverAnchor] = useState<null | HTMLElement>(null)
  const [popoverPermissions, setPopoverPermissions] = useState<unknown[]>([])
  const [popoverRoleName, setPopoverRoleName] = useState<string>('')

  const {
    data: rolesResponse,
    isLoading,
    isError,
    refetch,
  } = useRoles({ page, limit, search: debouncedSearch })
  const { data: statsResponse } = useRoleStats()
  const deleteRole = useDeleteRole()
  const duplicateRole = useDuplicateRole()

  const roles = useMemo(() => rolesResponse?.data?.data || [], [rolesResponse])
  const stats = statsResponse?.data
  const totalItems = useMemo(() => rolesResponse?.data?.meta?.total || 0, [rolesResponse])
  const totalPages = useMemo(() => Math.ceil(totalItems / limit), [totalItems, limit])

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, role: Role) => {
    setAnchorEl(event.currentTarget)
    setSelectedRole(role)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedRole(null)
  }

  const handleDeleteRole = () => {
    setAnchorEl(null)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedRole) return
    try {
      await deleteRole.mutateAsync(selectedRole.id)
      toast.success(t('auth.admin.successDelete'))
      setDeleteDialogOpen(false)
      setSelectedRole(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(message || t('auth.admin.errorDelete'))
    }
  }

  const handleDuplicateRole = async () => {
    if (!selectedRole) return
    handleMenuClose()
    try {
      const timestamp = new Date().getTime().toString().slice(-4)
      await duplicateRole.mutateAsync({
        role: selectedRole,
        newName: `${selectedRole.name} (${t('auth.common.copy')}) ${timestamp}`,
      })
      toast.success(t('auth.admin.successDuplicate'))
      setSelectedRole(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(message || t('auth.admin.errorDuplicate'))
    }
  }

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false)
    setSelectedRole(null)
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
      <AdminPageHeader
        icon={<SecurityIcon sx={{ fontSize: 28 }} />}
        title={t('auth.admin.roleListTitle')}
        description={t('auth.admin.roleListSubtitle')}
        actions={
          <Button
            variant='contained'
            startIcon={<AddIcon />}
            onClick={() => navigate(Path.roleDetail.replace(':id', 'new'))}
            sx={{
              bgcolor: 'var(--sf-color-primary, #0284C7)',
              color: '#FFFFFF',
              '&:hover': {
                bgcolor: 'var(--sf-color-primary-hover, #0369A1)',
              },
              textTransform: 'none',
              fontWeight: 700,
              minHeight: 44,
              px: 3,
              borderRadius: 'var(--sf-radius-md, 8px)',
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            {t('auth.admin.createRole', 'Create New Role')}
          </Button>
        }
      />

      {/* ── Stat Cards — same card anatomy as OrganizationProfile ─────────── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: 3,
          mb: 4,
        }}
      >
        <AdminStatCard
          label={t('auth.admin.totalRoles')}
          value={stats?.totalRoles ?? (isLoading ? undefined : totalItems)}
          icon={<SecurityIcon fontSize='small' />}
          tone='primary'
        />
        <AdminStatCard
          label={t('auth.admin.mappedPermissions')}
          value={stats?.totalPermissions}
          icon={<ShieldIcon fontSize='small' />}
          tone='success'
        />
        <AdminStatCard
          label={t('auth.admin.activeMemberships')}
          value={stats?.totalMemberships}
          icon={<GroupIcon fontSize='small' />}
          tone='info'
        />
      </Box>

      {/* ── Roles Table Card — shared AdminTableCard (16px, hairline divider) ─ */}
      <AdminTableCard>
        {/* Toolbar */}
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <TextField
            placeholder={t('auth.admin.searchRolesPlaceholder')}
            size='small'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{
              width: { xs: '100%', sm: 340 },
              '& .MuiOutlinedInput-root': { borderRadius: 'var(--sf-radius-md, 8px)' },
            }}
            slotProps={{
              htmlInput: { 'aria-label': t('auth.admin.searchRolesPlaceholder') },
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <SearchIcon sx={{ fontSize: 20, color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Stack direction='row' spacing={2} alignItems='center' sx={{ flexShrink: 0 }}>
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}
            >
              {totalItems} {t('auth.admin.results')}
            </Typography>
          </Stack>
        </Box>

        <Divider sx={{ opacity: 0.5 }} />

        {/* Table */}
        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <AdminTableHead>
              <TableRow>
                {[
                  t('auth.admin.colRoleName'),
                  t('auth.admin.colScope'),
                  t('auth.admin.colPermissions'),
                  t('auth.admin.colMembers'),
                  t('auth.admin.colLastUpdated'),
                ].map((col) => (
                  <AdminTableHeadCell key={col} sx={{ py: 2 }}>
                    {col}
                  </AdminTableHeadCell>
                ))}
                <AdminTableHeadCell align='right'>
                  {t('auth.admin.colActions')}
                </AdminTableHeadCell>
              </TableRow>
            </AdminTableHead>

            <TableBody>
              <AdminDataState
                asTableRow
                skeletonColumns={6}
                loading={isLoading}
                error={isError || undefined}
                onRetry={() => void refetch()}
                empty={roles.length === 0}
                emptyIcon={<ShieldIcon sx={{ fontSize: 32 }} />}
                emptyTitle={t('auth.admin.noRolesFound')}
                emptyDescription={t('auth.admin.noRolesHint')}
              >
                {roles.map((role) => (
                  <AdminTableRow
                    key={role.id}
                    clickable
                    onClick={() => navigate(Path.roleDetail.replace(':id', role.id.toString()))}
                    aria-label={t('auth.admin.editRoleNamed', {
                      name: role.name,
                      defaultValue: 'Edit {{name}}',
                    })}
                  >
                    {/* Role Name + Description */}
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 'var(--sf-radius-md, 10px)',
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            color: 'primary.main',
                            fontWeight: 800,
                            fontSize: '0.95rem',
                          }}
                        >
                          {role.name[0]}
                        </Avatar>
                        <Box>
                          <Stack direction='row' spacing={1} alignItems='center'>
                            <Typography
                              variant='body2'
                              sx={{ fontWeight: 700, color: 'text.primary' }}
                            >
                              {role.name}
                            </Typography>
                            {Boolean(
                              (role as { is_system?: boolean }).is_system ||
                                ['admin', 'super-admin', 'owner', 'system'].includes(
                                  role.name.toLowerCase(),
                                ),
                            ) && (
                              <Chip
                                label={t('auth.admin.systemRole', 'System')}
                                size='small'
                                sx={{
                                  height: 18,
                                  fontSize: '0.625rem',
                                  fontWeight: 800,
                                  bgcolor: 'action.selected',
                                  color: 'text.secondary',
                                  borderRadius: 'var(--sf-radius-xs, 4px)',
                                }}
                              />
                            )}
                          </Stack>
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{ display: 'block', fontWeight: 500, opacity: 0.8 }}
                          >
                            {role.description || t('auth.admin.noDescription')}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    {/* Scope Chip */}
                    <TableCell>
                      <Chip
                        label={
                          role.guard_name === 'api'
                            ? t('auth.admin.apiEngine')
                            : t('auth.admin.webPortal')
                        }
                        size='small'
                        variant='outlined'
                        sx={{
                          fontWeight: 800,
                          height: 22,
                          borderRadius: 'var(--sf-radius-sm, 6px)',
                          fontSize: '0.65rem',
                          textTransform: 'uppercase',
                          borderColor: alpha(
                            role.guard_name === 'api'
                              ? theme.palette.primary.main
                              : theme.palette.secondary.main,
                            0.3,
                          ),
                          color: role.guard_name === 'api' ? 'primary.main' : 'secondary.main',
                          bgcolor: alpha(
                            role.guard_name === 'api'
                              ? theme.palette.primary.main
                              : theme.palette.secondary.main,
                            0.04,
                          ),
                        }}
                      />
                    </TableCell>

                    {/* Permissions count */}
                    <TableCell
                      onClick={(e) => {
                        const perms = (role.permissions as unknown[]) || []
                        if (perms.length > 0) {
                          e.stopPropagation()
                          setPermPopoverAnchor(e.currentTarget)
                          setPopoverPermissions(perms)
                          setPopoverRoleName(role.name)
                        }
                      }}
                      sx={{
                        cursor: (role.permissions?.length || 0) > 0 ? 'pointer' : 'default',
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          fontWeight: 700,
                          color:
                            (role.permissions?.length || 0) > 0 ? 'primary.main' : 'text.primary',
                        }}
                      >
                        {role.permissions?.length || 0}
                      </Typography>
                      <Typography
                        variant='caption'
                        color='text.secondary'
                        sx={{ fontWeight: 600 }}
                      >
                        {t('auth.admin.definedActions', 'defined actions')}
                      </Typography>
                    </TableCell>

                    {/* Members count */}
                    <TableCell>
                      <Typography variant='body2' sx={{ fontWeight: 700 }}>
                        {role.users_count || 0}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                        {t('auth.admin.members')}
                      </Typography>
                    </TableCell>

                    {/* Last updated */}
                    <TableCell>
                      <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.secondary' }}>
                        {role.updated_at
                          ? new Date(role.updated_at).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : null}
                      </Typography>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align='right'>
                      <Stack direction='row' spacing={0.5} justifyContent='flex-end'>
                        <AdminRowActionButton
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMenuOpen(e, role)
                          }}
                          aria-label={t('auth.admin.moreOptionsNamed', {
                            name: role.name,
                            defaultValue: 'More options for {{name}}',
                          })}
                        >
                          <MoreVertIcon fontSize='small' />
                        </AdminRowActionButton>
                      </Stack>
                    </TableCell>
                  </AdminTableRow>
                ))}
              </AdminDataState>
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination footer */}
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
            {t('auth.admin.pageOf', { page, total: totalPages || 1 })}
          </Typography>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, value) => setPage(value)}
            color='primary'
            sx={{
              '& .MuiPaginationItem-root': {
                fontWeight: 700,
                borderRadius: 'var(--sf-radius-sm, 6px)',
                minWidth: 44,
                height: 44,
              },
            }}
          />
        </Box>
      </AdminTableCard>

      {/* ── Context Menu ──────────────────────────────────────────────────── */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            borderRadius: 'var(--sf-radius-lg, 12px)',
            boxShadow: 'var(--sf-shadow-lg)',
            minWidth: 180,
            mt: 1,
          },
        }}
      >
        <MenuItem
          onClick={() => {
            handleMenuClose()
            navigate(Path.roleDetail.replace(':id', selectedRole?.id.toString() || ''))
          }}
          sx={{ minHeight: 44 }}
        >
          <ListItemIcon>
            <SecurityIcon fontSize='small' />
          </ListItemIcon>
          {t('auth.admin.permissions')}
        </MenuItem>
        <MenuItem
          onClick={handleDuplicateRole}
          disabled={duplicateRole.isPending}
          sx={{ minHeight: 44 }}
        >
          <ListItemIcon>
            <ContentCopyIcon fontSize='small' />
          </ListItemIcon>
          {t('auth.common.duplicate')}
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        {Boolean(
          selectedRole &&
            ((selectedRole as { is_system?: boolean }).is_system ||
              ['admin', 'super-admin', 'owner', 'system'].includes(
                selectedRole.name.toLowerCase(),
              )),
        ) ? (
          <Tooltip
            title={t('auth.admin.systemRoleDeleteProtected', 'System roles cannot be deleted')}
          >
            <span>
              <MenuItem disabled sx={{ minHeight: 44, color: 'text.disabled' }}>
                <ListItemIcon>
                  <DeleteIcon fontSize='small' color='disabled' />
                </ListItemIcon>
                {t('auth.admin.deleteRole')}
              </MenuItem>
            </span>
          </Tooltip>
        ) : (
          <MenuItem onClick={handleDeleteRole} sx={{ color: 'error.main', minHeight: 44 }}>
            <ListItemIcon>
              <DeleteIcon fontSize='small' color='error' />
            </ListItemIcon>
            {t('auth.admin.deleteRole')}
          </MenuItem>
        )}
      </Menu>

      {/* Permissions Popover */}
      <Popover
        open={Boolean(permPopoverAnchor)}
        anchorEl={permPopoverAnchor}
        onClose={() => setPermPopoverAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        PaperProps={{
          sx: {
            p: 2,
            maxWidth: 360,
            borderRadius: 'var(--sf-radius-md, 8px)',
            boxShadow: 'var(--sf-shadow-popover, 0 10px 15px -3px rgba(15, 23, 42, 0.08))',
          },
        }}
      >
        <Typography variant='subtitle2' sx={{ fontWeight: 800, mb: 1.5 }}>
          {t('auth.admin.rolePermissionsTitle', 'Assigned Permissions: {{name}}', {
            name: popoverRoleName,
          })}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 0.5,
            maxHeight: 220,
            overflowY: 'auto',
          }}
        >
          {popoverPermissions.map((perm, idx) => {
            const label =
              typeof perm === 'string' ? perm : (perm as { name?: string }).name || String(idx)
            return (
              <Chip
                key={label + idx}
                label={label}
                size='small'
                variant='outlined'
                color='primary'
                sx={{
                  fontSize: '0.7rem',
                  height: 22,
                  fontFamily: 'monospace',
                  borderRadius: 'var(--sf-radius-sm, 6px)',
                }}
              />
            )
          })}
        </Box>
      </Popover>

      {/* ── Delete Confirmation Dialog ────────────────────────────────────── */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        maxWidth='xs'
        fullWidth
        PaperProps={{
          sx: { borderRadius: 'var(--sf-radius-lg, 16px)', p: 1, backgroundImage: 'none' },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.375rem', letterSpacing: '-0.02em' }}>
          {t('auth.admin.deleteRoleTitle')} &rdquo;{selectedRole?.name}&rdquo;?
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontWeight: 500 }}>
            {t('auth.admin.deleteRoleDesc')}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCancelDelete}
            sx={{
              minHeight: 44,
              borderRadius: 'var(--sf-radius-md, 8px)',
              fontWeight: 700,
              color: 'text.secondary',
              textTransform: 'none',
            }}
          >
            {t('auth.common.cancel')}
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color='error'
            variant='contained'
            disabled={deleteRole.isPending}
            sx={{
              minHeight: 44,
              fontWeight: 800,
              textTransform: 'none',
              borderRadius: 'var(--sf-radius-md, 8px)',
              px: 3,
              boxShadow: `0 4px 12px ${alpha(theme.palette.error.main, 0.4)}`,
            }}
          >
            {deleteRole.isPending ? t('auth.admin.deleting') : t('auth.admin.deleteRole')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
