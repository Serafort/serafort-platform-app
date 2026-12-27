export type ContactTopicId = 'sales' | 'soc2' | 'security' | 'support'

export interface ContactTopicConfig {
  id: ContactTopicId
  labelKey: string
  label: string
  defaultSubjectKey: string
  defaultSubject: string
  guidanceKey: string
  guidance: string
  badgeKey?: string
  badge?: string
}

export const CONTACT_TOPICS: readonly ContactTopicConfig[] = [
  {
    id: 'sales',
    labelKey: 'landing.contactScreen.topics.sales.label',
    label: 'Enterprise Sales & Demo',
    defaultSubjectKey: 'landing.contactScreen.topics.sales.defaultSubject',
    defaultSubject: 'Enterprise VPC & Demo Inquiry',
    guidanceKey: 'landing.contactScreen.topics.sales.guidance',
    guidance:
      'Discuss dedicated VPC sizing, Edge NFC hardware rollouts, and 99.99% SLA contracts with our solutions engineers.',
  },
  {
    id: 'soc2',
    labelKey: 'landing.contactScreen.topics.soc2.label',
    label: 'SOC 2 Type II Report',
    defaultSubjectKey: 'landing.contactScreen.topics.soc2.defaultSubject',
    defaultSubject: 'SOC 2 Type II Audit Report Request',
    guidanceKey: 'landing.contactScreen.topics.soc2.guidance',
    guidance:
      'Request our latest SOC 2 Type II report under mutual NDA. Provide your work email and organization to receive a signed download link.',
    badgeKey: 'landing.contactScreen.topics.soc2.badge',
    badge: 'Mutual NDA',
  },
  {
    id: 'security',
    labelKey: 'landing.contactScreen.topics.security.label',
    label: 'Security & DPA',
    defaultSubjectKey: 'landing.contactScreen.topics.security.defaultSubject',
    defaultSubject: 'Security & Compliance Inquiry',
    guidanceKey: 'landing.contactScreen.topics.security.guidance',
    guidance:
      'Questions about kernel-level PostgreSQL RLS isolation, penetration test summaries, or executing a custom GDPR Art. 28 DPA.',
  },
  {
    id: 'support',
    labelKey: 'landing.contactScreen.topics.support.label',
    label: 'Technical Support',
    defaultSubjectKey: 'landing.contactScreen.topics.support.defaultSubject',
    defaultSubject: 'Technical Support Request',
    guidanceKey: 'landing.contactScreen.topics.support.guidance',
    guidance:
      'Need help configuring Passkeys, SAML 2.0 / SCIM 2.0 connectors, or 4-Tier MCP approval gates? Share your tenant slug if available.',
  },
] as const

export const parseTopicParam = (value: string | null): ContactTopicId => {
  if (value === 'soc2' || value === 'security' || value === 'support' || value === 'sales') {
    return value
  }
  return 'sales'
}
