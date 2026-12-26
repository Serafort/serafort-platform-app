import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: {
    compilerOptions: {
      ignoreDeprecations: '6.0',
    },
  },
  splitting: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: [
    'react',
    'react-dom',
    'react-router-dom',
    'react-i18next',
    '@tanstack/react-query',
    '@mui/material',
    '@mui/icons-material',
    '@emotion/react',
    '@emotion/styled',
    '@serafort/shared-types',
    '@serafort/api-contracts',
    '@serafort/auth-contracts',
    '@serafort/platform-core',
    '@serafort/platform-store',
    '@serafort/theme',
    '@serafort/layout',
  ],
})
