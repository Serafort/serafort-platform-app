import React from 'react'
import { PublicHeaderShell } from './PublicHeaderShell'

const GuestNavbar: React.FC = () => {
  return <PublicHeaderShell forceAuthenticated />
}

export default GuestNavbar
