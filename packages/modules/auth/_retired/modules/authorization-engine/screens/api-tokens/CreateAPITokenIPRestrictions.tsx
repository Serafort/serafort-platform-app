import React, { useState } from 'react'
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  Divider,
  Stepper,
  Step,
  StepLabel,
  Breadcrumbs,
  Link,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  InputAdornment,
  Paper,
  Tooltip,
  Grid,
  alpha,
  useTheme,
  Alert,
} from '@mui/material'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import LanguageIcon from '@mui/icons-material/Language'
import InfoIcon from '@mui/icons-material/Info'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ShieldIcon from '@mui/icons-material/Shield'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useCreateToken } from '@auth/user-directory/hooks/useUserQuery'
import { Path } from '@auth/routes/path'
import { usePersistentForm } from '@serafort/platform-core'

export interface CreateAPITokenIPRestrictionsProps {
  isWizard?: boolean
  formData?: {
    name: string
    abilities: string[]
    expiresIn: string
    ipRestrictions?: string[]
  }
  onUpdate?: (updates: { ipRestrictions: string[] }) => void
  onBack?: () => void
  onSubmit?: (finalIpRestrictions?: string[]) => void
  isSubmitting?: boolean
}

interface CreateTokenState {
  name: string
  abilities: string[]
  expiresIn: string
  ipRestrictions?: string[]
}

const CreateAPITokenIPRestrictions: React.FC<CreateAPITokenIPRestrictionsProps> = ({
  isWizard = false,
  formData,
  onUpdate,
  onBack,
  onSubmit,
  isSubmitting = false,
}) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()

  // Use persistent form for draft resilience across reloads
  const { formData: persistedDraft, setFormData: setPersistedDraft } = usePersistentForm<{
    name: string
    expiresIn: string
    abilities: string[]
    ipRestrictions: string[]
  }>(
    'create_api_token_wizard',
    {
      name: '',
      expiresIn: '30 days',
      abilities: [],
      ipRestrictions: [],
    },
    async () => {},
  )

  // Use state from navigation, persisted storage, or fallback
  const state =
    isWizard && formData
      ? formData
      : (location.state as CreateTokenState) || (persistedDraft.name ? persistedDraft : {
          name: '',
          abilities: [],
          expiresIn: '30 days',
          ipRestrictions: [],
        })

  const [ipInput, setIpInput] = useState('')
  const [ipError, setIpError] = useState(false)
  const [localIpList, setLocalIpList] = useState<string[]>(
    isWizard && formData?.ipRestrictions
      ? formData.ipRestrictions
      : persistedDraft.ipRestrictions?.length
        ? persistedDraft.ipRestrictions
        : [],
  )

  const ipList = isWizard && formData?.ipRestrictions ? formData.ipRestrictions : localIpList

  const setIpList = (newList: string[]) => {
    if (isWizard && onUpdate) {
      onUpdate({ ipRestrictions: newList })
    } else {
      setLocalIpList(newList)
      setPersistedDraft((prev) => ({ ...prev, ipRestrictions: newList }))
    }
  }

  // Postel's Law: validate and normalize IPv4/IPv6 single IP or CIDR block
  const validateAndNormalizeIP = (ip: string): { valid: boolean; normalized: string } => {
    const trimmed = ip.trim().replace(/[^\d.a-fA-F:/]/g, '')
    const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(\/([0-9]|[1-2][0-9]|3[0-2]))?$/
    const ipv6Regex =
      /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}(\/([0-9]|[1-9][0-9]|1[0-1][0-9]|12[0-8]))?$/

    const ipv4Match = trimmed.match(ipv4Regex)
    if (ipv4Match) {
      const octets = [
        Number(ipv4Match[1]),
        Number(ipv4Match[2]),
        Number(ipv4Match[3]),
        Number(ipv4Match[4]),
      ]
      const allValid = octets.every((o) => o >= 0 && o <= 255)
      if (allValid) {
        return { valid: true, normalized: trimmed }
      }
      return { valid: false, normalized: trimmed }
    }

    if (ipv6Regex.test(trimmed)) {
      return { valid: true, normalized: trimmed }
    }
    return { valid: false, normalized: trimmed }
  }

  const handleAddIP = (overrideIp?: string) => {
    const raw = (overrideIp !== undefined ? overrideIp : ipInput).trim()
    if (!raw) return

    // Split by comma, space, semicolon, or newline for bulk pasting
    const parts = raw.split(/[\s,;]+/).filter(Boolean)
    const validNorms: string[] = []
    let hasError = false

    for (const part of parts) {
      const { valid, normalized } = validateAndNormalizeIP(part)
      if (!valid) {
        hasError = true
      } else if (!ipList.includes(normalized) && !validNorms.includes(normalized)) {
        validNorms.push(normalized)
      }
    }

    if (hasError && validNorms.length === 0) {
      setIpError(true)
      toast.error(
        t(
          'auth.api_tokens.invalid_ip_format',
          'Invalid IP address or CIDR notation (e.g. 192.168.1.1 or 10.0.0.0/24)',
        ),
      )
      return
    }

    if (validNorms.length > 0) {
      setIpList([...ipList, ...validNorms])
      setIpInput('')
      setIpError(false)
      toast.success(
        t('auth.api_tokens.ip_added_count', {
          count: validNorms.length,
          defaultValue: `Added ${validNorms.length} IP address(es) to allowlist.`,
        }),
      )
    }
  }

  const handleUseCurrentIP = () => {
    handleAddIP('127.0.0.1/32')
  }

  const handleInputChange = (val: string) => {
    setIpInput(val)
    if (ipError) setIpError(false)
  }

  const createTokenMutation = useCreateToken({
    onSuccess: (response: any, variables: any) => {
      navigate(Path.apiTokens.display.replace(':tokenId', String(response.data.id)), {
        state: {
          token: response.data.token,
          name: state?.name,
          ipRestrictions: variables.ipRestrictions,
        },
      })
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error
          ? error.message
          : t('auth.api_tokens.create_error', 'Failed to create token')
      toast.error(message)
    },
  })

  const handleRemoveIP = (ip: string) => {
    setIpList(ipList.filter((item) => item !== ip))
  }

  const onCreateToken = () => {
    if (isWizard && onSubmit) {
      onSubmit(ipList)
      return
    }
    if (state?.name) {
      createTokenMutation.mutate({
        name: state.name,
        expiresIn: state.expiresIn,
        abilities: state.abilities,
        ipRestrictions: ipList,
      })
    }
  }

  const onSkipRestrictions = () => {
    if (isWizard && onSubmit) {
      onSubmit([])
      return
    }
    if (state?.name) {
      createTokenMutation.mutate({
        name: state.name,
        expiresIn: state.expiresIn,
        abilities: state.abilities,
        ipRestrictions: [], // Explicitly skip
      })
    }
  }

  const handleBackClick = () => {
    if (isWizard && onBack) {
      onBack()
    } else {
      navigate(Path.apiTokens.createBasic, { state })
    }
  }

  const isPendingSubmit = isWizard ? isSubmitting : createTokenMutation.isPending

  return (
    <Box sx={isWizard ? { width: '100%' } : { p: { xs: 2, md: 6 }, maxWidth: 900, mx: 'auto' }}>
      {/* Standalone header / breadcrumbs / stepper */}
      {!isWizard && (
        <>
          {/* Breadcrumbs */}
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
              {t('auth.api_tokens.restrictions_header', 'Network Security')}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ fontSize: '1.05rem' }}>
              {t(
                'auth.api_tokens.restrictions_subheader',
                'Enhance security by restricting API calls to specific originating IP addresses.',
              )}
            </Typography>
          </Box>

          {/* Stepper: Deterministic 3 Steps */}
          <Box sx={{ mb: 4 }}>
            <Stepper activeStep={1} alternativeLabel>
              <Step completed>
                <StepLabel>
                  <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {t('auth.api_tokens.step_basic', 'Configuration')}
                  </Typography>
                </StepLabel>
              </Step>
              <Step>
                <StepLabel>
                  <Typography sx={{ fontWeight: 700, color: 'primary.main' }}>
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

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card
            variant='outlined'
            sx={{
              borderRadius: 'var(--sf-radius-lg, 16px)',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Box sx={{ mb: 4 }}>
                {/* Section header — canonical pattern */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                  <LanguageIcon color='primary' sx={{ fontSize: 24 }} />
                  <Typography
                    variant='h6'
                    sx={{
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {t('auth.api_tokens.ip_allowlist', 'IP Allowlist')}
                  </Typography>
                  <Tooltip
                    title={t(
                      'auth.api_tokens.ip_help',
                      'Support individual IPs (e.g. 1.2.3.4), CIDR blocks (e.g. 1.2.3.0/24), or comma-separated lists.',
                    )}
                    arrow
                  >
                    <IconButton
                      size='small'
                      aria-label={t('auth.api_tokens.ip_help_label', 'IP format info')}
                      sx={{
                        ml: 'auto',
                        color: 'primary.main',
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                      }}
                    >
                      <InfoIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                  {t(
                    'auth.api_tokens.ip_allowlist_desc',
                    'Requests from unauthorized IP addresses will be blocked. Leave empty for global access.',
                  )}
                </Typography>

                <Box sx={{ display: 'flex', gap: 1.5, mb: 1 }}>
                  <TextField
                    fullWidth
                    placeholder={t('auth.api_tokens.ip_placeholder', 'e.g. 192.168.1.1, 10.0.0.0/24')}
                    value={ipInput}
                    error={ipError}
                    helperText={ipError ? t('auth.api_tokens.invalid_ip_format') : ''}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddIP()}
                    slotProps={{
                      input: {
                        sx: { borderRadius: 'var(--sf-radius-md, 8px)', fontWeight: 600, height: 52 },
                        startAdornment: (
                          <InputAdornment position='start'>
                            <LanguageIcon
                              fontSize='small'
                              sx={{ color: ipError ? 'error.main' : 'text.disabled' }}
                            />
                          </InputAdornment>
                        ),
                      },
                      formHelperText: {
                        sx: { fontWeight: 600, ml: 0 },
                      },
                    }}
                  />
                  <Button
                    variant='outlined'
                    onClick={() => handleAddIP()}
                    disabled={!ipInput.trim()}
                    sx={{ minHeight: 44, borderRadius: 'var(--sf-radius-md, 8px)', px: 3, fontWeight: 800, textTransform: 'none' }}
                  >
                    {t('auth.common.add', 'Add')}
                  </Button>
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Button
                    size='small'
                    variant='text'
                    onClick={handleUseCurrentIP}
                    startIcon={<LanguageIcon fontSize='small' />}
                    sx={{ fontWeight: 700, textTransform: 'none', fontSize: '0.8rem', p: 0 }}
                  >
                    {t('auth.api_tokens.use_current_ip', 'Use current IP (127.0.0.1/32)')}
                  </Button>
                </Box>

                <Paper
                  variant='outlined'
                  sx={{
                    borderRadius: 'var(--sf-radius-md, 10px)',
                    minHeight: 160,
                    maxHeight: 300,
                    overflowY: 'auto',
                    bgcolor: alpha(theme.palette.action.hover, 0.3),
                    border: '1px dashed',
                    borderColor: 'divider',
                  }}
                >
                  {ipList.length === 0 ? (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 4,
                        height: '100%',
                        opacity: 0.6,
                      }}
                    >
                      <LanguageIcon
                        sx={{ fontSize: 48, color: 'text.disabled', mb: 1, transition: '0.3s' }}
                      />
                      <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 600 }}>
                        {t('auth.api_tokens.no_restrictions', 'No restrictions active')}
                      </Typography>
                    </Box>
                  ) : (
                    <List sx={{ p: 1 }}>
                      {ipList.map((ip, index) => (
                        <ListItem
                          key={ip}
                          sx={{
                            mb: index === ipList.length - 1 ? 0 : 1,
                            borderRadius: 'var(--sf-radius-md, 8px)',
                            bgcolor: 'background.paper',
                            boxShadow: 'none',
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          <ListItemText
                            primary={ip}
                            primaryTypographyProps={{ variant: 'body2', fontWeight: 700 }}
                          />
                          <ListItemSecondaryAction>
                            <IconButton
                              edge='end'
                              onClick={() => handleRemoveIP(ip)}
                              color='error'
                              aria-label={t('auth.common.remove', 'Remove')}
                              sx={{
                                '&:hover': {
                                  bgcolor: alpha(theme.palette.error.main, 0.1),
                                },
                              }}
                            >
                              <DeleteIcon fontSize='small' />
                            </IconButton>
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Paper>
              </Box>
            </CardContent>

            {/* Footer Action Bar */}
            <Box
              sx={{
                px: { xs: 3, md: 5 },
                py: 3,
                bgcolor: alpha(theme.palette.action.hover, 0.4),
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
                onClick={handleBackClick}
                sx={{
                  minHeight: 44,
                  fontWeight: 800,
                  textTransform: 'none',
                  color: 'text.secondary',
                  '&:hover': { color: 'text.primary', bgcolor: 'transparent' },
                }}
              >
                {t('auth.common.back', 'Change Details')}
              </Button>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant='text'
                  onClick={onSkipRestrictions}
                  disabled={isPendingSubmit || !state.name}
                  sx={{ minHeight: 44, fontWeight: 800, textTransform: 'none', color: 'text.primary' }}
                >
                  {t('auth.api_tokens.skip_restrictions', 'Skip for now')}
                </Button>
                <Button
                  variant='contained'
                  endIcon={<NavigateNextIcon />}
                  onClick={onCreateToken}
                  loading={isPendingSubmit}
                  disabled={!state.name}
                  sx={{
                    minHeight: 48,
                    px: 4,
                    py: 1.2,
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
                  {t('auth.api_tokens.generate_token', 'Generate API Token')}
                </Button>
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Side Panel — Security Tips */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Box
            sx={{
              p: 3,
              borderRadius: 'var(--sf-radius-lg, 12px)',
              bgcolor: alpha(theme.palette.warning.main, 0.05),
              border: '1px solid',
              borderColor: alpha(theme.palette.warning.main, 0.2),
              height: 'fit-content',
              position: 'sticky',
              top: 24,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <ShieldIcon sx={{ color: 'warning.dark' }} />
              <Typography variant='subtitle1' sx={{ fontWeight: 800, color: 'warning.dark' }}>
                {t('auth.api_tokens.security_warning_title', 'Security Best Practices')}
              </Typography>
            </Box>
            <Typography
              variant='body2'
              sx={{ color: 'warning.dark', lineHeight: 1.6, fontWeight: 500 }}
            >
              {t(
                'auth.api_tokens.security_warning_msg',
                'In production environments, we strongly recommend allowlisting the IP addresses of the servers that will be making requests. This prevents unauthorized access even if the token is leaked.',
              )}
            </Typography>
            <Divider sx={{ my: 2.5, opacity: 0.5 }} />
            <Typography
              variant='caption'
              sx={{
                color: 'warning.dark',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.075em',
                display: 'block',
                mb: 1,
              }}
            >
              {t('auth.api_tokens.quick_tip', 'Quick Tips:')}
            </Typography>
            <Box
              component='ul'
              sx={{
                m: 0,
                pl: 2,
                color: 'warning.dark',
                fontSize: '0.75rem',
                fontWeight: 500,
                '& li': { mb: 0.5 },
              }}
            >
              <li>{t('auth.api_tokens.tip_1', 'Use CIDR notation for subnet blocks')}</li>
              <li>{t('auth.api_tokens.tip_2', 'Always use HTTPS for your requests')}</li>
              <li>{t('auth.api_tokens.tip_3', 'Rotate your keys regularly')}</li>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}

export default CreateAPITokenIPRestrictions
