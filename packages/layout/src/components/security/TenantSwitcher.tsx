import React from 'react'
import { FormControl, InputLabel, MenuItem, Select, type SelectChangeEvent } from '@mui/material'

export interface TenantOption {
  id: string
  name: string
  slug?: string
}

export interface TenantSwitcherProps {
  tenants: TenantOption[]
  activeTenantId: string
  /** Mandatory cache-clear hook invoked BEFORE `onSwitchTenant` to prevent cross-tenant leakage. */
  onClearCache: () => void | Promise<void>
  onSwitchTenant: (tenantId: string) => void | Promise<void>
  disabled?: boolean
  label?: string
  size?: 'small' | 'medium'
}

/**
 * Organization/tenant selector that guarantees cache clearing happens before switching context.
 */
export const TenantSwitcher: React.FC<TenantSwitcherProps> = ({
  tenants,
  activeTenantId,
  onClearCache,
  onSwitchTenant,
  disabled = false,
  label = 'Tenant',
  size = 'small',
}) => {
  const [switching, setSwitching] = React.useState(false)

  const handleChange = async (event: SelectChangeEvent<string>) => {
    const nextTenantId = event.target.value
    if (!nextTenantId || nextTenantId === activeTenantId) return
    setSwitching(true)
    try {
      await onClearCache()
      await onSwitchTenant(nextTenantId)
    } finally {
      setSwitching(false)
    }
  }

  return (
    <FormControl size={size} sx={{ minWidth: 160 }} disabled={disabled || switching}>
      <InputLabel id='tenant-switcher-label'>{label}</InputLabel>
      <Select
        labelId='tenant-switcher-label'
        value={activeTenantId}
        label={label}
        onChange={handleChange}
        inputProps={{ 'aria-label': label }}
      >
        {tenants.map((tenant) => (
          <MenuItem key={tenant.id} value={tenant.id}>
            {tenant.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}

export default TenantSwitcher
