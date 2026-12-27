import React from 'react'
import { useTranslation } from 'react-i18next'
import { themeConfig } from '@serafort/theme'
import { SERAFORT_CONTACT_CHANNELS } from '../data/landingCatalog'
import { LegalDocumentLayout, type LegalClause } from '../components/shared'

const TermsOfService: React.FC = () => {
  const { t } = useTranslation()

  const clauses: LegalClause[] = [
    {
      title: t('landing.termsScreen.c1.title', '1. Accounts & Passkey Security'),
      paragraphs: [
        t(
          'landing.termsScreen.c1.p0',
          'To access the Serafort control plane, you must create a workspace account and safeguard registered authentication factors, including FIDO2 / WebAuthn Passkeys, SSO connections, and API credentials.',
        ),
        t(
          'landing.termsScreen.c1.p1',
          'Workspace administrators are responsible for promptly revoking credentials and physical NFC badges for departing personnel.',
        ),
      ],
    },
    {
      title: t('landing.termsScreen.c2.title', '2. Tenant Boundaries & Acceptable Use'),
      paragraphs: [
        t(
          'landing.termsScreen.c2.p0',
          'You may use Serafort solely for lawful identity management, authorization enforcement, and physical access governance. Attempting to probe, circumvent, or degrade PostgreSQL RLS tenant isolation or another customer workspace is strictly prohibited.',
        ),
      ],
    },
    {
      title: t('landing.termsScreen.c3.title', '3. AI Agent Governance (MCP Gates)'),
      paragraphs: [
        t(
          'landing.termsScreen.c3.p0',
          'When configuring 4-Tier MCP Agent policies, your organization remains responsible for defining appropriate approval thresholds, privileged tool scopes, and human-in-the-loop Passkey requirements.',
        ),
      ],
    },
    {
      title: t('landing.termsScreen.c4.title', '4. Service Tiers, Billing & SLA'),
      paragraphs: [
        t(
          'landing.termsScreen.c4.p0',
          'Subscription terms align with the selected tier (Developer, Growth, or Enterprise). Annual billing discounts are applied at checkout and prorated upon plan upgrades. Enterprise uptime SLAs (99.99%) are governed by your executed Master Services Agreement.',
        ),
      ],
    },
    {
      title: t('landing.termsScreen.c5.title', '5. Intellectual Property'),
      paragraphs: [
        t(
          'landing.termsScreen.c5.p0',
          `All platform software, cryptographic policy engines, design tokens, documentation, and trademarks remain the exclusive property of ${themeConfig.templateName} Inc. and its licensors. Customer data and audit exports remain your property.`,
        ),
      ],
    },
    {
      title: t('landing.termsScreen.c6.title', '6. Termination & Liability'),
      paragraphs: [
        t(
          'landing.termsScreen.c6.p0',
          'Either party may terminate a subscription in accordance with the applicable billing cycle or Enterprise agreement. To the maximum extent permitted by law, neither party is liable for indirect, incidental, special, or consequential damages.',
        ),
      ],
    },
    {
      title: t('landing.termsScreen.c7.title', '7. Updates to These Terms'),
      paragraphs: [
        t(
          'landing.termsScreen.c7.p0',
          'We may update these Terms of Service to reflect new capabilities or regulatory obligations. Continued use of the control plane after changes take effect constitutes acceptance of the revised terms.',
        ),
      ],
    },
  ]

  return (
    <>
      <title>{t('landing.termsScreen.seoTitle', `Terms of Service - ${themeConfig.templateName}`)}</title>
      <meta
        name='description'
        content={t(
          'landing.termsScreen.seoDescription',
          `Terms of Service for ${themeConfig.templateName} Zero-Trust Identity Control Plane.`,
        )}
      />
      <LegalDocumentLayout
        title={t('landing.termsOfService', 'Terms of Service')}
        lastUpdated={t('landing.legal.december2026', 'December 2026')}
        introduction={t(
          'landing.termsScreen.introduction',
          `These Terms of Service govern your access to and use of the ${themeConfig.templateName} multi-tenant identity, AI agent governance, and physical access control plane.`,
        )}
        clauses={clauses}
        contactEmail={SERAFORT_CONTACT_CHANNELS.legalEmail}
        contactHeading={t(
          'landing.termsScreen.contactHeading',
          'Questions about Enterprise MSAs or these terms?',
        )}
      />
    </>
  )
}

export default TermsOfService
