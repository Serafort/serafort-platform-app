import React from 'react'
import { useTranslation } from 'react-i18next'
import { Box, ButtonBase, Chip, Typography, alpha, useTheme } from '@mui/material'
import { getAgentAccent } from '../landingTheme'
import { CONTACT_TOPICS, type ContactTopicConfig, type ContactTopicId } from './contactTopics'

export interface ContactTopicSelectorProps {
  activeTopic: ContactTopicId
  topicMeta: ContactTopicConfig
  onSelectTopic: (topic: ContactTopicId) => void
}

export const ContactTopicSelector: React.FC<ContactTopicSelectorProps> = ({
  activeTopic,
  topicMeta,
  onSelectTopic,
}) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const agentAccent = getAgentAccent(theme)

  return (
    <>
      <Box
        role='group'
        aria-label={t('landing.contactScreen.topicGroupLabel', 'Inquiry topic')}
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}
      >
        {CONTACT_TOPICS.map((topic) => {
          const selected = topic.id === activeTopic
          return (
            <ButtonBase
              key={topic.id}
              type='button'
              aria-pressed={selected}
              onClick={() => onSelectTopic(topic.id)}
              sx={{
                minHeight: 40,
                px: 1.75,
                borderRadius: '9999px',
                fontSize: '0.8125rem',
                fontWeight: selected ? 600 : 500,
                border: 1,
                borderColor: selected ? 'primary.main' : 'divider',
                bgcolor: selected ? alpha(theme.palette.primary.main, 0.14) : 'transparent',
                color: selected ? 'primary.main' : 'text.secondary',
                transition: 'all 120ms ease-out',
                '&:hover': { borderColor: 'primary.main', color: 'text.primary' },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: 2,
                },
              }}
            >
              {t(topic.labelKey, topic.label)}
            </ButtonBase>
          )
        })}
      </Box>

      <Box
        role='status'
        aria-live='polite'
        sx={{
          mb: 3,
          p: 2,
          borderRadius: '12px',
          bgcolor:
            activeTopic === 'soc2'
              ? alpha(agentAccent, 0.1)
              : alpha(theme.palette.primary.main, 0.06),
          border: 1,
          borderColor:
            activeTopic === 'soc2'
              ? alpha(agentAccent, 0.35)
              : alpha(theme.palette.primary.main, 0.2),
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Typography
          variant='body2'
          sx={{ color: 'text.secondary', lineHeight: 1.55, flex: '1 1 260px' }}
        >
          {t(topicMeta.guidanceKey, topicMeta.guidance)}
        </Typography>
        {topicMeta.badge && (
          <Chip
            label={topicMeta.badgeKey ? t(topicMeta.badgeKey, topicMeta.badge) : topicMeta.badge}
            size='small'
            sx={{
              bgcolor: alpha(agentAccent, 0.18),
              border: 1,
              borderColor: alpha(agentAccent, 0.4),
              color: 'text.primary',
              fontSize: '0.75rem',
              fontWeight: 500,
            }}
          />
        )}
      </Box>
    </>
  )
}

export default ContactTopicSelector
