import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import Providers from './Providers'
import Layout from './layout'
import App from './AppAssembly'
import SandboxGate from './SandboxGate'
import { installAuthorization } from '@serafort/platform-core'
import { initSentry } from './lib/sentry'
import 'react-perfect-scrollbar/dist/css/styles.css'

initSentry()
installAuthorization()

const root = createRoot(document.getElementById('root')!)

if (import.meta.env.PROD) {
  // Silence verbose logs in production while retaining warnings and errors for diagnostics
  console.log = () => {}
}

root.render(
  <StrictMode>
    <Providers>
      <Layout>
        <App />
      </Layout>
      <SandboxGate />
    </Providers>
  </StrictMode>,
)
