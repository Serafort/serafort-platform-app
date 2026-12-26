import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.{test,spec}.{ts,tsx}', 'src/test-setup.ts'],
    },
  },
  resolve: {
    alias: [
      // tsconfig.json maps `@auth/<module>/*` to `src/modules/<module>/*`; without the same mapping here a
      // test that loads the module index fails on the first screen that uses one of those paths.
      {
        find: /^@auth\/(authentication-core|authorization-engine|identity-broker|mfa-orchestrator|passwordless-service|platform-cluster|session-manager|user-directory)(\/|$)/,
        replacement: `${resolve(__dirname, './src/modules')}/$1$2`,
      },
      { find: '@', replacement: resolve(__dirname, './src') },
      { find: '@auth', replacement: resolve(__dirname, './src') },
      { find: '@serafort/module-auth', replacement: resolve(__dirname, './src') },
      { find: '@idaas', replacement: resolve(__dirname, './src/modules') },
      {
        find: '@serafort/platform-core',
        replacement: resolve(__dirname, '../../platform-core/src'),
      },
      {
        find: '@serafort/platform-store',
        replacement: resolve(__dirname, '../../platform-store/src'),
      },
      { find: '@serafort/shared-types', replacement: resolve(__dirname, '../../shared-types/src') },
      { find: '@serafort/layout', replacement: resolve(__dirname, '../../layout/src') },
      { find: '@serafort/theme', replacement: resolve(__dirname, '../../theme/src') },
      {
        find: '@serafort/authorization',
        replacement: resolve(__dirname, '../../authorization/src'),
      },
    ],
  },
})
