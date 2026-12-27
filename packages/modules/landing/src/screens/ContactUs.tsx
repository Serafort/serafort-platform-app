import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Box } from '@mui/material'
import { themeConfig } from '@serafort/theme'
import {
  CONTACT_TOPICS,
  ContactChannelsSidebar,
  ContactFormCard,
  parseTopicParam,
  type ContactTopicId,
} from '../components/contact'
import { LandingPageHeader, LandingSection } from '../components/shared'

const ContactUs: React.FC = () => {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const formHeadingRef = useRef<HTMLHeadingElement | null>(null)

  const initialTopic = parseTopicParam(searchParams.get('topic'))
  const getTopicDefaultSubject = (topicId: ContactTopicId) => {
    const meta = CONTACT_TOPICS.find((item) => item.id === topicId) || CONTACT_TOPICS[0]
    return t(meta.defaultSubjectKey, meta.defaultSubject)
  }

  const [activeTopic, setActiveTopic] = useState<ContactTopicId>(initialTopic)
  const [subject, setSubject] = useState<string>(() => getTopicDefaultSubject(initialTopic))

  const topicMeta = CONTACT_TOPICS.find((item) => item.id === activeTopic) || CONTACT_TOPICS[0]

  const isDefaultSubject = (value: string) =>
    CONTACT_TOPICS.some(
      (item) => value === item.defaultSubject || value === t(item.defaultSubjectKey, item.defaultSubject),
    )

  useEffect(() => {
    const paramTopic = parseTopicParam(searchParams.get('topic'))
    if (paramTopic !== activeTopic) {
      setActiveTopic(paramTopic)
      const nextDefault = getTopicDefaultSubject(paramTopic)
      setSubject((prev) => (!prev.trim() || isDefaultSubject(prev) ? nextDefault : prev))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, activeTopic])

  const handleSelectTopic = (nextTopic: ContactTopicId, focusForm = false) => {
    setActiveTopic(nextTopic)
    setSearchParams({ topic: nextTopic }, { replace: true })
    const nextDefault = getTopicDefaultSubject(nextTopic)
    setSubject((prev) => (!prev.trim() || isDefaultSubject(prev) ? nextDefault : prev))
    if (focusForm && formHeadingRef.current && typeof formHeadingRef.current.scrollIntoView === 'function') {
      formHeadingRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <>
      <title>{t('landing.contactScreen.seoTitle', `Contact - ${themeConfig.templateName}`)}</title>
      <meta
        name='description'
        content={t(
          'landing.contactScreen.seoDescription',
          `Contact ${themeConfig.templateName} sales, security, SOC 2 compliance, and solutions engineering teams.`,
        )}
      />

      <LandingPageHeader
        badge={t('landing.contactScreen.badge', 'Contact & Enterprise Sales')}
        tone='primary'
        title={t('landing.contactScreen.title', 'Get in Touch')}
        subtitle={t(
          'landing.contactScreen.subtitle',
          'Reach our solutions engineering, security compliance, or enterprise sales teams. Every inquiry is routed directly to the right specialist within one business day.',
        )}
      />

      <LandingSection sx={{ pt: 1 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(12, minmax(0, 1fr))' },
            gap: { xs: 3, md: 4 },
            alignItems: 'start',
          }}
        >
          <Box sx={{ gridColumn: { xs: 'span 1', lg: 'span 7' }, minWidth: 0 }}>
            <ContactFormCard
              activeTopic={activeTopic}
              topicMeta={topicMeta}
              subject={subject}
              formHeadingRef={formHeadingRef}
              onSelectTopic={(topic) => handleSelectTopic(topic)}
              onSubjectChange={setSubject}
            />
          </Box>

          <ContactChannelsSidebar onRequestSoc2={(topic) => handleSelectTopic(topic, true)} />
        </Box>
      </LandingSection>
    </>
  )
}

export default ContactUs
