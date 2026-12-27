import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'tsup'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: {
    compilerOptions: {
      ignoreDeprecations: '6.0',
    },
  },
  clean: true,
  sourcemap: true,
  treeshake: true,
  esbuildOptions(options) {
    options.alias = {
      '@auth/modules': path.resolve(__dirname, 'src/modules'),
      '@auth/routes': path.resolve(__dirname, 'src/routes'),
      '@auth/domain-kernel': path.resolve(__dirname, 'src/domain-kernel'),
      '@auth/authentication-core': path.resolve(__dirname, 'src/modules/authentication-core'),
      '@auth/authorization-engine': path.resolve(__dirname, 'src/modules/authorization-engine'),
      '@auth/identity-broker': path.resolve(__dirname, 'src/modules/identity-broker'),
      '@auth/mfa-orchestrator': path.resolve(__dirname, 'src/modules/mfa-orchestrator'),
      '@auth/passwordless-service': path.resolve(__dirname, 'src/modules/passwordless-service'),
      '@auth/platform-cluster': path.resolve(__dirname, 'src/modules/platform-cluster'),
      '@auth/session-manager': path.resolve(__dirname, 'src/modules/session-manager'),
      '@auth/user-directory': path.resolve(__dirname, 'src/modules/user-directory'),
      '@auth': path.resolve(__dirname, 'src'),
      '@idaas': path.resolve(__dirname, 'src/modules'),
      '@serafort/module-auth': path.resolve(__dirname, 'src'),
      '@': path.resolve(__dirname, 'src'),
    }
  },
  external: [
    'react',
    'react-dom',
    'react-router-dom',
    '@mui/material',
    '@mui/icons-material',
    '@mui/lab',
    '@mui/system',
    '@emotion/react',
    '@emotion/styled',
    'zustand',
    '@tanstack/react-query',
    '@serafort/shared-types',
    '@serafort/api-contracts',
    '@serafort/platform-store',
    '@serafort/theme',
    '@serafort/auth-contracts',
    '@serafort/authorization',
    '@serafort/platform-core',
    '@serafort/layout',
  ],
})
