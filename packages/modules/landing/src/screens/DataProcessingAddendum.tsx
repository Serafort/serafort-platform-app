import React from 'react'
import { useTranslation } from 'react-i18next'
import { themeConfig } from '@serafort/theme'
import { SERAFORT_CONTACT_CHANNELS } from '../data/landingCatalog'
import { LegalDocumentLayout, type LegalClause } from '../components/shared'

const DataProcessingAddendum: React.FC = () => {
  const { t } = useTranslation()

  const clauses: LegalClause[] = [
    {
      title: t('landing.dpaScreen.c1.title', '1. Scope & Processing Roles'),
      paragraphs: [
        t(
          'landing.dpaScreen.c1.p0',
          `This Data Processing Addendum ("DPA") forms part of the Master Services Agreement or Terms of Service between you ("Customer" or "Controller") and ${themeConfig.templateName} Inc. ("Serafort" or "Processor") pursuant to Article 28 of the GDPR and equivalent data protection laws.`,
        ),
        t(
          'landing.dpaScreen.c1.p1',
          'Serafort processes personal data solely on documented instructions from the Customer to provide human authentication, AI agent MCP governance, and Edge NFC physical access control services.',
        ),
      ],
    },
    {
      title: t('landing.dpaScreen.c2.title', '2. Kernel-Level PostgreSQL RLS Isolation & Security Measures'),
      paragraphs: [
        t(
          'landing.dpaScreen.c2.p0',
          'Serafort implements technical and organizational safeguards aligned with SOC 2 Type II and ISO 27001 controls to protect Customer data against unauthorized access, alteration, or disclosure.',
        ),
      ],
      bullets: [
        {
          label: t('landing.dpaScreen.c2.b0.label', 'Tenant Isolation'),
          text: t(
            'landing.dpaScreen.c2.b0.text',
            'Verified tenant and agent claims are bound directly inside PostgreSQL Row-Level Security (RLS) policies prior to every transaction.',
          ),
        },
        {
          label: t('landing.dpaScreen.c2.b1.label', 'Encryption in Transit & at Rest'),
          text: t(
            'landing.dpaScreen.c2.b1.text',
            'All control-plane communications require TLS 1.3; stored credentials, directory metadata, and audit archives are encrypted at rest with AES-256-GCM (BYOK supported on Enterprise VPC).',
          ),
        },
        {
          label: t('landing.dpaScreen.c2.b2.label', 'Tamper-Evident Auditability'),
          text: t(
            'landing.dpaScreen.c2.b2.text',
            'Security-relevant events are chained and sealed into Merkle root anchors every 60 seconds without exposing raw PII.',
          ),
        },
      ],
    },
    {
      title: t('landing.dpaScreen.c3.title', '3. Authorized Sub-Processors & Regional Residency'),
      paragraphs: [
        t(
          'landing.dpaScreen.c3.p0',
          'Customer grants general authorization for Serafort to engage vetted infrastructure sub-processors bound by written data protection obligations no less protective than this DPA.',
        ),
        t(
          'landing.dpaScreen.c3.p1',
          'Enterprise customers may pin primary data residency to dedicated US or EU VPC regions and receive advance written notice prior to sub-processor additions.',
        ),
      ],
    },
    {
      title: t('landing.dpaScreen.c4.title', '4. International Transfers & Standard Contractual Clauses (SCCs)'),
      paragraphs: [
        t(
          'landing.dpaScreen.c4.p0',
          'Where personal data is transferred outside the EEA, UK, or Switzerland to a jurisdiction without an adequacy decision, the parties rely on the European Commission Standard Contractual Clauses (Module Two: Controller-to-Processor) and UK International Data Transfer Addendum.',
        ),
      ],
    },
    {
      title: t('landing.dpaScreen.c5.title', '5. Security Incident & Breach Notification (24-Hour SLA)'),
      paragraphs: [
        t(
          'landing.dpaScreen.c5.p0',
          'Upon confirming a personal data breach affecting Customer data, Serafort will notify designated security contacts without undue delay and within 24 hours, supplying known scope, affected systems, containment actions, and remediation steps.',
        ),
      ],
    },
    {
      title: t('landing.dpaScreen.c6.title', '6. Data Subject Rights, Deletion & Return'),
      paragraphs: [
        t(
          'landing.dpaScreen.c6.p0',
          'Serafort provides self-service workspace tools and APIs to assist Customers in fulfilling GDPR/CCPA access, rectification, portability, and erasure requests. Upon termination of services, Customer data is exported on request and permanently purged according to the subscribed retention window.',
        ),
      ],
    },
    {
      title: t('landing.dpaScreen.c7.title', '7. Audit Rights & SOC 2 Type II Verification'),
      paragraphs: [
        t(
          'landing.dpaScreen.c7.p0',
          'Serafort undergoes annual independent SOC 2 Type II audits and penetration tests. Customers may request the latest audit report and executive summaries under mutual NDA through our Contact Security form or by emailing our privacy team.',
        ),
      ],
    },
  ]

  return (
    <>
      <title>{t('landing.dpaScreen.seoTitle', `Data Processing Addendum - ${themeConfig.templateName}`)}</title>
      <meta
        name='description'
        content={t(
          'landing.dpaScreen.seoDescription',
          `GDPR Article 28 Data Processing Addendum for ${themeConfig.templateName} Zero-Trust Identity Control Plane.`,
        )}
      />
      <LegalDocumentLayout
        badge={t('landing.dpaScreen.badge', 'GDPR Article 28 · Data Protection')}
        title={t('landing.dpaScreen.title', 'Data Processing Addendum (DPA)')}
        lastUpdated={t('landing.legal.december2026', 'December 2026')}
        introduction={t(
          'landing.dpaScreen.introduction',
          `This Data Processing Addendum outlines how ${themeConfig.templateName} Inc. safeguards, isolates, and processes personal data on behalf of enterprise customers under GDPR, UK GDPR, and CCPA.`,
        )}
        clauses={clauses}
        contactEmail={SERAFORT_CONTACT_CHANNELS.privacyEmail}
        contactHeading={t(
          'landing.dpaScreen.contactHeading',
          'Need a countersigned DPA or sub-processor list?',
        )}
      />
    </>
  )
}

export default DataProcessingAddendum
