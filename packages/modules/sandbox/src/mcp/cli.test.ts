import { describe, expect, it } from 'vitest'
import vectors from './__fixtures__/signing-vectors.json'
import { buildClaudeMcpAddCommand, looksLikeDidKey } from './cli'

const token = vectors.rawToken

describe('buildClaudeMcpAddCommand', () => {
  it('names the gateway origin and the token, and runs the bridge', () => {
    expect(buildClaudeMcpAddCommand({ baseUrl: 'https://sandbox.example.com/some/path?x=1', token })).toBe(
      [
        'claude mcp add serafort \\',
        '  --env SERAFORT_URL=https://sandbox.example.com \\',
        `  --env SERAFORT_AGENT_TOKEN=${token} \\`,
        '  -- npx -y @serafort/mcp-server',
      ].join('\n')
    )
  })

  it('keeps the port of a local origin', () => {
    const command = buildClaudeMcpAddCommand({ baseUrl: 'http://localhost:3333', token })
    expect(command).toContain('SERAFORT_URL=http://localhost:3333 ')
  })

  it('refuses anything that is not an agent token, so nothing odd is pasted into a shell', () => {
    expect(() => buildClaudeMcpAddCommand({ baseUrl: 'https://x.test', token: 'abc; rm -rf /' })).toThrow()
    expect(() => buildClaudeMcpAddCommand({ baseUrl: 'https://x.test', token: token + '0' })).toThrow()
  })
})

describe('looksLikeDidKey', () => {
  it('accepts what the bridge prints and rejects the rest', () => {
    expect(looksLikeDidKey(vectors.identity.did)).toBe(true)
    expect(looksLikeDidKey(`  ${vectors.identity.did}\n`)).toBe(true)
    expect(looksLikeDidKey('did:key:zQ3shokFTS3brHcDQrn82RUDfCZESWL1ZdCEJwekUDPQiYBme')).toBe(false)
    expect(looksLikeDidKey('did:web:example.com')).toBe(false)
    expect(looksLikeDidKey('')).toBe(false)
  })
})
