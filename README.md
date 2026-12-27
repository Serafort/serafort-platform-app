<div align="center">
  <br>
  <img alt="SeraFort Logo" width="120px" src="https://gravatar.com/cheerfullydedbe38171">
  <h1>Serafort SaaS 🚀</h1>
  <strong>Serafort Multi-Tenant SaaS Framework</strong>
</div>
<br>
<p align="center">
  <a href="#">
    <img src="https://img.shields.io/badge/React-19-blue?logo=react" alt="React 19">
  </a>
  <a href="#">
    <img src="https://img.shields.io/badge/TypeScript-7-blue?logo=typescript" alt="TypeScript">
  </a>
  <a href="#">
    <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite" alt="Vite">
  </a>
  <a href="#">
    <img src="https://img.shields.io/badge/MUI-v7-007FFF?logo=mui" alt="Material UI">
  </a>
</p>

Welcome to the **Serafort SaaS** monorepo, a highly modular, domain-driven decentralized identity and digital services platform. This project serves as the definitive architecture for building secure, scalable React applications with strict module isolation and enterprise-grade Identity and Access Management (IDaaS).

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Releasing](#releasing)

## Project Overview

This workspace uses a **Monorepo** architecture leveraging `pnpm` workspaces. It cleanly separates the host application shell from shared platform utilities and vertical domain modules.

### Monorepo Structure

- **Host Application (`/app`)**: The main entry point (Vite-based) that orchestrates, mounts, and serves dynamic domain modules with granular code splitting.
- **Shared Platform Packages (`/packages/`)**:
  - `shared-types`: Zero-dependency TypeScript types, domain entities, and API contracts.
  - `platform-core`: Utilities, hooks, module assembly, and runtime orchestration.
  - `platform-store`: State management (hydration, encrypted secure storage, Zustand).
  - `authorization`: High-performance permission checker and ABAC/RBAC engine.
  - `layout`: Dedicated UI layout package (Vertical, Horizontal, Blank, and Public shells).
  - `theme`: Global styles, design tokens, AI theme synthesis, and visual effects.
  - `api-contracts` & `auth-contracts`: Strict API, IAM, and Auth type boundaries.
- **Domain Modules (`/packages/modules/`)**:
  - `auth`: Enterprise-grade Identity and Access Management (IDaaS), MFA, Passkey, WebAuthn, SSO, SCIM, and User Directory.
  - `landing`: Public landing pages and onboarding pipelines.
  - `theme`: Tenant branding and theme preset customizer.
  - `dashboard`: Modular multi-tenant widget workspace and layout engine.
  - `widget-studio`: Multi-agent AI widget generation studio with real-time SSE streaming.

## Tech Stack

- **Core:** React 19, TypeScript 7
- **Build Tool:** Vite 7 with modular `manualChunks` code splitting
- **Routing:** React Router v7
- **Styling & UI:** Material UI (MUI) v7, Virtualized React Tables
- **State & Query:** Zustand 5, TanStack React Query 5
- **PWA:** Workbox for offline support and service workers
- **Testing:** Playwright for E2E testing, Vitest for unit testing
- **Package Management:** `pnpm` workspaces

## Getting Started

### Prerequisites

Ensure you have the following installed:

- Node.js (v20.19+ or v22.12+)
- pnpm (v9.x or higher)

### Setup & Installation

1.  **Install Dependencies:** Run this from the root directory to link workspaces and install dependencies.

    ```bash
    pnpm install
    ```

2.  **Configure Local Tenants (Required for Local Dev):** This platform supports multi-tenancy. Update your local hosts file (requires Admin/root):

    ```bash
    node scripts/setup-tenants.js
    ```

3.  **Run Development Server:**
    ```bash
    pnpm run dev
    ```
    Open your browser to `http://tenant1.localhost:5173` (plain `http://localhost:5173` works too when the tenants script hasn't been applied).

## Testing

We rely on **Playwright** for robust End-to-End (E2E) integration tests, specifically for our critical security and authentication flows.

### Running E2E Tests

1.  **Execute the Test Suite:**
    ```bash
    pnpm run test:e2e
    ```
2.  **Auth Module Testing:**
    The E2E suite contains dedicated workflows testing our **IDaaS integration**:
    - Passkey and Device Authentication flows.
    - Multi-Factor Authentication (MFA) enforcement.
    - Passwordless login links and token exchanges.
    - Role-based route guarding (`GuestRoute`, `AuthRoute`, `AdminRoute`).

### Code Quality & Audits

- **Type-Checking:** `pnpm -r run type-check` (verifies 0 TypeScript errors across all 15 packages)
- **Production Build:** `pnpm --filter @cap/app run build` (`tsc -b && vite build`)
- **Unit Tests:** `pnpm -r run test` (`vitest run`)
- **Linting:** `pnpm run lint`
- **Security Audits:** `pnpm run audit:ci` checks dependencies for known vulnerabilities.
- **Circular Dependency Check:** `pnpm run lint:circular` (madge) — also wired into the pre-commit hook.
- **Coupling Analysis:** `node scripts/analyze-coupling.cjs` writes real Ce/Ca/instability metrics to `docs/MODULE_COUPLING_REPORT.md` and verifies architectural boundaries between packages.

## Releasing

`@cap/app` ships as a static site. Pushing a `v*` tag runs the release pipeline
(`.github/workflows/release.yml`): it re-runs the blocking gates, builds against
the production environment, verifies the bundle, and attaches one checksummed
tarball to a GitHub Release. Produce the same package locally with
`pnpm run release:build`. See [docs/release-pipeline.md](docs/release-pipeline.md).

<br>

<p align="center">
  <img alt="SeraFort Avatar" width="150px" src="https://gravatar.com/cheerfullydedbe38171.png">
  <br>
  <strong>Happy Coding</strong> ❤️
</p>

[⬆ Back to Top](#table-of-contents)
