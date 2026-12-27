import React from 'react'
import { InputAdornment, TextField } from '@mui/material'
import Search from '@mui/icons-material/Search'
import type { SxProps, Theme } from '@mui/material'

export interface AdminSearchFieldProps {
  value: string
  onChange: (value: string) => void
  /** Already-translated placeholder. */
  placeholder?: string
  /**
   * Already-translated accessible name.
   */
  ariaLabel: string
  fullWidth?: boolean
  sx?: SxProps<Theme>
  id?: string
}

const AdminSearchField: React.FC<AdminSearchFieldProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
  fullWidth = true,
  sx,
  id,
}) => {
  return (
    <TextField
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      inputProps={{ 'aria-label': ariaLabel }}
      fullWidth={fullWidth}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Search sx={{ color: 'text.secondary' }} />
            </InputAdornment>
          ),
          sx: {
            minHeight: 48,
            borderRadius: 2,
          },
        },
      }}
      sx={sx}
    />
  )
}

export default AdminSearchField
