import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

// Configuration des délais d'attente (en millisecondes)
// Un délai élevé garantit que les lazy chunks React, animations framer-motion,
// polices de caractères et images haute résolution sont complètement chargés et visibles.
const PAGE_LOAD_DELAY_MS = 2500;       // Délai après chargement de la page (animations d'entrée, framer-motion, transitions CSS)
const VIEWPORT_RESIZE_DELAY_MS = 1500; // Délai après chaque changement de viewport (layout desktop/tablette/mobile)
const ACTION_DELAY_MS = 500;           // Délai après une action spécifique (hover, clic)
const DATA_LOADING_TIMEOUT_MS = 15000; // Délai max d'attente pour la résolution des requêtes asynchrones et disparition des spinners/skeletons

// 1. Définition des pages à capturer et de leur dossier de destination
// Cette liste inclut de manière exhaustive toutes les interfaces du module Auth (@serafort/module-auth)
const SCREENSHOT_CONFIG = [
  {
    folder: 'auth-authentication-core',
    pages: [
      { name: 'signin', url: 'http://localhost:5173/auth/sign-in' },
      { name: 'signup', url: 'http://localhost:5173/auth/sign-up' },
      { name: 'check-email', url: 'http://localhost:5173/auth/verify-email-confirmation' },
      { name: 'email-verification', url: 'http://localhost:5173/auth/verification/email-sent' },
      { name: 'link-expired', url: 'http://localhost:5173/auth/verification-link-expired' },
      { name: 'registration-success', url: 'http://localhost:5173/auth/registration-success' },
      { name: 'email-verified-success', url: 'http://localhost:5173/auth/verify-email/success' },
      { name: 'forgot-password', url: 'http://localhost:5173/auth/recovery/forgot-password' },
      { name: 'password-reset-success', url: 'http://localhost:5173/auth/recovery/password-reset-success' },
      { name: 'email-change-status', url: 'http://localhost:5173/auth/email/change-status' },
      { name: 'email-change-success', url: 'http://localhost:5173/auth/email/change-success' },
      { name: 'email-change-failed', url: 'http://localhost:5173/auth/email/change-failed' },
      { name: 'device-code', url: 'http://localhost:5173/auth/device/code' },
      { name: 'join-organization', url: 'http://localhost:5173/auth/join-organization' },
    ],
    requiresAuth: false,
  },
  {
    folder: 'auth-identity-broker',
    pages: [
      { name: 'oidc-config-browser', url: 'http://localhost:5173/auth/sso/oidc-config' },
      { name: 'oidc-client-create', url: 'http://localhost:5173/auth/sso/oidc-config/create' },
      { name: 'oidc-login-prompt', url: 'http://localhost:5173/auth/sso/oidc-prompt' },
      { name: 'oidc-wait', url: 'http://localhost:5173/auth/sso/oidc/wait' },
      { name: 'saml-config-dashboard', url: 'http://localhost:5173/auth/sso/saml-config' },
      { name: 'saml-metadata-browser', url: 'http://localhost:5173/auth/sso/saml-browser' },
      { name: 'saml-metadata-display', url: 'http://localhost:5173/auth/sso/saml-metadata' },
      { name: 'saml-wait', url: 'http://localhost:5173/auth/sso/saml/wait' },
      { name: 'saml-sso-initiation', url: 'http://localhost:5173/auth/sso/login' },
      { name: 'auth-wait', url: 'http://localhost:5173/auth/sso/wait' },
      { name: 'permission-consent', url: 'http://localhost:5173/auth/sso/consent' },
      { name: 'provider-selection', url: 'http://localhost:5173/auth/sso/select-provider' },
      { name: 'jwks-management', url: 'http://localhost:5173/auth/sso/jwks' },
      { name: 'ssf-configuration', url: 'http://localhost:5173/auth/sso/ssf-config' },
      { name: 'provisioning', url: 'http://localhost:5173/admin/provisioning' },
      { name: 'scim', url: 'http://localhost:5173/admin/provisioning/scim' },
      { name: 'sync-logs', url: 'http://localhost:5173/admin/provisioning/logs' },
      { name: 'caep-event-console', url: 'http://localhost:5173/admin/identity/shared-signals' },
    ],
    requiresAuth: true,
  },
  {
    folder: 'auth-authorization-engine',
    pages: [
      { name: 'api-tokens-dashboard', url: 'http://localhost:5173/auth/api-tokens' },
      { name: 'create-basic-token', url: 'http://localhost:5173/auth/api-tokens/create/basic' },
      { name: 'create-restrictions-token', url: 'http://localhost:5173/auth/api-tokens/create/restrictions' },
      { name: 'security-warning', url: 'http://localhost:5173/auth/api-tokens/security-warning' },
      { name: 'machine-identities', url: 'http://localhost:5173/admin/machine-identities' },
      { name: 'roles', url: 'http://localhost:5173/admin/roles' },
      { name: 'permissions', url: 'http://localhost:5173/admin/permissions' },
      { name: 'policy-canvas', url: 'http://localhost:5173/admin/policies/canvas' },
      { name: 'domain-verification', url: 'http://localhost:5173/admin/domain-verification' },
    ],
    requiresAuth: true,
  },
  {
    folder: 'auth-mfa-orchestrator',
    pages: [
      { name: 'mfa-setup', url: 'http://localhost:5173/auth/mfa/setup' },
      { name: 'mfa-setup-sms', url: 'http://localhost:5173/auth/mfa/setup/sms' },
      { name: 'mfa-verify', url: 'http://localhost:5173/auth/mfa/verify' },
      { name: 'mfa-management', url: 'http://localhost:5173/auth/mfa/manage' },
      { name: 'passkey-login', url: 'http://localhost:5173/auth/passkey/login' },
      { name: 'passkey-management', url: 'http://localhost:5173/auth/passkey/management' },
      { name: 'passkey-recovery', url: 'http://localhost:5173/auth/passkey/recovery' },
      { name: 'passkey-prompt', url: 'http://localhost:5173/auth/passkey/prompt' },
      { name: 'passkey-setup', url: 'http://localhost:5173/auth/passkey/setup' },
      { name: 'passkey-usage-stats', url: 'http://localhost:5173/auth/passkey/usage-stats' },
      { name: 'platform-login', url: 'http://localhost:5173/auth/platform/login' },
      { name: 'platform-register', url: 'http://localhost:5173/auth/platform/register' },
    ],
    requiresAuth: true,
  },
  {
    folder: 'auth-session-manager',
    pages: [
      { name: 'account-overview', url: 'http://localhost:5173/auth/account' },
      { name: 'active-sessions', url: 'http://localhost:5173/auth/account/active-sessions' },
      { name: 'change-password', url: 'http://localhost:5173/auth/account/password/change' },
      { name: 'activity-timeline', url: 'http://localhost:5173/auth/account/activity-timeline' },
    ],
    requiresAuth: true,
  },
  {
    folder: 'auth-user-directory',
    pages: [
      { name: 'organizations-list', url: 'http://localhost:5173/organizations' },
      { name: 'org-domain-verification', url: 'http://localhost:5173/organizations/domain-verification' },
      { name: 'admin-users-list', url: 'http://localhost:5173/admin/users' },
      { name: 'admin-data-export', url: 'http://localhost:5173/admin/user/data-export' },
      { name: 'compliance-reports', url: 'http://localhost:5173/admin/compliance/reports' },
      { name: 'profile-view', url: 'http://localhost:5173/profile' },
      { name: 'linked-accounts', url: 'http://localhost:5173/profile/linked-accounts' },
      { name: 'change-email', url: 'http://localhost:5173/user/change-email' },
      { name: 'user-data-export', url: 'http://localhost:5173/user/data-export' },
      { name: 'deactivate-account', url: 'http://localhost:5173/user/deactivate' },
      { name: 'delete-account', url: 'http://localhost:5173/user/delete' },
      { name: 'email-change-status', url: 'http://localhost:5173/user/email-change-status' },
      { name: 'initiate-email-change', url: 'http://localhost:5173/user/initiate-email-change' },
      { name: 'privacy', url: 'http://localhost:5173/account/privacy' },
      { name: 'erasure', url: 'http://localhost:5173/account/privacy/erasure' },
    ],
    requiresAuth: true,
  },
  {
    folder: 'auth-billing-and-access',
    pages: [
      { name: 'billing-overview', url: 'http://localhost:5173/dashboard/billing' },
      { name: 'billing-upgrade', url: 'http://localhost:5173/dashboard/billing/upgrade' },
      { name: 'access-cards', url: 'http://localhost:5173/admin/access-control/cards' },
      { name: 'access-points', url: 'http://localhost:5173/admin/access-control/points' },
      { name: 'access-logs', url: 'http://localhost:5173/admin/access-control/logs' },
    ],
    requiresAuth: true,
  },
  {
    folder: 'auth-platform-cluster',
    pages: [
      { name: 'dev-dashboard', url: 'http://localhost:5173/admin/developer' },
      { name: 'dev-application', url: 'http://localhost:5173/admin/developer/application' },
      { name: 'dev-app-detail-view', url: 'http://localhost:5173/admin/developer/application-detail-view' },
      { name: 'module-management', url: 'http://localhost:5173/admin/developer/module-management' },
      { name: 'scopes-registry', url: 'http://localhost:5173/admin/developer/scopes-registry' },
      { name: 'dev-webhooks', url: 'http://localhost:5173/admin/developer/webhooks' },
      { name: 'monitor-dashboard', url: 'http://localhost:5173/admin/monitoring' },
      { name: 'monitor-events', url: 'http://localhost:5173/admin/monitoring/events' },
      { name: 'email-testing', url: 'http://localhost:5173/admin/monitoring/email-testing' },
      { name: 'export-audit', url: 'http://localhost:5173/admin/monitoring/export-audit' },
      { name: 'mfa-analytics', url: 'http://localhost:5173/admin/monitoring/mfa-analytics' },
      { name: 'real-time', url: 'http://localhost:5173/admin/monitoring/real-time-events' },
      { name: 'health', url: 'http://localhost:5173/admin/monitoring/health' },
      { name: 'security-health', url: 'http://localhost:5173/admin/monitoring/security-health' },
      { name: 'audit-chain', url: 'http://localhost:5173/admin/monitoring/audit-chain' },
      { name: 'anchors', url: 'http://localhost:5173/admin/monitoring/anchors' },
      { name: 'queues', url: 'http://localhost:5173/admin/monitoring/queues' },
      { name: 'anomalies', url: 'http://localhost:5173/admin/monitoring/anomalies' },
      { name: 'alerts', url: 'http://localhost:5173/admin/monitoring/alerts' },
      { name: 'sys-browser-not-supported', url: 'http://localhost:5173/system/browser-not-supported' },
      { name: 'sys-csrf-error', url: 'http://localhost:5173/system/csrf-error' },
      { name: 'sys-maintenance', url: 'http://localhost:5173/system/maintenance' },
      { name: 'sys-unauthorized', url: 'http://localhost:5173/system/unauthorized' },
      { name: 'sys-forbidden', url: 'http://localhost:5173/system/forbidden' },
      { name: 'sys-too-many-requests', url: 'http://localhost:5173/system/too-many-requests' },
    ],
    requiresAuth: true, // Note: system pages might not strictly require auth, but mostly accessed when auth'd or fallback
  }
];

// 2. Définition des résolutions (Viewports) à tester
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 667 }
];

// 3. Fonction d'authentification réutilisable
async function authenticate(page) {
  console.log('🔒 Authentification en cours...');
  await page.goto('http://localhost:5173/auth/sign-in', { waitUntil: 'domcontentloaded' });
  
  // Attendre que le formulaire soit hydraté et visible
  const emailInput = page.locator('input[name="email"], input[type="email"], #email').first();
  await emailInput.waitFor({ state: 'visible', timeout: 15000 });
  await emailInput.fill('admin@example.com');
  
  // Laisser le debounce SSO (500ms) se terminer pour éviter que le champ mot de passe ne soit désactivé/réinitialisé
  await page.waitForTimeout(800);
  
  const passwordInput = page.locator('input[name="password"], input[type="password"], #password').first();
  await passwordInput.waitFor({ state: 'visible', timeout: 15000 });
  await passwordInput.fill('TestPassword123!');
  
  // Cliquer sur le bouton de connexion
  await page.locator('button[type="submit"]').click();
  
  // Attendre la redirection SPA post-authentification (vers /auth/account ou /admin/users)
  await page.waitForFunction(() => !window.location.pathname.includes('/auth/sign-in'), null, { timeout: 15000 });
  await page.waitForTimeout(1000);
  console.log(`🔓 Connecté avec succès ! (Redirigé vers ${page.url()})`);
}

async function runCapture() {
  // Lance le navigateur en arrière-plan
  const browser = await chromium.launch();
  
  // On crée un contexte qui conservera les cookies/session de connexion
  const context = await browser.newContext();
  const page = await context.newPage();

  const baseDir = path.join(process.cwd(), 'screenshots');

  console.log('🚀 Début de la capture des écrans...');
  
  let isAuthenticated = false;

  for (const group of SCREENSHOT_CONFIG) {
    // Crée le sous-dossier s'il n'existe pas
    const targetFolder = path.join(baseDir, group.folder);
    if (!fs.existsSync(targetFolder)) {
      fs.mkdirSync(targetFolder, { recursive: true });
    }

    for (const targetPage of group.pages) {
      // Authentification à la volée si nécessaire et pas encore faite
      if (group.requiresAuth && !isAuthenticated) {
        try {
          await authenticate(page);
          isAuthenticated = true;
        } catch (error) {
          console.error(`❌ Échec de l'authentification:`, error.message);
          continue; // On passe aux pages suivantes si l'auth échoue
        }
      }

      console.log(`\n📷 Navigation vers : ${targetPage.url}`);
      
      try {
        await page.goto(targetPage.url, { waitUntil: 'load' }).catch(async () => {
          await page.goto(targetPage.url, { waitUntil: 'domcontentloaded' });
        });
        await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});

        // 1. Laisser le temps à React Router de charger les chunks lazy et de monter les hooks de données
        await page.waitForTimeout(1000);

        // 2. Attendre la résolution des requêtes de données et la disparition des spinners / skeletons
        // (sauf pour les pages qui sont expressément des écrans d'attente SSO / redirection)
        const isWaitScreen = targetPage.name.includes('wait');
        if (!isWaitScreen) {
          await page.waitForFunction(() => {
            const spinners = document.querySelectorAll('.MuiCircularProgress-root');
            const skeletons = document.querySelectorAll('.MuiSkeleton-root');
            const linears = document.querySelectorAll('.MuiLinearProgress-root');
            const busy = document.querySelectorAll('[aria-busy="true"]');
            return spinners.length === 0 && skeletons.length === 0 && linears.length === 0 && busy.length === 0;
          }, null, { timeout: DATA_LOADING_TIMEOUT_MS }).catch(() => {
            console.log(`   ⏳ Fin d'attente des indicateurs de chargement pour ${targetPage.name}`);
          });
        }

        // 3. Attendre que les images et les polices soient prêtes
        await page.evaluate(async () => {
          if (document.fonts && document.fonts.ready) {
            await document.fonts.ready;
          }
          const images = Array.from(document.querySelectorAll('img'));
          await Promise.all(
            images.map((img) => {
              if (img.complete) return Promise.resolve();
              return new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
              });
            })
          );
        }).catch(() => {});

        // 4. Délai de stabilisation élevé pour les animations d'entrée (Framer Motion, transitions CSS, etc.)
        await page.waitForTimeout(PAGE_LOAD_DELAY_MS);
        
        for (const viewport of VIEWPORTS) {
          await page.setViewportSize({ width: viewport.width, height: viewport.height });
          
          // Attendre que le responsive et le layout se stabilisent après redimensionnement
          await page.waitForTimeout(VIEWPORT_RESIZE_DELAY_MS);
          
          // Exécuter l'action spécifique à la page (clic, hover, etc.) si elle existe
          if (targetPage.actionBeforeScreenshot) {
            console.log(`   ⚙️ Application de l'état spécifique (hover/click)...`);
            await targetPage.actionBeforeScreenshot(page);
            await page.waitForTimeout(ACTION_DELAY_MS);
          }
          
          const fileName = `${targetPage.name}-${viewport.name}.png`;
          const filePath = path.join(targetFolder, fileName);
          
          await page.screenshot({ 
            path: filePath,
            fullPage: true // Capture toute la page, même s'il y a un scroll
          });
          
          console.log(`   💾 Sauvegardé : screenshots/${group.folder}/${fileName}`);
          
          // Si tu testes des états hover, il est parfois nécessaire de réinitialiser la souris
          // pour ne pas impacter le prochain screenshot du viewport
          await page.mouse.move(0, 0); 
        }
      } catch (error) {
        console.error(`❌ Erreur lors de la capture de ${targetPage.url}:`, error.message);
      }
    }
  }

  await browser.close();
  console.log('\n✅ Toutes les captures ont été générées avec succès !');
}

runCapture();
