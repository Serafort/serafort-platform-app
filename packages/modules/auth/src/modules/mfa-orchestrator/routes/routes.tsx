import React from 'react'
import { AuthRouteConfig } from '@serafort/platform-core'
import Path from '../screens/path'
import {
  createAdminRoute,
  createAuthRoute,
  createGuestRoute,
  createPublicRoute,
} from '../../../routes/routeHelpers'

// ---------------------------------------------------------------------------
// MFA
// ---------------------------------------------------------------------------
const MFASetupScreen = React.lazy(() => import('../screens/mfa/MFASetupScreen'))

const MFAVerificationScreen = React.lazy(() => import('../screens/mfa/MFAVerificationScreen'))


// ---------------------------------------------------------------------------
// Passkeys – internal screens
// ---------------------------------------------------------------------------
const PasskeyLoginOption = React.lazy(() => import('../screens/passkey/PasskeyLoginOption'))


const PasskeyRegistrationPrompt = React.lazy(
  () => import('../screens/passkey/PasskeyRegistrationPrompt'),
)
const PasskeySetup = React.lazy(() => import('../screens/passkey/PasskeySetup'))


// ---------------------------------------------------------------------------
// Platform Auth
// ---------------------------------------------------------------------------
const PlatformAuthLogin = React.lazy(() => import('../screens/platform/PlatformAuthLogin'))
const PlatformAuthRegister = React.lazy(() => import('../screens/platform/PlatformAuthRegister'))

export const mfaOrchestratorRouteConfig: AuthRouteConfig[] = [
  // --- MFA flows ---
  createAuthRoute(Path.mfa.setup, <MFASetupScreen />, { layout: 'noLayout' }),
  createPublicRoute(Path.mfa.verification, <MFAVerificationScreen />),

  // --- Passkey flows ---
  createGuestRoute(Path.passkey.login, <PasskeyLoginOption />),
  createAuthRoute(Path.passkey.prompt, <PasskeyRegistrationPrompt />, { layout: 'noLayout' }),
  createAdminRoute(Path.passkey.setup, <PasskeySetup />),

  createPublicRoute(Path.platform.login, <PlatformAuthLogin />),
  createAuthRoute(Path.platform.register, <PlatformAuthRegister />, { layout: 'noLayout' }),]
