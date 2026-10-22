import { defineConfig } from 'tsup'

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
  external: [
    'react',
    'react-dom',
    '@mui/material',
    '@mui/icons-material',
    '@mui/lab',
    '@mui/utils',
    '@emotion/react',
    '@emotion/styled',
    '@emotion/cache',
    'zustand',
    '@tanstack/react-query',
    '@serafort/shared-types',
    '@serafort/platform-store',
  ],
})
