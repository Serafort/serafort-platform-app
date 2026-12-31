import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Switch,
  FormControlLabel,
  alpha,
  useTheme,
  Chip,
  Avatar,
  Stack,
  IconButton,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material'
import Save from '@mui/icons-material/Save'
import Security from '@mui/icons-material/Security'
import Language from '@mui/icons-material/Language'
import SwapHoriz from '@mui/icons-material/SwapHoriz'
import Fingerprint from '@mui/icons-material/Fingerprint'
import ArrowForward from '@mui/icons-material/ArrowForward'
import ArrowBack from '@mui/icons-material/ArrowBack'
import Add from '@mui/icons-material/Add'
import DeleteOutline from '@mui/icons-material/DeleteOutline'
import ContentCopy from '@mui/icons-material/ContentCopy'
import CloudDownload from '@mui/icons-material/CloudDownload'
import Explore from '@mui/icons-material/Explore'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-toastify'
import { useSAMLConfig, useUpdateSAMLConfig } from '../../hooks/useSAMLQuery'
import { useJWKSKeys } from '../../hooks/useJWKSQuery'
import { usePermissions } from '@serafort/platform-core'
import { Path } from '../../../../routes/path'
import { errorMessage } from '../../utils/errorMessage'
import { FeatureLockedState } from '../../components/FeatureLockedState'

const isUnentitled = (err: unknown): boolean => {
  if (!err) return false
  if (typeof err === 'object' && err !== null) {
    if ('status' in err && (err.status === 501 || err.status === 403)) return true
    if ('message' in err && typeof err.message === 'string') {
      const msg = err.message.toLowerCase()
      if (
        msg.includes('feature_not_entitled') ||
        msg.includes('not_entitled') ||
        msg.includes('not entitled') ||
        msg.includes('not enabled') ||
        msg.includes('could not be loaded')
      ) {
        return true
      }
    }
  }
  return false
}

export default function SAMLConfigDashboard() {
  const { t } = useTranslation()
  const theme = useTheme()
  const navigate = useNavigate()
  // 501 / 403 / unentitled = backend ships SAML dark or organization is not entitled; retrying can't help.
  const {
    data: configResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useSAMLConfig({
    retry: (failureCount, err) => !isUnentitled(err) && failureCount < 2,
  })
  const isFeatureDisabled = isUnentitled(error)
  const { isPlatformOwner } = usePermissions()
  const { data: jwksResponse, isLoading: isKeysLoading } = useJWKSKeys({
    enabled: isPlatformOwner,
  })
  const updateConfig = useUpdateSAMLConfig({
    onSuccess: () => {
      toast.info(t('auth.sso.config_saved', 'Configuration saved successfully'))
    },
    onError: (err: unknown) => {
      toast.error(errorMessage(err, t('auth.sso.save_failed', 'Failed to save configuration')), {})
    },
  })

  const [settings, setSettings] = useState({
    enabled: true,
    entityId: '',
    acsUrl: '',
    sloUrl: '',
    ssoUrl: '',
    nameIdFormat: 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress',
    wantAssertionsSigned: true,
    wantResponseSigned: false,
    certificate: '',
    attributeMapping: {} as Record<string, string>,
  })

  const [newMapping, setNewMapping] = useState({ saml: '', internal: '' })

  useEffect(() => {
    if (configResponse?.data) {
      const cfg = configResponse.data
      setSettings({
        enabled: cfg.enabled ?? true,
        entityId: cfg.entityId ?? '',
        acsUrl: cfg.acsUrl ?? '',
        sloUrl: cfg.sloUrl ?? '',
        ssoUrl: cfg.ssoUrl ?? '',
        nameIdFormat: cfg.nameIdFormat ?? 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress',
        wantAssertionsSigned: cfg.wantAssertionsSigned ?? true,
        wantResponseSigned: cfg.wantResponseSigned ?? false,
        certificate: cfg.certificate ?? '',
        attributeMapping: cfg.attributeMapping ?? {},
      })
    }
  }, [configResponse])

  const handleSave = () => {
    updateConfig.mutate(settings)
  }

  const handleAddMapping = () => {
    if (!newMapping.saml || !newMapping.internal) return
    setSettings((prev) => ({
      ...prev,
      attributeMapping: {
        ...prev.attributeMapping,
        [newMapping.saml]: newMapping.internal,
      },
    }))
    setNewMapping({ saml: '', internal: '' })
  }

  const handleRemoveMapping = (key: string) => {
    setSettings((prev) => {
      const newMapping = { ...prev.attributeMapping }
      delete newMapping[key]
      return { ...prev, attributeMapping: newMapping }
    })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast(t('auth.common.copied', 'Copied to clipboard'))
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (isFeatureDisabled) {
    return (
      <Container maxWidth='lg' sx={{ py: 4 }}>
        <FeatureLockedState />
      </Container>
    )
  }

  if (isError) {
    const errObj = error as { data?: { error?: string }; response?: { data?: { error?: string } } } | null
    const errCode = errObj?.data?.error ?? errObj?.response?.data?.error
    const needsTenant = errCode === 'tenant_required'
    return (
      <Container maxWidth='md' sx={{ py: 6 }}>
        <Alert
          severity={needsTenant ? 'warning' : 'error'}
          sx={{ borderRadius: 'var(--sf-radius-md, 10px)' }}
          action={
            needsTenant ? (
              <Button color='inherit' size='small' onClick={() => navigate('/organizations')}>
                {t('auth.common.organizations', 'Organizations')}
              </Button>
            ) : (
              <Button color='inherit' size='small' onClick={() => void refetch()}>
                {t('auth.common.retry', 'Retry')}
              </Button>
            )
          }
        >
          {needsTenant
            ? t(
                'auth.sso.tenant_required',
                'An active organization is required to configure SAML 2.0 SSO. Create or select an organization first.',
              )
            : t(
                'auth.sso.load_failed',
                'Failed to load SAML configuration. Please try again.',
              )}
        </Alert>
      </Container>
    )
  }

  return (
    <Container
      maxWidth='lg'
      component={motion.div}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ py: { xs: 2, md: 4 } }}
    >
      <Box
        sx={{
          mb: 4,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ position: 'relative' }}>
            <Avatar
              sx={{
                width: { xs: 56, md: 80 },
                height: { xs: 56, md: 80 },
                borderRadius: 'var(--sf-radius-lg, 24px)',
                bgcolor: 'primary.main',
                boxShadow: (theme) => `0 12px 24px ${alpha(theme.palette.primary.main, 0.2)}`,
              }}
            >
              <Security sx={{ fontSize: { xs: '1.5rem', md: '2.5rem' } }} />
            </Avatar>
            <Box
              sx={{
                position: 'absolute',
                bottom: -4,
                right: -4,
                width: 24,
                height: 24,
                bgcolor: settings.enabled ? 'success.main' : 'text.disabled',
                borderRadius: '50%',
                border: '4px solid',
                borderColor: 'background.paper',
              }}
            />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <IconButton
                onClick={() => navigate(-1)}
                aria-label={t('auth.common.back', 'Back')}
                sx={{
                  p: 1,
                  minWidth: 44,
                  minHeight: 44,
                  color: 'text.secondary',
                  '&:hover': { bgcolor: 'transparent', color: 'primary.main' },
                }}
              >
                <ArrowBack />
              </IconButton>
              <Typography
                variant='h4'
                sx={{
                  fontWeight: 800,
                  letterSpacing: '-0.027em',
                  fontFamily: 'Outfit, Inter, sans-serif',
                  fontSize: { xs: '1.5rem', md: '2.125rem' },
                }}
              >
                {t('auth.sso.saml_config_title', 'SAML 2.0 Identity Provider')}
              </Typography>
            </Box>
            <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
              <Typography variant='body2' color='text.secondary'>
                {t(
                  'auth.sso.saml_config_subtitle',
                  'Configure system-wide SAML 2.0 federation settings',
                )}
              </Typography>
              <Chip
                label='SAML IdP'
                size='small'
                color='primary'
                variant='outlined'
                sx={{ fontWeight: 700, height: 20, borderRadius: 'var(--sf-radius-xs, 4px)' }}
              />
            </Stack>
          </Box>
        </Box>
        <Button
          variant='contained'
          startIcon={<Save />}
          onClick={handleSave}
          disabled={updateConfig.isPending}
          sx={{
            bgcolor: 'primary.main',
            color: 'white',
            boxShadow: (t) => `0 4px 14px 0 ${alpha(t.palette.primary.main, 0.39)}`,
            '&:hover': { bgcolor: 'primary.dark' },
            textTransform: 'none',
            fontWeight: 700,
            minHeight: 48,
            borderRadius: 'var(--sf-radius-md, 12px)',
            px: 4,
          }}
        >
          {updateConfig.isPending ? (
            <CircularProgress size={24} color='inherit' />
          ) : (
            t('auth.common.save_changes', 'Save Changes')
          )}
        </Button>
      </Box>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {/* General Settings */}
            <Card
              sx={{
                borderRadius: 'var(--sf-radius-lg, 16px)',
                bgcolor: alpha(theme.palette.text.primary, 0.03),
                backdropFilter: 'blur(20px)',
                border: '1px solid',
                borderColor: alpha(theme.palette.divider, 0.08),
                boxShadow: 'none',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  p: 2.5,
                  borderBottom: '1px solid',
                  borderColor: alpha(theme.palette.divider, 0.08),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.02),
                }}
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    borderRadius: 'var(--sf-radius-sm, 8px)',
                  }}
                >
                  <Language sx={{ fontSize: 18 }} />
                </Avatar>
                <Typography
                  sx={{
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontSize: '0.8125rem',
                  }}
                >
                  {t('auth.sso.general_settings', 'General Federation Settings')}
                </Typography>
              </Box>
              <CardContent sx={{ p: 4 }}>
                <Grid container spacing={4}>
                  <Grid size={{ xs: 12 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.enabled}
                          onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                          color='info'
                        />
                      }
                      label={
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {t('auth.sso.enable_saml_idp', 'Enable SAML 2.0 Identity Provider flow')}
                        </Typography>
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label={t('auth.sso.issuer_uri', 'Issuer / Entity ID URI')}
                      value={settings.entityId}
                      onChange={(e) => setSettings({ ...settings, entityId: e.target.value })}
                      variant='outlined'
                      placeholder='https://your-domain.com/saml/metadata'
                      helperText={t(
                        'auth.sso.issuer_desc',
                        'Unique identifier for your Identity Provider.',
                      )}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 'var(--sf-radius-md, 8px)',
                          bgcolor: alpha(theme.palette.text.primary, 0.05),
                          '& fieldset': { borderColor: alpha(theme.palette.divider, 0.05) },
                          '&:hover fieldset': {
                            borderColor: alpha(theme.palette.primary.main, 0.2),
                          },
                        },
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t('auth.sso.acs_url', 'ACS URL (Assertion Consumer Service)')}
                      value={settings.acsUrl}
                      onChange={(e) => setSettings({ ...settings, acsUrl: e.target.value })}
                      variant='outlined'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 'var(--sf-radius-md, 8px)',
                          bgcolor: alpha(theme.palette.text.primary, 0.05),
                          '& fieldset': { borderColor: alpha(theme.palette.divider, 0.05) },
                          '&:hover fieldset': {
                            borderColor: alpha(theme.palette.primary.main, 0.2),
                          },
                        },
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t('auth.sso.sso_url', 'SSO URL (Single Sign-On)')}
                      value={settings.ssoUrl}
                      onChange={(e) => setSettings({ ...settings, ssoUrl: e.target.value })}
                      variant='outlined'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 'var(--sf-radius-md, 8px)',
                          bgcolor: alpha(theme.palette.text.primary, 0.05),
                          '& fieldset': { borderColor: alpha(theme.palette.divider, 0.05) },
                          '&:hover fieldset': {
                            borderColor: alpha(theme.palette.primary.main, 0.2),
                          },
                        },
                      }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Attribute Mapping */}
            <Card
              sx={{
                borderRadius: 'var(--sf-radius-lg, 16px)',
                bgcolor: alpha(theme.palette.text.primary, 0.03),
                backdropFilter: 'blur(20px)',
                border: '1px solid',
                borderColor: alpha(theme.palette.divider, 0.08),
                boxShadow: 'none',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  p: 2.5,
                  borderBottom: '1px solid',
                  borderColor: alpha(theme.palette.divider, 0.08),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  bgcolor: alpha(theme.palette.info.main, 0.02),
                }}
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: alpha(theme.palette.info.main, 0.1),
                    color: 'info.main',
                    borderRadius: 'var(--sf-radius-sm, 8px)',
                  }}
                >
                  <SwapHoriz sx={{ fontSize: 18 }} />
                </Avatar>
                <Typography
                  sx={{
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontSize: '0.8125rem',
                  }}
                >
                  {t('auth.sso.attribute_mapping', 'Attribute Mapping')}
                </Typography>
              </Box>
              <CardContent sx={{ p: 4 }}>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 4, fontWeight: 500 }}>
                  {t(
                    'auth.sso.mapping_desc',
                    'Map internal user attributes to SAML assertion attributes.',
                  )}
                </Typography>

                <Stack spacing={2} sx={{ mb: 4 }}>
                  <AnimatePresence>
                    {Object.entries(settings.attributeMapping).map(([saml, internal]) => (
                      <Box
                        key={saml}
                        component={motion.div}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          p: 1.5,
                          borderRadius: 'var(--sf-radius-md, 10px)',
                          border: '1px solid',
                          borderColor: alpha(theme.palette.divider, 0.05),
                          bgcolor: alpha(theme.palette.text.primary, 0.05),
                        }}
                      >
                        <TextField
                          size='small'
                          label='SAML Attribute'
                          value={saml}
                          disabled
                          sx={{
                            flex: 1,
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 'var(--sf-radius-md, 8px)',
                              bgcolor: alpha(theme.palette.text.primary, 0.03),
                              '& fieldset': { borderColor: alpha(theme.palette.divider, 0.05) },
                            },
                          }}
                        />
                        <ArrowForward sx={{ color: 'text.secondary', fontSize: 20 }} />
                        <TextField
                          size='small'
                          label='Internal Field'
                          value={internal}
                          disabled
                          sx={{
                            flex: 1,
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 'var(--sf-radius-md, 8px)',
                              bgcolor: alpha(theme.palette.text.primary, 0.03),
                              '& fieldset': { borderColor: alpha(theme.palette.divider, 0.05) },
                            },
                          }}
                        />
                        <IconButton
                          size='small'
                          color='error'
                          aria-label={t('auth.common.remove', 'Remove')}
                          onClick={() => handleRemoveMapping(saml)}
                          sx={{
                            minWidth: 44,
                            minHeight: 44,
                            bgcolor: alpha(theme.palette.error.main, 0.05),
                          }}
                        >
                          <DeleteOutline fontSize='small' />
                        </IconButton>
                      </Box>
                    ))}
                  </AnimatePresence>
                </Stack>

                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 'var(--sf-radius-md, 12px)',
                    bgcolor: alpha(theme.palette.text.primary, 0.05),
                    border: '1px dashed',
                    borderColor: alpha(theme.palette.primary.main, 0.3),
                  }}
                >
                  <Typography
                    variant='subtitle2'
                    sx={{ fontWeight: 800, mb: 2, color: 'primary.main' }}
                  >
                    {t('auth.sso.add_new_mapping', 'Add New Attribute Mapping')}
                  </Typography>
                  <Grid container spacing={2} alignItems='center'>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        fullWidth
                        size='small'
                        placeholder='e.g. email or urn:oid:...'
                        value={newMapping.saml}
                        onChange={(e) => setNewMapping({ ...newMapping, saml: e.target.value })}
                        label='SAML Attribute Name'
                        sx={{
                          bgcolor: alpha(theme.palette.text.primary, 0.05),
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 'var(--sf-radius-md, 8px)',
                            '& fieldset': { borderColor: alpha(theme.palette.divider, 0.05) },
                            '&:hover fieldset': {
                              borderColor: alpha(theme.palette.primary.main, 0.2),
                            },
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        fullWidth
                        size='small'
                        placeholder='Local Field'
                        value={newMapping.internal}
                        onChange={(e) => setNewMapping({ ...newMapping, internal: e.target.value })}
                        label='Internal User Field'
                        sx={{
                          bgcolor: alpha(theme.palette.text.primary, 0.05),
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 'var(--sf-radius-md, 8px)',
                            '& fieldset': { borderColor: alpha(theme.palette.divider, 0.05) },
                            '&:hover fieldset': {
                              borderColor: alpha(theme.palette.primary.main, 0.2),
                            },
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 2 }}>
                      <Button
                        fullWidth
                        variant='contained'
                        aria-label={t('auth.sso.add_mapping', 'Add Mapping')}
                        onClick={handleAddMapping}
                        disabled={!newMapping.saml || !newMapping.internal}
                        sx={{ minHeight: 44, minWidth: 44, borderRadius: 'var(--sf-radius-md, 8px)', boxShadow: 'none' }}
                      >
                        <Add />
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            {/* Metadata Section */}
            <Card
              sx={{
                borderRadius: 'var(--sf-radius-lg, 16px)',
                bgcolor: alpha(theme.palette.text.primary, 0.03),
                backdropFilter: 'blur(20px)',
                border: '1px solid',
                borderColor: alpha(theme.palette.divider, 0.08),
                boxShadow: 'none',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: alpha(theme.palette.info.main, 0.1),
                      color: 'info.main',
                      borderRadius: 'var(--sf-radius-sm, 8px)',
                    }}
                  >
                    <Explore sx={{ fontSize: 20 }} />
                  </Avatar>
                  <Typography
                    sx={{
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      fontSize: '0.8125rem',
                    }}
                  >
                    {t('auth.sso.metadata_discovery', 'Metadata Discovery')}
                  </Typography>
                </Box>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 3, lineHeight: 1.6 }}>
                  {t(
                    'auth.sso.metadata_discovery_desc',
                    'Explore and discover available Identity Provider configurations from public metadata stores.',
                  )}
                </Typography>
                <Button
                  fullWidth
                  variant='outlined'
                  startIcon={<Explore />}
                  onClick={() => navigate(Path.identity.samlMetadataBrowser)}
                  sx={{
                    borderRadius: 'var(--sf-radius-md, 8px)',
                    minHeight: 44,
                    textTransform: 'none',
                    fontWeight: 700,
                    borderColor: alpha(theme.palette.info.main, 0.3),
                    '&:hover': {
                      borderColor: 'info.main',
                      bgcolor: alpha(theme.palette.info.main, 0.05),
                    },
                  }}
                >
                  {t('auth.sso.open_discovery', 'Open Metadata Browser')}
                </Button>

                <Divider sx={{ my: 3 }} />

                <Stack direction='row' spacing={1}>
                  <Button
                    fullWidth
                    size='small'
                    startIcon={<CloudDownload />}
                    onClick={() => window.open('/api/admin/saml/metadata', '_blank', 'noopener,noreferrer')}
                    sx={{ textTransform: 'none', fontWeight: 600, minHeight: 44, borderRadius: 'var(--sf-radius-md, 8px)' }}
                  >
                    {t('auth.sso.download_xml', 'Download XML')}
                  </Button>
                  <Button
                    fullWidth
                    size='small'
                    startIcon={<ContentCopy />}
                    onClick={() =>
                      copyToClipboard(`${window.location.origin}/api/admin/saml/metadata`)
                    }
                    sx={{ textTransform: 'none', fontWeight: 600, minHeight: 44, borderRadius: 'var(--sf-radius-md, 8px)' }}
                  >
                    {t('auth.sso.copy_link', 'Copy Link')}
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Certificates Section */}
            <Card
              sx={{
                p: 3,
                borderRadius: 'var(--sf-radius-lg, 16px)',
                bgcolor: alpha(theme.palette.text.primary, 0.03),
                backdropFilter: 'blur(20px)',
                border: '1px solid',
                borderColor: alpha(theme.palette.divider, 0.08),
                boxShadow: 'none',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    borderRadius: 'var(--sf-radius-sm, 8px)',
                  }}
                >
                  <Fingerprint sx={{ fontSize: 20 }} />
                </Avatar>
                <Typography
                  sx={{
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontSize: '0.8125rem',
                  }}
                >
                  {t('auth.sso.active_certificates', 'Active Certificates')}
                </Typography>
              </Box>

              <Stack spacing={2}>
                {!isPlatformOwner ? (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 'var(--sf-radius-md, 12px)',
                      border: '1px solid',
                      borderColor: alpha(theme.palette.success.main, 0.25),
                      bgcolor: alpha(theme.palette.success.main, 0.06),
                    }}
                  >
                    <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 0.75 }}>
                      <Chip
                        label={t('auth.sso.managed_badge', 'MANAGED')}
                        size='small'
                        color='success'
                        sx={{
                          borderRadius: 'var(--sf-radius-xs, 4px)',
                          fontWeight: 800,
                          height: 18,
                          fontSize: '0.6rem',
                          letterSpacing: '0.05em',
                        }}
                      />
                      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                        {t('auth.sso.platform_managed_keys_title', 'RS256 Signing Keys')}
                      </Typography>
                    </Stack>
                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                      {t(
                        'auth.sso.platform_managed_keys_desc',
                        'Platform-managed RS256 signing keys are automatically rotated by Serafort.',
                      )}
                    </Typography>
                  </Box>
                ) : isKeysLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={20} />
                  </Box>
                ) : jwksResponse?.data && jwksResponse.data.length > 0 ? (
                  jwksResponse.data.slice(0, 3).map((key, idx) => (
                    <Box
                      key={key.kid || idx}
                      sx={{
                        p: 2,
                        borderRadius: 'var(--sf-radius-md, 12px)',
                        border: '1px solid',
                        borderColor: alpha(theme.palette.divider, 0.05),
                        bgcolor: alpha(theme.palette.text.primary, 0.05),
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <Typography variant='subtitle2' sx={{ fontWeight: 800 }}>
                          {key.kid || t('auth.sso.key_number', 'Key #{{n}}', { n: idx + 1 })}
                        </Typography>
                        <Chip
                          label={
                            key.use === 'sig' || idx === 0
                              ? t('auth.sso.key_primary', 'PRIMARY')
                              : t('auth.sso.status_active', 'ACTIVE')
                          }
                          size='small'
                          color={idx === 0 ? 'success' : 'info'}
                          sx={{
                            borderRadius: 'var(--sf-radius-xs, 4px)',
                            fontWeight: 800,
                            height: 18,
                            fontSize: '0.6rem',
                            letterSpacing: '0.05em',
                          }}
                        />
                      </Box>
                      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                        {key.alg ? `Alg: ${key.alg}` : 'RSA-OAEP'} • {key.kty || 'RSA'}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{ textAlign: 'center', py: 2 }}
                  >
                    {t('auth.sso.no_keys_configured', 'No active key pairs found.')}
                  </Typography>
                )}
              </Stack>

              {isPlatformOwner && (
                <Button
                  fullWidth
                  variant='outlined'
                  onClick={() => navigate(Path.identity.jwksManagement)}
                  sx={{
                    mt: 3,
                    borderRadius: 'var(--sf-radius-md, 8px)',
                    textTransform: 'none',
                    fontWeight: 700,
                    minHeight: 44,
                    borderColor: alpha(theme.palette.primary.main, 0.3),
                    color: 'primary.main',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: alpha(theme.palette.primary.main, 0.05),
                    },
                  }}
                >
                  {t('auth.sso.manage_keys', 'Manage Key Pairs')}
                </Button>
              )}
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  )
}
