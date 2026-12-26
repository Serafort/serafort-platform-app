import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'
import mkcert from 'vite-plugin-mkcert'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// __dirname = <boilerplate>/app
// workspaceRoot = <boilerplate>          (packages/, node_modules/ live here)
const workspaceRoot = path.resolve(__dirname, '..')

// Security response headers applied to the Vite dev server and `vite preview`.
// Production hosting must send the same set (see app/public/_headers).
const securityHeaders: Record<string, string> = {
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob:; font-src 'self' https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline'; connect-src 'self' https: ws: wss:; worker-src 'self' blob:; frame-src 'self'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
}

let vitePWA: ((options?: any) => Plugin | Plugin[]) | null = null
try {
  const require = createRequire(import.meta.url)
  require.resolve('vite-plugin-pwa')
  const mod = await import('vite-plugin-pwa')
  vitePWA = mod.VitePWA
} catch {
  console.warn('[vite.config] vite-plugin-pwa not found — PWA features disabled for this session.')
}

// ── Smart Auth Module Detection ──────────────────────────────────────────────
const authModulePath = path.resolve(workspaceRoot, 'packages/modules/auth/src')
const authExists = fs.existsSync(authModulePath)
const authShimPath = path.resolve(workspaceRoot, 'packages/platform-core/src/stubs/auth-shim.tsx')

if (!authExists) {
  console.info(
    `[vite.config] @serafort/module-auth not found at ${authModulePath}. Using shim fallback.`,
  )
}

// https://vite.dev/config/
export default defineConfig({
  envDir: workspaceRoot,
  plugins: [
    react(),
    ...(process.env.HTTPS === 'true'
      ? [
          mkcert({
            // Explicitly list all custom domains so the plugin generates a cert
            // with the correct Subject Alternative Names (SANs).
            // Without this, only `localhost` gets a SAN → ERR_CERT_COMMON_NAME_INVALID.
            hosts: ['gldeveloper.test', 'localhost', '192.168.137.1'],
          }),
        ]
      : []),
    ...(vitePWA
      ? [
          (vitePWA as any)({
            registerType: 'autoUpdate',
            injectRegister: 'auto',
            devOptions: {
              enabled: true,
            },
            // Serafort brand kit (serafort_brand/brand-kit/web/site.webmanifest).
            // Keep name/colours in sync with app/index.html and @serafort/theme.
            manifest: {
              name: 'Serafort',
              short_name: 'Serafort',
              description: 'Secure Identities. Stronger Futures.',
              start_url: '/',
              scope: '/',
              display: 'standalone',
              background_color: '#031433',
              theme_color: '#031433',
              icons: [
                { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
                { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
                {
                  src: '/icons/maskable-icon.png',
                  sizes: '512x512',
                  type: 'image/png',
                  purpose: 'maskable',
                },
              ],
            },
            workbox: {
              maximumFileSizeToCacheInBytes: 6 * 1024 * 1024, // 6 MiB — covers largest vendor chunk
              runtimeCaching: [
                {
                  urlPattern: /\.(?:js|css|json)$/i,
                  handler: 'StaleWhileRevalidate',
                  options: {
                    cacheName: 'static-assets',
                  },
                },
              ],
              // CRITICAL: never cache API routes
              navigateFallbackDenylist: [/^\/api\//],
            },
          }),
        ]
      : []),
  ],
  resolve: {
    alias: [
      // ── Auth Module Catch-all ──
      {
        find: '@serafort/module-auth',
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src')
          : authShimPath,
      },
      {
        find: /^@serafort\/module-auth\/(.*)$/,
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/$1')
          : authShimPath,
      },
      // ── Internal Auth Aliases ──
      {
        find: /^@auth\/(authentication-core|authorization-engine|developer-console|identity-broker|mfa-orchestrator|passwordless-service|platform-cluster|session-manager|user-directory)(\/.*)?$/,
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/modules/$1$2')
          : authShimPath,
      },
      {
        find: /^@auth\/(.*)$/,
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/$1')
          : authShimPath,
      },
      {
        find: '@auth',
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src')
          : authShimPath,
      },
      {
        find: /^@idaas\/(.*)$/,
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/modules/$1')
          : authShimPath,
      },
      {
        find: '@idaas',
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/modules')
          : authShimPath,
      },
      {
        find: /^@\/routes\/(.*)$/,
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/routes/$1')
          : authShimPath,
      },
      {
        find: '@/routes',
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/routes')
          : authShimPath,
      },
      {
        find: /^@\/modules\/(.*)$/,
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/modules/$1')
          : authShimPath,
      },
      {
        find: '@/modules',
        replacement: authExists
          ? path.resolve(workspaceRoot, 'packages/modules/auth/src/modules')
          : authShimPath,
      },

      // ── Workspace source package aliases ─────────────────────────────────────
      { find: '@serafort/layout', replacement: path.resolve(workspaceRoot, 'packages/layout/src') },
      {
        find: '@serafort/authorization',
        replacement: path.resolve(workspaceRoot, 'packages/authorization/src'),
      },
      { find: '@serafort/theme', replacement: path.resolve(workspaceRoot, 'packages/theme/src') },
      {
        find: '@serafort/api-contracts',
        replacement: path.resolve(workspaceRoot, 'packages/api-contracts/src'),
      },
      {
        find: '@serafort/auth-contracts',
        replacement: path.resolve(workspaceRoot, 'packages/auth-contracts/src'),
      },
      {
        find: '@serafort/shared-types',
        replacement: path.resolve(workspaceRoot, 'packages/shared-types/src'),
      },
      {
        find: '@serafort/platform-core',
        replacement: path.resolve(workspaceRoot, 'packages/platform-core/src'),
      },
      {
        find: '@serafort/platform-store',
        replacement: path.resolve(workspaceRoot, 'packages/platform-store/src'),
      },

      // ── Feature Modules (Dynamic for existing modules) ──────────────────────
      {
        find: '@serafort/module-landing',
        replacement: path.resolve(workspaceRoot, 'packages/modules/landing/src'),
      },
      {
        find: /^@serafort\/module-([a-z0-9-]+)$/,
        replacement: path.resolve(workspaceRoot, 'packages/modules/$1/src'),
      },

      // ── App-local catch-alls (LAST — least specific) ──────────────────────────
      { find: '@', replacement: path.resolve(__dirname, './src') },
      { find: 'src', replacement: path.resolve(__dirname, './src') },
      { find: 'app', replacement: path.resolve(__dirname, './src') },
    ],
    dedupe: [
      'react',
      'react-dom',
      'react-router-dom',
      'react-use',
      '@tanstack/react-query',
      '@tanstack/react-query-devtools',
      '@tanstack/react-table',
      '@tanstack/react-virtual',
      '@tanstack/match-sorter-utils',
      '@mui/material',
      '@emotion/react',
      '@emotion/styled',
      'zustand',
      '@serafort/platform-core',
      '@serafort/platform-store',
    ],
  },
  optimizeDeps: {
    force: true, // Force Vite to clear its cache and re-bundle @mui/system
    include: [
      '@tanstack/react-query',
      '@tanstack/react-query-devtools',
      'react-toastify',
      'recharts',
    ],
    // Exclude workspace source packages — they are TypeScript source-linked
    exclude: [
      '@serafort/layout',
      '@serafort/authorization',
      '@serafort/theme',
      '@serafort/api-contracts',
      '@serafort/auth-contracts',
      '@serafort/shared-types',
      '@serafort/platform-core',
      '@serafort/platform-store',
      '@serafort/module-auth',
      '@serafort/module-admin',
      '@serafort/module-landing',
      '@serafort/module-widget-studio',
      '@serafort/module-sandbox',
      '@serafort/module-user',
      '@serafort/module-kyc',
      '@serafort/module-digital-id',
      '@serafort/module-civil-registry',
      '@serafort/module-monitoring-alerts',
      '@serafort/module-blockchain-idaas',
      '@serafort/module-mfa',
    ],
  },
  preview: {
    headers: securityHeaders,
  },
  server: {
    headers: securityHeaders,
    // Use the custom domain as the bind host so Vite binds to gldeveloper.test
    // (which resolves to 127.0.0.1 via /etc/hosts). The mkcert plugin also
    // auto-adds a string `server.host` to the cert SANs (boolean `true` is ignored).
    host: true,
    port: Number(process.env.PORT) || 5173,
    strictPort: false,
    allowedHosts: ['192.168.137.1', 'gldeveloper.test', 'localhost', '127.0.0.1'],
    proxy: {
      '/api': {
        target: 'http://localhost:3333',
        changeOrigin: true,
        configure: (proxy) => {
          // SECURITY NOTE (Finding 4.4): This dev proxy forwards client Host as x-tenant-host for local dev.
          // Production reverse proxies / edge ingress MUST NOT trust or forward client-supplied Host headers
          // as tenant identifiers without edge signature or session-token claims.
          proxy.on('proxyReq', (proxyReq, req) => {
            if (req.headers.host) {
              proxyReq.setHeader('x-tenant-host', req.headers.host)
            }
          })
        },
      },
      '/tenants': {
        target: 'http://localhost:3333',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            if (req.headers.host) {
              proxyReq.setHeader('x-tenant-host', req.headers.host)
            }
          })
        },
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // ── Vendor splits — keeps the main entry chunk slim ───────────────────────
          if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts'
          if (id.includes('framer-motion')) return 'vendor-motion'
          if (
            id.includes('@mui/material') ||
            id.includes('@mui/system') ||
            id.includes('@mui/base')
          )
            return 'vendor-mui'
          if (id.includes('@floating-ui')) return 'vendor-floating-ui'
          if (id.includes('react-router') || id.includes('react-router-dom')) return 'vendor-router'
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/'))
            return 'vendor-react'
          if (id.includes('@tanstack/')) return 'vendor-tanstack'
          if (id.includes('zustand')) return 'vendor-zustand'
          if (id.includes('comlink')) return 'vendor-comlink'
          if (id.includes('i18next') || id.includes('react-i18next')) return 'vendor-i18n'

          // ── Feature Module splits ────────────────────────────────────────────────
          if (id.includes('packages/modules/auth') || id.includes('@serafort/module-auth')) {
            if (id.includes('user-directory')) return 'module-auth-user-directory'
            if (id.includes('identity-broker')) return 'module-auth-identity-broker'
            if (id.includes('platform-cluster')) return 'module-auth-platform-cluster'
            if (id.includes('mfa-orchestrator') || id.includes('passwordless-service'))
              return 'module-auth-mfa'
            return 'module-auth-core'
          }
          if (id.includes('packages/modules/dashboard') || id.includes('@serafort/module-dashboard'))
            return 'module-dashboard'
          if (id.includes('packages/modules/landing') || id.includes('@serafort/module-landing'))
            return 'module-landing'
          if (
            id.includes('packages/modules/widget-studio') ||
            id.includes('@serafort/module-widget-studio')
          )
            return 'module-widget-studio'
          if (
            id.includes('packages/modules/sandbox') ||
            id.includes('@serafort/module-sandbox')
          )
            return 'module-sandbox'
          if (id.includes('packages/modules/theme') || id.includes('@serafort/module-theme'))
            return 'module-theme'
          if (id.includes('packages/layout') || id.includes('@serafort/layout')) return 'module-layout'
        },
      },
    },
    chunkSizeWarningLimit: 1500,
  },
})
