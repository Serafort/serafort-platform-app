import React from 'react'
import { Chip, type ChipProps } from '@mui/material'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import BlockIcon from '@mui/icons-material/Block'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import type { ContainmentState, PolicyReceiptDecision } from '@serafort/shared-types'

export type PolicyStatusValue = PolicyReceiptDecision | ContainmentState

export interface PolicyStatusChipProps extends Omit<ChipProps, 'label' | 'color' | 'icon'> {
  status: PolicyStatusValue
  label?: string
}

const STATUS_META: Record<
  PolicyStatusValue,
  { color: ChipProps['color']; label: string; icon: React.ReactElement }
> = {
  NORMAL: { color: 'success', label: 'Normal', icon: <ShieldOutlinedIcon fontSize='small' /> },
  APPROVED: { color: 'success', label: 'Approved', icon: <CheckCircleOutlineIcon fontSize='small' /> },
  CONSUMED: { color: 'success', label: 'Consumed', icon: <CheckCircleOutlineIcon fontSize='small' /> },
  EXECUTED: { color: 'success', label: 'Executed', icon: <CheckCircleOutlineIcon fontSize='small' /> },
  PENDING: { color: 'warning', label: 'Pending', icon: <HourglassEmptyIcon fontSize='small' /> },
  EXPIRED: { color: 'default', label: 'Expired', icon: <HourglassEmptyIcon fontSize='small' /> },
  DENIED: { color: 'error', label: 'Denied', icon: <BlockIcon fontSize='small' /> },
  CONTAINED: { color: 'error', label: 'Contained', icon: <BlockIcon fontSize='small' /> },
  QUARANTINED: { color: 'error', label: 'Quarantined', icon: <BlockIcon fontSize='small' /> },
  KILL_SWITCH_ACTIVE: {
    color: 'error',
    label: 'Kill-switch active',
    icon: <BlockIcon fontSize='small' />,
  },
}

/**
 * Semantic status chip for shared `PolicyAndReceipt` decisions and containment states.
 */
export const PolicyStatusChip: React.FC<PolicyStatusChipProps> = ({
  status,
  label,
  size = 'small',
  variant = 'outlined',
  ...props
}) => {
  const meta = STATUS_META[status] ?? {
    color: 'default' as const,
    label: String(status),
    icon: <ShieldOutlinedIcon fontSize='small' />,
  }
  const text = label ?? meta.label
  return (
    <Chip
      size={size}
      variant={variant}
      color={meta.color}
      icon={meta.icon}
      label={text}
      aria-label={`Policy status: ${text}`}
      {...props}
    />
  )
}

export default PolicyStatusChip
