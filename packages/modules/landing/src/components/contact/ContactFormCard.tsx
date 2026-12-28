import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Box, Button, CircularProgress, TextField, Typography } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import { brandTypography } from '@serafort/theme'
import { contactService } from '@serafort/auth-contracts'
import { LandingSurfaceCard } from '../shared'
import { ContactSuccessState } from './ContactSuccessState'
import { ContactTopicSelector } from './ContactTopicSelector'
import type { ContactTopicConfig, ContactTopicId } from './contactTopics'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type FormFieldKey = 'fullName' | 'email' | 'subject' | 'message'
type FieldErrors = Partial<Record<FormFieldKey, string>>

export interface ContactFormCardProps {
  activeTopic: ContactTopicId
  topicMeta: ContactTopicConfig
  subject: string
  formHeadingRef: React.RefObject<HTMLHeadingElement | null>
  onSelectTopic: (topic: ContactTopicId) => void
  onSubjectChange: (value: string) => void
}

export const ContactFormCard: React.FC<ContactFormCardProps> = ({
  activeTopic,
  topicMeta,
  subject,
  formHeadingRef,
  onSelectTopic,
  onSubjectChange,
}) => {
  const { t } = useTranslation()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')
  const [message, setMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const clearFieldError = (field: FormFieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {}
    if (!fullName.trim()) {
      errors.fullName = t('landing.contactScreen.errors.fullNameRequired', 'Full name is required.')
    }
    if (!email.trim()) {
      errors.email = t('landing.contactScreen.errors.emailRequired', 'Work email is required.')
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = t('landing.contactScreen.errors.emailInvalid', 'Please enter a valid email address.')
    }
    if (!subject.trim()) {
      errors.subject = t('landing.contactScreen.errors.subjectRequired', 'Subject is required.')
    }
    if (!message.trim()) {
      errors.message = t('landing.contactScreen.errors.messageRequired', 'Message is required.')
    }
    return errors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setError(t('landing.contactScreen.errors.requiredSummary', 'Please fill in all required fields.'))
      return
    }

    const topicLabel = t(topicMeta.labelKey, topicMeta.label)
    const composedMessage = organization.trim()
      ? `Organization: ${organization.trim()}\nTopic: ${topicLabel}\n\n${message.trim()}`
      : `Topic: ${topicLabel}\n\n${message.trim()}`

    setIsLoading(true)
    try {
      const response = await contactService.submitContactMessage({
        fullName: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: composedMessage,
      })

      if (response?.data?.success) {
        setIsSuccess(true)
      } else {
        setError(t('landing.contactScreen.errors.submitFailed', 'Failed to submit message. Please try again.'))
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : t('landing.contactScreen.errors.submitError', 'An error occurred while submitting.'),
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setFullName('')
    setEmail('')
    setOrganization('')
    onSubjectChange(t(topicMeta.defaultSubjectKey, topicMeta.defaultSubject))
    setMessage('')
    setFieldErrors({})
    setIsSuccess(false)
    setError(null)
  }

  return (
    <LandingSurfaceCard sx={{ p: { xs: 2.5, sm: 4 } }}>
      <Typography
        ref={formHeadingRef}
        component='h2'
        sx={{ fontFamily: brandTypography.display.stack, fontSize: '1.25rem', fontWeight: 600, color: 'text.primary', mb: 2 }}
      >
        {t('landing.contactScreen.formHeading', 'Send us a Message')}
      </Typography>

      <ContactTopicSelector
        activeTopic={activeTopic}
        topicMeta={topicMeta}
        onSelectTopic={onSelectTopic}
      />

      {isSuccess ? (
        <ContactSuccessState
          topicLabel={t(topicMeta.labelKey, topicMeta.label)}
          email={email}
          onReset={handleReset}
        />
      ) : (
        <Box component='form' onSubmit={handleSubmit} noValidate>
          {error && (
            <Alert severity='error' sx={{ mb: 3 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            <TextField
              required
              fullWidth
              id='full-name'
              label={t('landing.contactScreen.fields.fullName', 'Full Name')}
              name='fullName'
              value={fullName}
              onChange={(e) => { setFullName(e.target.value); clearFieldError('fullName') }}
              error={Boolean(fieldErrors.fullName)}
              helperText={fieldErrors.fullName}
              placeholder={t('landing.contactScreen.fields.fullNamePlaceholder', 'e.g. Alex Morgan')}
              disabled={isLoading}
              slotProps={{ htmlInput: { style: { minHeight: 28 } } }}
            />
            <TextField
              required
              fullWidth
              id='email'
              label={t('landing.contactScreen.fields.email', 'Work Email')}
              name='email'
              type='email'
              value={email}
              onChange={(e) => { setEmail(e.target.value); clearFieldError('email') }}
              error={Boolean(fieldErrors.email)}
              helperText={fieldErrors.email}
              placeholder={t('landing.contactScreen.fields.emailPlaceholder', 'e.g. alex@company.com')}
              disabled={isLoading}
              slotProps={{ htmlInput: { style: { minHeight: 28 } } }}
            />
            <TextField
              fullWidth
              id='organization'
              label={t('landing.contactScreen.fields.organization', 'Organization / Company')}
              name='organization'
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder={t('landing.contactScreen.fields.organizationPlaceholder', 'e.g. Acme Corp')}
              disabled={isLoading}
              slotProps={{ htmlInput: { style: { minHeight: 28 } } }}
            />
            <TextField
              required
              fullWidth
              id='subject'
              label={t('landing.contactScreen.fields.subject', 'Subject')}
              name='subject'
              value={subject}
              onChange={(e) => { onSubjectChange(e.target.value); clearFieldError('subject') }}
              error={Boolean(fieldErrors.subject)}
              helperText={fieldErrors.subject}
              placeholder={t('landing.contactScreen.fields.subjectPlaceholder', 'e.g. Enterprise VPC / Edge NFC Inquiry')}
              disabled={isLoading}
              slotProps={{ htmlInput: { style: { minHeight: 28 } } }}
            />
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 2' } }}>
              <TextField
                required
                fullWidth
                id='message'
                label={t('landing.contactScreen.fields.message', 'Message')}
                name='message'
                multiline
                rows={5}
                value={message}
                onChange={(e) => { setMessage(e.target.value); clearFieldError('message') }}
                error={Boolean(fieldErrors.message)}
                helperText={fieldErrors.message}
                placeholder={
                  activeTopic === 'soc2'
                    ? t('landing.contactScreen.fields.messagePlaceholderSoc2', 'Share any vendor questionnaire deadlines or specific compliance scope...')
                    : t('landing.contactScreen.fields.messagePlaceholder', 'Tell us about your team, identity providers, and requirements...')
                }
                disabled={isLoading}
              />
            </Box>
            <Box
              sx={{
                gridColumn: { xs: 'span 1', sm: 'span 2' },
                pt: 0.5,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Button
                type='submit'
                variant='contained'
                color='primary'
                startIcon={
                  isLoading ? <CircularProgress size={18} color='inherit' /> : <SendIcon sx={{ fontSize: 18 }} />
                }
                disabled={isLoading}
                sx={{ minHeight: 48, px: 3.5, borderRadius: '10px', fontWeight: 600, textTransform: 'none' }}
              >
                {isLoading
                  ? t('landing.contactScreen.submitting', 'Sending Inquiry...')
                  : t('landing.contactScreen.submit', 'Send Message')}
              </Button>

              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
                <LockOutlinedIcon sx={{ fontSize: 15 }} aria-hidden='true' />
                <Typography variant='caption' sx={{ fontFamily: brandTypography.mono.stack }}>
                  {t('landing.contactScreen.slaNote', 'Response < 1 business day · TLS 1.3')}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </LandingSurfaceCard>
  )
}

export default ContactFormCard
