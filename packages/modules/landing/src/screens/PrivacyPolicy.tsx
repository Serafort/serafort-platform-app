import React from 'react'
import { useTranslation } from 'react-i18next'
import { themeConfig } from '@serafort/theme'
import { SERAFORT_CONTACT_CHANNELS } from '../data/landingCatalog'
import { LegalDocumentLayout, type LegalClause } from '../components/shared'

const PrivacyPolicy: React.FC = () => {
  const { t } = useTranslation()

  const clauses: LegalClause[] = [
    {
      title: t('landing.privacyScreen.c1.title', '1. Information We Collect'),
      paragraphs: [
        t(
          'landing.privacyScreen.c1.p0',
          'Serafort processes only the minimum identity and telemetry data required to enforce zero-trust authentication, authorization, and physical access policies.',
        ),
      ],
      bullets: [
        {
          label: t('landing.privacyScreen.c1.b0.label', 'Account & Organization Metadata'),
          text: t(
            'landing.privacyScreen.c1.b0.text',
            'Name, work email address, organization slug, and role assignments provided during workspace setup or SCIM 2.0 provisioning.',
          ),
        },
        {
          label: t('landing.privacyScreen.c1.b1.label', 'Cryptographic Credential Material'),
          text: t(
            'landing.privacyScreen.c1.b1.text',
            'FIDO2 / WebAuthn public keys, authenticator attestation metadata, and Edge NFC DESFire EV3 badge identifiers. Private keys never leave your hardware device.',
          ),
        },
        {
          label: t('landing.privacyScreen.c1.b2.label', 'Audit & Telemetry Events'),
          text: t(
            'landing.privacyScreen.c1.b2.text',
            'Timestamped authentication attempts, MCP agent approval gate decisions, IP addresses, and PostgreSQL RLS claim binding events used to maintain tamper-evident audit chains.',
          ),
        },
      ],
    },
    {
      title: t('landing.privacyScreen.c2.title', '2. Kernel-Level Tenant Isolation'),
      paragraphs: [
        t(
          'landing.privacyScreen.c2.p0',
          'All tenant data stored inside Serafort is isolated using kernel-level PostgreSQL Row-Level Security (RLS). Every database session binds verified organization claims prior to query execution, preventing cross-tenant disclosure even in the event of an application fault.',
        ),
      ],
    },
    {
      title: t('landing.privacyScreen.c3.title', '3. How We Use Information'),
      paragraphs: [
        t(
          'landing.privacyScreen.c3.p0',
          'We use collected data strictly to operate the Serafort control plane, verify human and AI agent identity assertions, generate compliance audit proofs, and notify workspace administrators of security-relevant events.',
        ),
        t(
          'landing.privacyScreen.c3.p1',
          'Serafort does not sell personal data or share tenant audit logs with third-party advertisers.',
        ),
      ],
    },
    {
      title: t('landing.privacyScreen.c4.title', '4. Audit Anchoring & Retention'),
      paragraphs: [
        t(
          'landing.privacyScreen.c4.p0',
          'Audit retention matches your subscribed tier: 7 days on Developer, 90 days on Growth, and up to 7 years with signed exports on Enterprise. Merkle roots anchored externally contain only cryptographic hashes—never raw user PII.',
        ),
      ],
    },
    {
      title: t('landing.privacyScreen.c5.title', '5. Your Privacy Rights (GDPR & CCPA)'),
      paragraphs: [
        t(
          'landing.privacyScreen.c5.p0',
          'Authorized users and workspace administrators may request access, correction, export, or deletion of personal data from account privacy controls or by contacting our privacy team.',
        ),
      ],
    },
    {
      title: t('landing.privacyScreen.c6.title', '6. Policy Updates'),
      paragraphs: [
        t(
          'landing.privacyScreen.c6.p0',
          'We review this Privacy Policy periodically as platform capabilities evolve. Material updates will be communicated to workspace administrators and reflected by the Last Updated date above.',
        ),
      ],
    },
  ]

  return (
    <>
      <title>{t('landing.privacyScreen.seoTitle', `Privacy Policy - ${themeConfig.templateName}`)}</title>
      <meta
        name='description'
        content={t(
          'landing.privacyScreen.seoDescription',
          `Privacy Policy for ${themeConfig.templateName} Zero-Trust Identity Control Plane.`,
        )}
      />
      <LegalDocumentLayout
        title={t('landing.privacyPolicy', 'Privacy Policy')}
        lastUpdated={t('landing.legal.december2026', 'December 2026')}
        introduction={t(
          'landing.privacyScreen.introduction',
          `This Privacy Policy explains how ${themeConfig.templateName} Inc. collects, protects, isolates, and retains information across our human identity, AI agent MCP governance, and Edge NFC physical access control plane.`,
        )}
        clauses={clauses}
        contactEmail={SERAFORT_CONTACT_CHANNELS.privacyEmail}
        contactHeading={t(
          'landing.privacyScreen.contactHeading',
          'Questions about data protection or GDPR/CCPA requests?',
        )}
      />
    </>
  )
}

export default PrivacyPolicy
