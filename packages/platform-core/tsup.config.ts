import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    shell: 'src/hooks/usePlatformShellAdapter.ts',
  },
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
    'react-router-dom',
    '@mui/material',
    '@mui/icons-material',
    '@mui/lab',
    '@emotion/react',
    '@emotion/styled',
    'zustand',
    '@tanstack/react-query',
    '@serafort/shared-types',
    '@serafort/platform-store',
    '@serafort/theme',
    '@serafort/authorization',
  ],
})
