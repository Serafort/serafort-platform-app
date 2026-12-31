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

// Fail the build immediately if manualChunks or Rollup introduces any static
// import cycle between emitted chunks (which causes TDZ ReferenceErrors at boot).
function enforceAcyclicChunks(): Plugin {
  return {
    name: 'enforce-acyclic-chunks',
    generateBundle(_options, bundle) {
      const graph = new Map<string, string[]>()
      for (const [fileName, output] of Object.entries(bundle)) {
        if (output.type === 'chunk') {
          graph.set(fileName, [...new Set(output.imports)])
        }
      }

      const WHITE = 0
      const GRAY = 1
      const BLACK = 2
      const color = new Map<string, number>()
      const stack: string[] = []
      const cycles = new Set<string>()

      const dfs = (node: string) => {
        color.set(node, GRAY)
        stack.push(node)

        for (const dep of graph.get(node) ?? []) {
          if (!graph.has(dep)) continue
          const depColor = color.get(dep) ?? WHITE
          if (depColor === GRAY) {
            const start = stack.indexOf(dep)
            cycles.add([...stack.slice(start), dep].join(' -> '))
          } else if (depColor === WHITE) {
            dfs(dep)
          }
        }

        stack.pop()
        color.set(node, BLACK)
      }

      for (const fileName of graph.keys()) {
        if ((color.get(fileName) ?? WHITE) === WHITE) {
          dfs(fileName)
        }
      }

      if (cycles.size > 0) {
        this.error(
          `Circular static chunk dependency detected:\n${[...cycles].map((c) => `  - ${c}`).join('\n')}`,
        )
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  envDir: workspaceRoot,
  plugins: [
    react(),
    enforceAcyclicChunks(),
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
        manualChunks: (id, { getModuleInfo }) => {
          const normalizedId = id.replace(/\\/g, '/')

          // Keep Vite's preload helper in a zero-dependency leaf chunk so vendor
          // chunks never pull it from a feature chunk (e.g. module-theme).
          if (normalizedId.includes('vite/preload-helper')) return 'vendor-preload'

          // ── Vendor splits — keeps the main entry chunk slim ───────────────────────
          if (normalizedId.includes('/node_modules/')) {
            if (normalizedId.includes('recharts') || normalizedId.includes('d3-'))
              return 'vendor-charts'
            if (normalizedId.includes('framer-motion')) return 'vendor-motion'
            if (normalizedId.includes('@mui/icons-material')) return 'vendor-mui-icons'
            if (
              normalizedId.includes('@mui/material') ||
              normalizedId.includes('@mui/system') ||
              normalizedId.includes('@mui/base')
            )
              return 'vendor-mui'
            if (normalizedId.includes('@floating-ui')) return 'vendor-floating-ui'
            if (normalizedId.includes('react-router')) return 'vendor-router'
            if (
              normalizedId.includes('/node_modules/react/') ||
              normalizedId.includes('/node_modules/react-dom/') ||
              normalizedId.includes('/node_modules/scheduler/')
            )
              return 'vendor-react'
            if (normalizedId.includes('@tanstack/')) return 'vendor-tanstack'
            if (normalizedId.includes('zustand')) return 'vendor-zustand'
            if (normalizedId.includes('comlink')) return 'vendor-comlink'
            if (normalizedId.includes('i18next') || normalizedId.includes('react-i18next'))
              return 'vendor-i18n'
            return undefined
          }

          // Preserve React.lazy() code-splitting for dynamically-only-reachable modules
          // (including private sub-components imported only by lazy-loaded screens).
          const isDynamicallyReachableOnly = (
            modId: string,
            visited = new Set<string>(),
          ): boolean => {
            if (visited.has(modId)) return false
            visited.add(modId)
            const modInfo = getModuleInfo(modId)
            if (!modInfo) return false
            if (modInfo.importers.length === 0) return modInfo.dynamicImporters.length > 0
            return modInfo.importers.every((imp) => isDynamicallyReachableOnly(imp, visited))
          }
          if (isDynamicallyReachableOnly(id)) {
            return undefined
          }

          // Isolate shared contract services so feature chunks never pull them from each other.
          if (
            normalizedId.includes('packages/auth-contracts') ||
            normalizedId.includes('@serafort/auth-contracts')
          ) {
            return 'platform-contracts'
          }

          // ── Feature Module splits ────────────────────────────────────────────────
          // Keep the auth module in a single chunk: its sub-modules statically import
          // route helpers from routes/routeHelpers.tsx while routes/routes.tsx aggregates
          // them, so sub-splitting creates circular chunk TDZ ReferenceErrors.
          if (
            normalizedId.includes('packages/modules/auth') ||
            normalizedId.includes('@serafort/module-auth')
          ) {
            return 'module-auth'
          }
          if (
            normalizedId.includes('packages/modules/dashboard') ||
            normalizedId.includes('@serafort/module-dashboard')
          )
            return 'module-dashboard'
          if (
            normalizedId.includes('packages/modules/landing') ||
            normalizedId.includes('@serafort/module-landing')
          )
            return 'module-landing'
          if (
            normalizedId.includes('packages/modules/widget-studio') ||
            normalizedId.includes('@serafort/module-widget-studio')
          )
            return 'module-widget-studio'
          if (
            normalizedId.includes('packages/modules/sandbox') ||
            normalizedId.includes('@serafort/module-sandbox')
          )
            return 'module-sandbox'
          if (
            normalizedId.includes('packages/modules/theme') ||
            normalizedId.includes('@serafort/module-theme')
          )
            return 'module-theme'
          if (
            normalizedId.includes('packages/layout') ||
            normalizedId.includes('@serafort/layout')
          )
            return 'module-layout'
          return undefined
        },
      },
    },
    chunkSizeWarningLimit: 1500,
  },
})
