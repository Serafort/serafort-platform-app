import React, { useState, useMemo } from 'react'
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  FormLabel,
  Checkbox,
  Chip,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Select,
  Breadcrumbs,
  Link,
  Paper,
  Grid,
  Stack,
  Skeleton,
  Alert,
  alpha,
  useTheme,
} from '@mui/material'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import SecurityIcon from '@mui/icons-material/Security'
import RefreshIcon from '@mui/icons-material/Refresh'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import { useScopes } from '@auth/authorization-engine/hooks/useAdminQuery'
import type { AuthScope } from '@auth/authorization-engine/services/adminService'
import { Path } from '@auth/routes/path'

interface ScopesGroupItem {
  id: string
  label: string
  description: string
  category: string
}

const DEFAULT_SCOPES: ScopesGroupItem[] = [
  // User Directory
  {
    id: 'users:read',
    label: 'Read Users',
    description: 'View user profiles, directory entries, and statuses.',
    category: 'User Directory',
  },
  {
    id: 'users:write',
    label: 'Write Users',
    description: 'Create and update user accounts and organization memberships.',
    category: 'User Directory',
  },
  {
    id: 'users:invite',
    label: 'Invite Members',
    description: 'Send invitations and manage user onboarding workflows.',
    category: 'User Directory',
  },
  // Organizations & Teams
  {
    id: 'org:read',
    label: 'Read Organizations',
    description: 'View organization details, verified domains, and tenant branding.',
    category: 'Organizations',
  },
  {
    id: 'org:write',
    label: 'Manage Organizations',
    description: 'Update organization settings, custom domains, and SSO connections.',
    category: 'Organizations',
  },
  {
    id: 'billing:read',
    label: 'Read Billing',
    description: 'Access subscription tiers, payment methods, and invoices.',
    category: 'Organizations',
  },
  // Policy Engine & ABAC
  {
    id: 'policies:read',
    label: 'Read Policies',
    description: 'Inspect visual ABAC graph rules, nodes, and assignments.',
    category: 'Policy Engine',
  },
  {
    id: 'policies:write',
    label: 'Edit Policies',
    description: 'Author and modify fine-grained ABAC and RBAC policy graphs.',
    category: 'Policy Engine',
  },
  {
    id: 'policies:deploy',
    label: 'Deploy Policies',
    description: 'Compile and publish active policy models to enforcement PDP.',
    category: 'Policy Engine',
  },
  // Audit Logs & Security
  {
    id: 'audit:read',
    label: 'Read Audit Logs',
    description: 'Query and stream immutable compliance and security audit logs.',
    category: 'Audit & Security',
  },
  {
    id: 'tokens:manage',
    label: 'Manage Credentials',
    description: 'Issue, rotate, and revoke programmatic machine API tokens.',
    category: 'Audit & Security',
  },
]

export interface CreateAPITokenBasicInfoProps {
  isWizard?: boolean
  formData?: {
    name: string
    expiresIn: string
    abilities: string[]
  }
  onUpdate?: (updates: { name?: string; expiresIn?: string; abilities?: string[] }) => void
  onNext?: () => void
  onCancel?: () => void
}

const CreateAPITokenBasicInfo: React.FC<CreateAPITokenBasicInfoProps> = ({
  isWizard = false,
  formData,
  onUpdate,
  onNext,
  onCancel,
}) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()

  const prevState = location.state as {
    name?: string
    expiresIn?: string
    abilities?: string[]
  } | null
  const [localTokenName, setLocalTokenName] = useState(prevState?.name || '')
  const [localExpiration, setLocalExpiration] = useState(prevState?.expiresIn || '30 days')
  const [localSelectedScopes, setLocalSelectedScopes] = useState<string[]>(
    prevState?.abilities || [],
  )
  const [scopeSearch, setScopeSearch] = useState('')

  const tokenName = isWizard && formData ? formData.name : localTokenName
  const expiration = isWizard && formData ? formData.expiresIn : localExpiration
  const selectedScopes = isWizard && formData ? formData.abilities : localSelectedScopes

  // Fetch scopes from backend
  const {
    data: scopesResponse,
    isLoading: scopesLoading,
    isError: scopesError,
    refetch: refetchScopes,
  } = useScopes()

  const scopes = useMemo<ScopesGroupItem[]>(() => {
    const raw = Array.isArray(scopesResponse?.data) ? scopesResponse.data : []
    if (raw.length === 0) return DEFAULT_SCOPES

    return raw.map((s: AuthScope) => {
      let category = 'General'
      const lowerName = s.name.toLowerCase()
      if (lowerName.includes('user')) category = 'User Directory'
      else if (lowerName.includes('org') || lowerName.includes('billing')) category = 'Organizations'
      else if (lowerName.includes('polic') || lowerName.includes('rule')) category = 'Policy Engine'
      else if (lowerName.includes('audit') || lowerName.includes('token') || lowerName.includes('key'))
        category = 'Audit & Security'

      // Strip Latin dummy text if any slipped into backend seed
      let desc = s.description || ''
      if (desc.toLowerCase().includes('cotidie') || desc.toLowerCase().includes('cicuta')) {
        desc = `Grants permission to perform ${s.displayName || s.name} operations.`
      }

      return {
        id: s.name,
        label: s.displayName || s.name,
        description: desc || `Grants access to ${s.name}`,
        category,
      }
    })
  }, [scopesResponse])

  const categorizedScopes = useMemo(() => {
    const needle = scopeSearch.trim().toLowerCase()
    const filtered = needle
      ? scopes.filter(
          (s) =>
            s.label.toLowerCase().includes(needle) ||
            s.id.toLowerCase().includes(needle) ||
            s.description.toLowerCase().includes(needle),
        )
      : scopes

    const groups: Record<string, ScopesGroupItem[]> = {}
    filtered.forEach((s) => {
      const cat = s.category || 'General'
      if (!groups[cat]) groups[cat] = []
      groups[cat].push(s)
    })
    return groups
  }, [scopes, scopeSearch])

  const setTokenName = (val: string) => {
    if (isWizard && onUpdate) {
      onUpdate({ name: val })
    } else {
      setLocalTokenName(val)
    }
  }

  const setExpiration = (val: string) => {
    if (isWizard && onUpdate) {
      onUpdate({ expiresIn: val })
    } else {
      setLocalExpiration(val)
    }
  }

  const handleToggleScope = (id: string) => {
    const nextScopes = selectedScopes.includes(id)
      ? selectedScopes.filter((s) => s !== id)
      : [...selectedScopes, id]
    if (isWizard && onUpdate) {
      onUpdate({ abilities: nextScopes })
    } else {
      setLocalSelectedScopes(nextScopes)
    }
  }

  const applyPreset = (preset: 'readOnly' | 'admin' | 'cicd' | 'clear') => {
    let next: string[] = []
    if (preset === 'readOnly') {
      next = scopes.filter((s) => s.id.includes('read')).map((s) => s.id)
    } else if (preset === 'admin') {
      next = scopes.map((s) => s.id)
    } else if (preset === 'cicd') {
      next = scopes
        .filter((s) => s.id.includes('deploy') || s.id.includes('token') || s.id.includes('read'))
        .map((s) => s.id)
    } else if (preset === 'clear') {
      next = []
    }

    if (isWizard && onUpdate) {
      onUpdate({ abilities: next })
    } else {
      setLocalSelectedScopes(next)
    }
  }

  const handleNext = () => {
    if (isWizard && onNext) {
      onNext()
    } else {
      navigate(Path.apiTokens.createRestrictions, {
        state: { name: tokenName, expiresIn: expiration, abilities: selectedScopes },
      })
    }
  }

  const handleCancelClick = () => {
    if (isWizard && onCancel) {
      onCancel()
    } else {
      navigate(Path.apiTokens.dashboard)
    }
  }

  return (
    <Box sx={isWizard ? { width: '100%' } : { p: { xs: 2, md: 6 }, maxWidth: 900, mx: 'auto' }}>
      {/* Breadcrumbs (only in standalone mode) */}
      {!isWizard && (
        <>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize='small' sx={{ color: 'text.disabled' }} />}
            sx={{ mb: 4 }}
          >
            <Link
              underline='hover'
              color='text.secondary'
              onClick={() => navigate(Path.apiTokens.dashboard)}
              sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', fontWeight: 600 }}
            >
              {t('auth.api_tokens.title', 'API Tokens')}
            </Link>
            <Typography color='text.primary' sx={{ fontWeight: 800 }}>
              {t('auth.api_tokens.create_title', 'Create New Token')}
            </Typography>
          </Breadcrumbs>

          {/* Header */}
          <Box sx={{ mb: 5 }}>
            <Typography variant='h3' sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.027em' }}>
              {t('auth.api_tokens.create_header', 'Create API Token')}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ fontSize: '1.05rem' }}>
              {t(
                'auth.api_tokens.create_subheader',
                'Configure authentication and permissions for your integrations.',
              )}
            </Typography>
          </Box>

          {/* Stepper: Deterministic 3 Steps */}
          <Box sx={{ mb: 4 }}>
            <Stepper activeStep={0} alternativeLabel>
              <Step>
                <StepLabel>
                  <Typography sx={{ fontWeight: 700 }}>
                    {t('auth.api_tokens.step_basic', 'Configuration')}
                  </Typography>
                </StepLabel>
              </Step>
              <Step>
                <StepLabel>
                  <Typography sx={{ fontWeight: 600, color: 'text.disabled' }}>
                    {t('auth.api_tokens.step_restrictions', 'Network Restrictions')}
                  </Typography>
                </StepLabel>
              </Step>
              <Step>
                <StepLabel>
                  <Typography sx={{ fontWeight: 600, color: 'text.disabled' }}>
                    {t('auth.api_tokens.step_review', 'Token Secret')}
                  </Typography>
                </StepLabel>
              </Step>
            </Stepper>
          </Box>
        </>
      )}

      {/* Main Card */}
      <Card
        variant='outlined'
        sx={{
          borderRadius: 'var(--sf-radius-lg, 16px)',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 'none',
          overflow: 'visible',
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          <Grid container spacing={4}>
            {/* Left: Basic info */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack spacing={3}>
                <Box>
                  <FormLabel
                    sx={{
                      fontWeight: 800,
                      fontSize: '0.8125rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      mb: 1.5,
                      display: 'block',
                      color: 'text.primary',
                    }}
                  >
                    {t('auth.api_tokens.field_name', 'Token Name')}
                  </FormLabel>
                  <TextField
                    fullWidth
                    placeholder={
                      t('auth.api_tokens.name_placeholder', 'e.g. GitHub Actions Sync') || ''
                    }
                    value={tokenName}
                    onChange={(e) => setTokenName(e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 'var(--sf-radius-md, 8px)',
                        fontWeight: 600,
                        height: 52,
                      },
                    }}
                  />
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{ mt: 1, display: 'block' }}
                  >
                    {t(
                      'auth.api_tokens.name_help',
                      'A unique name to identify this token in your dashboard.',
                    )}
                  </Typography>
                </Box>

                <Box>
                  <FormLabel
                    sx={{
                      fontWeight: 800,
                      fontSize: '0.8125rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      mb: 1.5,
                      display: 'block',
                      color: 'text.primary',
                    }}
                  >
                    {t('auth.api_tokens.field_expiration', 'Expiration Interval')}
                  </FormLabel>
                  <Select
                    fullWidth
                    value={expiration}
                    onChange={(e) => setExpiration(e.target.value)}
                    sx={{ borderRadius: 'var(--sf-radius-md, 8px)', fontWeight: 600, height: 52 }}
                  >
                    <MenuItem value='7 days' sx={{ fontWeight: 600 }}>
                      {t('auth.api_tokens.exp_7d', '7 Days')}
                    </MenuItem>
                    <MenuItem value='30 days' sx={{ fontWeight: 600 }}>
                      {t('auth.api_tokens.exp_30d', '30 Days')}
                    </MenuItem>
                    <MenuItem value='90 days' sx={{ fontWeight: 600 }}>
                      {t('auth.api_tokens.exp_90d', '90 Days')}
                    </MenuItem>
                    <MenuItem value='365 days' sx={{ fontWeight: 600 }}>
                      {t('auth.api_tokens.exp_1y', '1 Year')}
                    </MenuItem>
                    <MenuItem value='never' sx={{ fontWeight: 600, color: 'error.main' }}>
                      {t('auth.api_tokens.exp_never', 'No Expiration')}
                    </MenuItem>
                  </Select>
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{ mt: 1, display: 'block' }}
                  >
                    {t('auth.api_tokens.exp_help', 'Shorter expiration is more secure.')}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            {/* Right: Scopes */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <SecurityIcon color='primary' sx={{ fontSize: 24 }} />
                  <Typography
                    variant='h6'
                    sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}
                  >
                    {t('auth.api_tokens.permissions_title', 'Access Scopes')}
                  </Typography>
                </Box>
                <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  {selectedScopes.length} {t('auth.common.selected', 'selected')}
                </Typography>
              </Box>

              {/* Quick Presets Accelerators */}
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip
                  label={t('auth.api_tokens.preset_read_only', 'Read-Only')}
                  size='small'
                  onClick={() => applyPreset('readOnly')}
                  clickable
                  variant='outlined'
                  sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)' }}
                />
                <Chip
                  label={t('auth.api_tokens.preset_admin', 'Admin Full-Access')}
                  size='small'
                  onClick={() => applyPreset('admin')}
                  clickable
                  variant='outlined'
                  color='primary'
                  sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)' }}
                />
                <Chip
                  label={t('auth.api_tokens.preset_cicd', 'CI/CD Automation')}
                  size='small'
                  onClick={() => applyPreset('cicd')}
                  clickable
                  variant='outlined'
                  sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)' }}
                />
                {selectedScopes.length > 0 && (
                  <Chip
                    label={t('auth.common.clearAll', 'Clear All')}
                    size='small'
                    onClick={() => applyPreset('clear')}
                    clickable
                    sx={{ fontWeight: 700, borderRadius: 'var(--sf-radius-sm, 6px)' }}
                  />
                )}
              </Box>

              {/* Search Filter Bar */}
              <TextField
                fullWidth
                size='small'
                placeholder={t('auth.api_tokens.filter_scopes', 'Filter scopes by name, description, or slug…')}
                value={scopeSearch}
                onChange={(e) => setScopeSearch(e.target.value)}
                sx={{
                  mb: 2.5,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 'var(--sf-radius-md, 8px)',
                    height: 44,
                    fontSize: '0.875rem',
                  },
                }}
              />

              {/* Scopes loading state */}
              {scopesLoading && (
                <Stack spacing={1.5}>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} variant='rounded' height={56} sx={{ borderRadius: 'var(--sf-radius-md, 8px)' }} />
                  ))}
                </Stack>
              )}

              {/* Scopes error state */}
              {scopesError && (
                <Alert
                  severity='error'
                  action={
                    <Button
                      startIcon={<RefreshIcon />}
                      color='inherit'
                      size='small'
                      onClick={() => refetchScopes()}
                      sx={{ fontWeight: 700, textTransform: 'none' }}
                    >
                      {t('auth.common.retry', 'Retry')}
                    </Button>
                  }
                  sx={{ borderRadius: 'var(--sf-radius-md, 8px)' }}
                >
                  {t('auth.api_tokens.scopes_load_error', 'Failed to load available scopes.')}
                </Alert>
              )}

              {/* Scopes list grouped by category */}
              {!scopesLoading && !scopesError && (
                <Box sx={{ maxHeight: 420, overflowY: 'auto', pr: 0.5 }}>
                  {Object.keys(categorizedScopes).length === 0 ? (
                    <Typography variant='body2' color='text.secondary' sx={{ py: 3, textAlign: 'center' }}>
                      {t('auth.api_tokens.no_scopes_matched', 'No scopes match your search.')}
                    </Typography>
                  ) : (
                    Object.entries(categorizedScopes).map(([category, items]) => (
                      <Box key={category} sx={{ mb: 3 }}>
                        <Typography
                          variant='caption'
                          sx={{
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.075em',
                            color: 'text.secondary',
                            display: 'block',
                            mb: 1.5,
                          }}
                        >
                          {category} ({items.length})
                        </Typography>
                        <Stack spacing={1.2}>
                          {items.map((scope) => {
                            const isSelected = selectedScopes.includes(scope.id)
                            return (
                              <Paper
                                key={scope.id}
                                variant='outlined'
                                component='div'
                                role='button'
                                aria-pressed={isSelected}
                                tabIndex={0}
                                onClick={() => handleToggleScope(scope.id)}
                                onKeyDown={(e) => {
                                  if (e.key === ' ' || e.key === 'Enter') {
                                    e.preventDefault()
                                    handleToggleScope(scope.id)
                                  }
                                }}
                                sx={{
                                  p: 1.75,
                                  borderRadius: 'var(--sf-radius-md, 8px)',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s ease-in-out',
                                  position: 'relative',
                                  overflow: 'hidden',
                                  border: '1.5px solid',
                                  borderColor: isSelected ? 'primary.main' : 'divider',
                                  bgcolor: isSelected
                                    ? alpha(theme.palette.primary.main, 0.04)
                                    : 'background.paper',
                                  '&:hover': {
                                    borderColor: isSelected ? 'primary.main' : 'primary.light',
                                    transform: 'translateX(2px)',
                                    bgcolor: isSelected
                                      ? alpha(theme.palette.primary.main, 0.08)
                                      : alpha(theme.palette.primary.main, 0.02),
                                  },
                                  '&:focus-visible': {
                                    outline: `2px solid ${theme.palette.primary.main}`,
                                    outlineOffset: 2,
                                  },
                                }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                                  <Checkbox
                                    checked={isSelected}
                                    size='small'
                                    tabIndex={-1}
                                    aria-hidden='true'
                                    sx={{ p: 0.25, mt: -0.25 }}
                                  />
                                  <Box sx={{ flex: 1 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
                                      <Typography variant='body2' sx={{ fontWeight: 800 }}>
                                        {scope.label}
                                      </Typography>
                                      <Chip
                                        label={scope.id}
                                        size='small'
                                        variant='outlined'
                                        sx={{
                                          fontFamily: 'var(--sf-font-mono, monospace)',
                                          fontSize: '0.65rem',
                                          height: 18,
                                          borderRadius: 'var(--sf-radius-sm, 4px)',
                                        }}
                                      />
                                    </Box>
                                    <Typography
                                      variant='caption'
                                      color='text.secondary'
                                      sx={{ fontWeight: 500, display: 'block', lineHeight: 1.4 }}
                                    >
                                      {scope.description}
                                    </Typography>
                                  </Box>
                                </Box>
                                {isSelected && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      right: 0,
                                      top: 0,
                                      bottom: 0,
                                      width: 4,
                                      bgcolor: 'primary.main',
                                    }}
                                  />
                                )}
                              </Paper>
                            )
                          })}
                        </Stack>
                      </Box>
                    ))
                  )}

                  {selectedScopes.length === 0 && (
                    <Typography
                      variant='caption'
                      color='error'
                      sx={{ mt: 1, display: 'block', fontWeight: 600 }}
                    >
                      {t('auth.api_tokens.scope_required', 'Select at least one scope to continue.')}
                    </Typography>
                  )}
                </Box>
              )}
            </Grid>
          </Grid>
        </CardContent>

        {/* Footer Actions */}
        <Box
          sx={{
            px: { xs: 3, md: 5 },
            py: 3,
            bgcolor: (t) => alpha(t.palette.action.hover, 0.4),
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid',
            borderColor: 'divider',
            borderBottomLeftRadius: 'var(--sf-radius-lg, 16px)',
            borderBottomRightRadius: 'var(--sf-radius-lg, 16px)',
          }}
        >
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(Path.apiTokens.dashboard)}
            sx={{
              minHeight: 44,
              fontWeight: 800,
              textTransform: 'none',
              color: 'text.secondary',
              '&:hover': { color: 'text.primary', bgcolor: 'transparent' },
            }}
          >
            {t('auth.common.cancel', 'Cancel')}
          </Button>

          <Button
            variant='contained'
            endIcon={<NavigateNextIcon />}
            onClick={handleNext}
            disabled={
              !tokenName.trim() || selectedScopes.length === 0 || scopesLoading || scopesError
            }
            sx={{
              px: 4,
              py: 1.2,
              minHeight: 48,
              borderRadius: 'var(--sf-radius-md, 8px)',
              fontWeight: 800,
              textTransform: 'none',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
              '&:hover': {
                bgcolor: 'primary.dark',
                boxShadow: `0 12px 28px ${alpha(theme.palette.primary.main, 0.4)}`,
              },
              '&.Mui-disabled': {
                bgcolor: 'action.disabledBackground',
                color: 'text.disabled',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: 'none',
              },
            }}
          >
            {t('auth.api_tokens.continue', 'Continue to Restrictions')}
          </Button>
        </Box>
      </Card>
    </Box>
  )
}

export default CreateAPITokenBasicInfo
