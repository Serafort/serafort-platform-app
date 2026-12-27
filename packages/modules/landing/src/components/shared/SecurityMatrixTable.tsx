import React from 'react'
import { useTranslation } from 'react-i18next'
import {
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline'
import { brandTypography } from '@serafort/theme'
import type { MatrixValue, SecurityMatrixCategory } from '../../data/landingCatalog'
import { getSemanticTextColor } from '../landingTheme'
import { LandingSurfaceCard } from './LandingSurfaceCard'

export interface SecurityMatrixTableProps {
  categories: readonly SecurityMatrixCategory[]
  activeSectionId: string
}

export const SecurityMatrixTable: React.FC<SecurityMatrixTableProps> = ({
  categories,
  activeSectionId,
}) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const successColor = getSemanticTextColor(theme, 'success')

  const renderCell = (value: MatrixValue, emphasized = false) => {
    if (typeof value === 'boolean') {
      return value ? (
        <CheckCircleOutlinedIcon
          aria-label={t('landing.featuresScreen.matrix.included', 'Included')}
          sx={{ fontSize: 20, color: successColor }}
        />
      ) : (
        <RemoveCircleOutlineIcon
          aria-label={t('landing.featuresScreen.matrix.notIncluded', 'Not included')}
          sx={{ fontSize: 20, color: 'text.disabled' }}
        />
      )
    }

    return (
      <Chip
        label={value}
        size='small'
        variant='outlined'
        sx={{
          fontFamily: brandTypography.mono.stack,
          fontSize: '0.75rem',
          fontWeight: 500,
          borderColor: emphasized ? alpha(theme.palette.primary.main, 0.5) : 'divider',
          color: emphasized ? 'text.primary' : 'text.secondary',
          bgcolor: emphasized ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
        }}
      />
    )
  }

  return (
    <LandingSurfaceCard sx={{ p: 0, overflow: 'hidden', maxWidth: '100%' }}>
      <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
        <Table aria-label={t('landing.featuresScreen.matrix.ariaLabel', 'Serafort security capability comparison matrix')}>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: 600,
                  minWidth: { xs: 170, sm: 220, md: 260 },
                  position: { xs: 'sticky', md: 'static' },
                  insetInlineStart: 0,
                  zIndex: 2,
                  bgcolor: 'background.paper',
                }}
              >
                {t('landing.featuresScreen.matrix.capability', 'Capability')}
              </TableCell>
              <TableCell align='center' sx={{ fontWeight: 600, minWidth: { xs: 110, md: 140 } }}>
                {t('landing.pricingTeaser.developer.name', 'Developer')}
              </TableCell>
              <TableCell
                align='center'
                sx={{
                  fontWeight: 700,
                  minWidth: { xs: 115, md: 150 },
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: 'primary.main',
                }}
              >
                {t('landing.pricingTeaser.growth.name', 'Growth')}
              </TableCell>
              <TableCell align='center' sx={{ fontWeight: 600, minWidth: { xs: 115, md: 150 } }}>
                {t('landing.pricingTeaser.enterprise.name', 'Enterprise')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((category) => {
              const isActive = activeSectionId === category.id
              return (
                <React.Fragment key={category.id}>
                  <TableRow
                    id={category.id}
                    data-active={isActive ? 'true' : 'false'}
                    sx={{ scrollMarginTop: '96px' }}
                  >
                    <TableCell
                      colSpan={4}
                      sx={{
                        py: 1.25,
                        bgcolor: isActive
                          ? alpha(theme.palette.primary.main, 0.14)
                          : alpha(theme.palette.primary.main, 0.06),
                        borderBottom: 1,
                        borderColor: isActive ? 'primary.main' : 'divider',
                        borderInlineStart: isActive
                          ? `3px solid ${theme.palette.primary.main}`
                          : '3px solid transparent',
                        transition: 'background-color 180ms ease-out, border-color 180ms ease-out',
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: brandTypography.display.stack,
                          fontSize: '0.8125rem',
                          fontWeight: 700,
                          letterSpacing: '0.3px',
                          textTransform: 'uppercase',
                          color: 'primary.main',
                        }}
                      >
                        {category.titleKey ? t(category.titleKey, category.title) : category.title}
                      </Typography>
                    </TableCell>
                  </TableRow>
                  {category.rows.map((row) => (
                    <TableRow key={row.capability} hover>
                      <TableCell
                        sx={{
                          position: { xs: 'sticky', md: 'static' },
                          insetInlineStart: 0,
                          zIndex: 1,
                          bgcolor: 'background.paper',
                        }}
                      >
                        <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 500 }}>
                          {row.capabilityKey ? t(row.capabilityKey, row.capability) : row.capability}
                        </Typography>
                      </TableCell>
                      <TableCell align='center'>{renderCell(row.developer)}</TableCell>
                      <TableCell
                        align='center'
                        sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}
                      >
                        {renderCell(row.growth, true)}
                      </TableCell>
                      <TableCell align='center'>{renderCell(row.enterprise)}</TableCell>
                    </TableRow>
                  ))}
                </React.Fragment>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </LandingSurfaceCard>
  )
}

export default SecurityMatrixTable
