import { AppPaths } from '@serafort/shared-types'

export type LandingPlanId = 'developer' | 'growth' | 'enterprise'

export interface LandingPricingPlan {
  id: LandingPlanId
  name: string
  nameKey: string
  monthlyPrice: number | null
  annualPrice: number | null
  customPriceLabel?: string
  customPriceKey?: string
  summary: string
  summaryKey: string
  features: string[]
  featureKeys: string[]
  ctaLabel: string
  ctaKey: string
  targetPath: string
  highlighted?: boolean
}

export const SERAFORT_PRICING_PLANS: readonly LandingPricingPlan[] = [
  {
    id: 'developer',
    name: 'Developer',
    nameKey: 'landing.pricingTeaser.developer.name',
    monthlyPrice: 0,
    annualPrice: 0,
    summary: 'Up to 1,000 MAU, Passkeys, and 2 MCP Agent policies.',
    summaryKey: 'landing.pricingTeaser.developer.description',
    features: [
      'Up to 1,000 MAU',
      'FIDO2 / WebAuthn Passkeys',
      'PostgreSQL RLS Isolation',
      '2 Active MCP Agent Policies',
      '7-Day Audit Trail',
      'Community Support',
    ],
    featureKeys: [
      'landing.pricingPlans.developer.f0',
      'landing.pricingPlans.developer.f1',
      'landing.pricingPlans.developer.f2',
      'landing.pricingPlans.developer.f3',
      'landing.pricingPlans.developer.f4',
      'landing.pricingPlans.developer.f5',
    ],
    ctaLabel: 'Start Free',
    ctaKey: 'landing.pricingTeaser.developer.cta',
    targetPath: AppPaths.auth.signup,
  },
  {
    id: 'growth',
    name: 'Growth',
    nameKey: 'landing.pricingTeaser.growth.name',
    monthlyPrice: 149,
    annualPrice: 119,
    summary: 'Kernel Postgres RLS, 4-Tier MCP Gates, SSO/SCIM, and 90-day audit anchor.',
    summaryKey: 'landing.pricingTeaser.growth.description',
    features: [
      'Up to 25,000 MAU',
      'Kernel-Level PostgreSQL RLS',
      '4-Tier AI Agent MCP Approval Gates',
      'Enterprise SAML 2.0 / OIDC & SCIM 2.0',
      '90-Day On-Chain Merkle Audit Anchor',
      'Priority Engineering Support',
    ],
    featureKeys: [
      'landing.pricingPlans.growth.f0',
      'landing.pricingPlans.growth.f1',
      'landing.pricingPlans.growth.f2',
      'landing.pricingPlans.growth.f3',
      'landing.pricingPlans.growth.f4',
      'landing.pricingPlans.growth.f5',
    ],
    ctaLabel: 'Get Started',
    ctaKey: 'landing.pricingTeaser.growth.cta',
    targetPath: AppPaths.auth.signup,
    highlighted: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    nameKey: 'landing.pricingTeaser.enterprise.name',
    monthlyPrice: null,
    annualPrice: null,
    customPriceLabel: 'Custom',
    customPriceKey: 'landing.pricingTeaser.enterprise.price',
    summary: 'Dedicated VPC, Edge NFC physical badges, SLA 99.99%, and on-chain audit exports.',
    summaryKey: 'landing.pricingTeaser.enterprise.description',
    features: [
      'Unlimited MAU & Tenant Isolation',
      'Dedicated VPC & BYOK Encryption',
      'Edge NFC DESFire EV3 & Apple Wallet Badges',
      'Global T4 Kill-Switch & Custom Policy Graph',
      '99.99% Uptime SLA & Signed SOC 2 Exports',
      'Dedicated Solutions Architect',
    ],
    featureKeys: [
      'landing.pricingPlans.enterprise.f0',
      'landing.pricingPlans.enterprise.f1',
      'landing.pricingPlans.enterprise.f2',
      'landing.pricingPlans.enterprise.f3',
      'landing.pricingPlans.enterprise.f4',
      'landing.pricingPlans.enterprise.f5',
    ],
    ctaLabel: 'Book Demo',
    ctaKey: 'landing.pricingTeaser.enterprise.cta',
    targetPath: AppPaths.landing.contact,
  },
] as const

export type MatrixValue = boolean | string

export interface SecurityMatrixRow {
  capability: string
  capabilityKey?: string
  developer: MatrixValue
  growth: MatrixValue
  enterprise: MatrixValue
}

export interface SecurityMatrixCategory {
  id: string
  title: string
  titleKey?: string
  shortLabel?: string
  shortLabelKey?: string
  rows: SecurityMatrixRow[]
}

export const SERAFORT_SECURITY_MATRIX: readonly SecurityMatrixCategory[] = [
  {
    id: 'rls',
    title: 'Data Isolation & PostgreSQL RLS',
    titleKey: 'landing.featuresScreen.categories.rls.title',
    shortLabel: 'PostgreSQL RLS',
    shortLabelKey: 'landing.featuresScreen.categories.rls.short',
    rows: [
      {
        capability: 'Kernel-Level PostgreSQL RLS',
        capabilityKey: 'landing.featuresScreen.rows.rls_kernel',
        developer: 'Shared Pool',
        growth: 'Isolated Pool',
        enterprise: 'Dedicated VPC',
      },
      {
        capability: 'Verified Tenant & Agent Claims Injection',
        capabilityKey: 'landing.featuresScreen.rows.rls_claims',
        developer: true,
        growth: true,
        enterprise: true,
      },
      {
        capability: 'Bring Your Own Encryption Key (BYOK)',
        capabilityKey: 'landing.featuresScreen.rows.rls_byok',
        developer: false,
        growth: false,
        enterprise: true,
      },
      {
        capability: 'Multi-Region Active-Active Replication',
        capabilityKey: 'landing.featuresScreen.rows.rls_replication',
        developer: false,
        growth: false,
        enterprise: true,
      },
    ],
  },
  {
    id: 'mcp',
    title: 'AI Agent Governance (4-Tier MCP)',
    titleKey: 'landing.featuresScreen.categories.mcp.title',
    shortLabel: 'MCP Agent Gates',
    shortLabelKey: 'landing.featuresScreen.categories.mcp.short',
    rows: [
      {
        capability: 'Active MCP Agent Policies',
        capabilityKey: 'landing.featuresScreen.rows.mcp_policies',
        developer: '2 Policies',
        growth: 'Unlimited',
        enterprise: 'Unlimited',
      },
      {
        capability: 'T1 Read-Only & T2 Scoped Write Rate Limits',
        capabilityKey: 'landing.featuresScreen.rows.mcp_t1_t2',
        developer: true,
        growth: true,
        enterprise: true,
      },
      {
        capability: 'T3 Privileged Passkey Approval Gates',
        capabilityKey: 'landing.featuresScreen.rows.mcp_t3',
        developer: false,
        growth: true,
        enterprise: true,
      },
      {
        capability: 'T4 Global Kill-Switch & Custom Policy Graph',
        capabilityKey: 'landing.featuresScreen.rows.mcp_t4',
        developer: false,
        growth: 'Standard',
        enterprise: 'Custom SLA',
      },
    ],
  },
  {
    id: 'identity',
    title: 'Human Identity, Passkeys & SSO',
    titleKey: 'landing.featuresScreen.categories.identity.title',
    shortLabel: 'Passkeys & SSO',
    shortLabelKey: 'landing.featuresScreen.categories.identity.short',
    rows: [
      {
        capability: 'Monthly Active Users (MAU)',
        capabilityKey: 'landing.featuresScreen.rows.id_mau',
        developer: '1,000',
        growth: '25,000',
        enterprise: 'Unlimited',
      },
      {
        capability: 'FIDO2 / WebAuthn Hardware Passkeys',
        capabilityKey: 'landing.featuresScreen.rows.id_fido2',
        developer: true,
        growth: true,
        enterprise: true,
      },
      {
        capability: 'SAML 2.0 / OIDC Enterprise SSO',
        capabilityKey: 'landing.featuresScreen.rows.id_sso',
        developer: false,
        growth: true,
        enterprise: true,
      },
      {
        capability: 'SCIM 2.0 Directory Provisioning',
        capabilityKey: 'landing.featuresScreen.rows.id_scim',
        developer: false,
        growth: true,
        enterprise: true,
      },
    ],
  },
  {
    id: 'audit',
    title: 'Cryptographic Audit & Compliance',
    titleKey: 'landing.featuresScreen.categories.audit.title',
    shortLabel: 'Audit & Compliance',
    shortLabelKey: 'landing.featuresScreen.categories.audit.short',
    rows: [
      {
        capability: 'Audit Log Retention',
        capabilityKey: 'landing.featuresScreen.rows.audit_retention',
        developer: '7 Days',
        growth: '90 Days',
        enterprise: '7 Years / Export',
      },
      {
        capability: 'On-Chain Merkle Root Anchoring (60s)',
        capabilityKey: 'landing.featuresScreen.rows.audit_merkle',
        developer: false,
        growth: true,
        enterprise: true,
      },
      {
        capability: 'Signed SOC 2 Type II & HIPAA Reports',
        capabilityKey: 'landing.featuresScreen.rows.audit_soc2',
        developer: false,
        growth: 'On Request',
        enterprise: 'Included',
      },
    ],
  },
  {
    id: 'physical',
    title: 'Physical Access & Edge NFC',
    titleKey: 'landing.featuresScreen.categories.physical.title',
    shortLabel: 'Edge NFC',
    shortLabelKey: 'landing.featuresScreen.categories.physical.short',
    rows: [
      {
        capability: 'Edge NFC Door Controller Sync',
        capabilityKey: 'landing.featuresScreen.rows.phys_sync',
        developer: false,
        growth: 'Add-On',
        enterprise: true,
      },
      {
        capability: 'DESFire EV3 & Apple Wallet Badges',
        capabilityKey: 'landing.featuresScreen.rows.phys_badges',
        developer: false,
        growth: false,
        enterprise: true,
      },
      {
        capability: 'Uptime SLA & Dedicated Architect',
        capabilityKey: 'landing.featuresScreen.rows.phys_sla',
        developer: 'Best Effort',
        growth: '99.9%',
        enterprise: '99.99% SLA',
      },
    ],
  },
] as const

export interface LandingFaqItem {
  question: string
  questionKey?: string
  answer: string
  answerKey?: string
}

export const SERAFORT_PRICING_FAQS: readonly LandingFaqItem[] = [
  {
    question: "What's included in the Developer tier?",
    questionKey: 'landing.pricingScreen.faqs.f0.q',
    answer:
      'The Developer tier is free forever for up to 1,000 MAU and includes FIDO2 / WebAuthn Passkeys, PostgreSQL RLS tenant isolation, 2 active MCP Agent policies, and a 7-day audit trail.',
    answerKey: 'landing.pricingScreen.faqs.f0.a',
  },
  {
    question: 'How do annual billing discounts work?',
    questionKey: 'landing.pricingScreen.faqs.f1.q',
    answer:
      'Switching to annual billing saves 20% on Growth ($119/month billed annually instead of $149/month). Any remaining credit from a monthly cycle is prorated automatically.',
    answerKey: 'landing.pricingScreen.faqs.f1.a',
  },
  {
    question: 'Can we start on Growth and move to an Enterprise VPC later?',
    questionKey: 'landing.pricingScreen.faqs.f2.q',
    answer:
      'Yes. Your PostgreSQL RLS policies, Passkey credentials, SCIM connectors, and MCP Agent governance rules migrate cleanly to a dedicated VPC with zero credential re-enrollment.',
    answerKey: 'landing.pricingScreen.faqs.f2.a',
  },
  {
    question: 'How are T3 Privileged MCP approval gates billed?',
    questionKey: 'landing.pricingScreen.faqs.f3.q',
    answer:
      'All 4-Tier MCP approval gates are included in Growth and Enterprise plans with no per-signature surcharge. You only scale when your human MAU or dedicated infrastructure needs grow.',
    answerKey: 'landing.pricingScreen.faqs.f3.a',
  },
] as const

export const SERAFORT_SECURITY_FAQS: readonly LandingFaqItem[] = [
  {
    question: 'How does Kernel-Level PostgreSQL RLS prevent cross-tenant leaks?',
    questionKey: 'landing.featuresScreen.faqs.f0.q',
    answer:
      'Serafort injects cryptographically verified tenant and agent claims directly into each Postgres connection pool transaction via session settings. Even if an application query omits a WHERE clause, the database kernel enforces isolation.',
    answerKey: 'landing.featuresScreen.faqs.f0.a',
  },
  {
    question: 'What happens if a T3 MCP Agent tool call times out?',
    questionKey: 'landing.featuresScreen.faqs.f1.q',
    answer:
      'Every privileged MCP approval request carries a short TTL. If no human completes the WebAuthn Passkey assertion before expiration, the gate fails closed and seals the timeout event into the audit chain.',
    answerKey: 'landing.featuresScreen.faqs.f1.a',
  },
  {
    question: 'Are Edge NFC badges tied to the same IAM policy graph?',
    questionKey: 'landing.featuresScreen.faqs.f2.q',
    answer:
      'Yes. DESFire EV3 and Apple Wallet credentials share the same identity graph as your human SSO sessions and AI agents, so revoking a user or role disables physical vault access immediately.',
    answerKey: 'landing.featuresScreen.faqs.f2.a',
  },
  {
    question: 'Can we export tamper-evident audit proofs for external auditors?',
    questionKey: 'landing.featuresScreen.faqs.f3.q',
    answer:
      'Growth and Enterprise plans anchor Merkle roots every 60 seconds. Enterprise customers can export signed SOC 2 Type II and HIPAA evidence bundles directly from the control plane.',
    answerKey: 'landing.featuresScreen.faqs.f3.a',
  },
] as const

export const SERAFORT_CONTACT_CHANNELS = {
  salesEmail: 'sales@serafort.com',
  securityEmail: 'security@serafort.com',
  privacyEmail: 'privacy@serafort.com',
  legalEmail: 'legal@serafort.com',
} as const

export interface TelemetrySpecItem {
  metric: string
  label: string
  labelKey: string
  detail: string
  detailKey: string
}

export const SERAFORT_TELEMETRY_SPECS: readonly TelemetrySpecItem[] = [
  {
    metric: '0.12ms',
    label: 'Median RLS Enforcement',
    labelKey: 'landing.aboutScreen.telemetry.t0.label',
    detail: 'Kernel-level Postgres claim injection',
    detailKey: 'landing.aboutScreen.telemetry.t0.detail',
  },
  {
    metric: '4-Tier',
    label: 'MCP Agent Control Plane',
    labelKey: 'landing.aboutScreen.telemetry.t1.label',
    detail: 'Read, scoped write, passkey gate, kill-switch',
    detailKey: 'landing.aboutScreen.telemetry.t1.detail',
  },
  {
    metric: '60s',
    label: 'Merkle Audit Anchor',
    labelKey: 'landing.aboutScreen.telemetry.t2.label',
    detail: 'Tamper-evident on-chain sealing cadence',
    detailKey: 'landing.aboutScreen.telemetry.t2.detail',
  },
  {
    metric: '38ms',
    label: 'Edge NFC Tap Latency',
    labelKey: 'landing.aboutScreen.telemetry.t3.label',
    detail: 'DESFire EV3 & Apple Wallet sync',
    detailKey: 'landing.aboutScreen.telemetry.t3.detail',
  },
] as const

export interface AboutPillarItem {
  id: 'isolation' | 'cryptography' | 'physical'
  title: string
  titleKey: string
  description: string
  descriptionKey: string
}

export const SERAFORT_ABOUT_PILLARS: readonly AboutPillarItem[] = [
  {
    id: 'isolation',
    title: 'Kernel-First Isolation',
    titleKey: 'landing.aboutScreen.pillars.isolation.title',
    description:
      'Tenant boundaries are enforced inside PostgreSQL RLS rather than fragile middleware conditionals, eliminating entire classes of cross-tenant exposure.',
    descriptionKey: 'landing.aboutScreen.pillars.isolation.description',
  },
  {
    id: 'cryptography',
    title: 'Hardware-Bound Proof',
    titleKey: 'landing.aboutScreen.pillars.cryptography.title',
    description:
      'Every human sign-in and privileged Tier 3 AI agent action requires phishing-resistant FIDO2 / WebAuthn signatures backed by tamper-evident audit roots.',
    descriptionKey: 'landing.aboutScreen.pillars.cryptography.description',
  },
  {
    id: 'physical',
    title: 'Unified Physical Edge',
    titleKey: 'landing.aboutScreen.pillars.physical.title',
    description:
      'Bring server rooms, labs, and offices onto the exact same authorization graph as your cloud APIs using DESFire EV3 and Apple Wallet NFC badges.',
    descriptionKey: 'landing.aboutScreen.pillars.physical.description',
  },
] as const

export interface EngineeringLeader {
  initials: string
  name: string
  role: string
  roleKey: string
  focus: string
  focusKey: string
}

export const SERAFORT_ENGINEERING_TEAM: readonly EngineeringLeader[] = [
  {
    initials: 'AM',
    name: 'Amine Mansouri',
    role: 'Founder & Chief Architect',
    roleKey: 'landing.aboutScreen.team.m0.role',
    focus: 'Identity planes & PostgreSQL RLS',
    focusKey: 'landing.aboutScreen.team.m0.focus',
  },
  {
    initials: 'CL',
    name: 'Claire Laurent',
    role: 'VP of Cryptography',
    roleKey: 'landing.aboutScreen.team.m1.role',
    focus: 'WebAuthn, FIDO2 & Merkle anchoring',
    focusKey: 'landing.aboutScreen.team.m1.focus',
  },
  {
    initials: 'DR',
    name: 'David Reyes',
    role: 'Head of Agent Governance',
    roleKey: 'landing.aboutScreen.team.m2.role',
    focus: '4-Tier MCP protocols & policy graphs',
    focusKey: 'landing.aboutScreen.team.m2.focus',
  },
  {
    initials: 'SK',
    name: 'Sora Kim',
    role: 'Director of Edge Security',
    roleKey: 'landing.aboutScreen.team.m3.role',
    focus: 'DESFire EV3 & physical NFC access',
    focusKey: 'landing.aboutScreen.team.m3.focus',
  },
] as const
