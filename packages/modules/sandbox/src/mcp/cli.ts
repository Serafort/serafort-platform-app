/** POSIX single-quote: safe in bash and zsh whatever the value holds. */
function shellQuote(value: string): string {
  return /^[A-Za-z0-9_@%+=:,./-]+$/.test(value) ? value : `'${value.replace(/'/g, `'\\''`)}'`
}

/** Step 1 for a visitor who drives the sandbox from Claude Code: make the key on their own machine. */
export const CLI_INIT_COMMAND = 'npx -y @serafort/mcp-server init'

/**
 * Step 3: register the bridge with Claude Code. The token is the one issued for the visitor's own `did:key`
 * (step 2, `POST /api/v1/sandbox/agent`), so the bridge's local key signs for it.
 */
export function buildClaudeMcpAddCommand(input: { baseUrl: string; token: string }): string {
  if (!/^sft_agt_[0-9a-f]{64}$/.test(input.token)) throw new Error('Not an agent token.')
  const url = new URL(input.baseUrl)
  return [
    'claude mcp add serafort',
    `--env SERAFORT_URL=${shellQuote(url.origin)}`,
    `--env SERAFORT_AGENT_TOKEN=${input.token}`,
    '-- npx -y @serafort/mcp-server',
  ].join(' \\\n  ')
}

/** What `npx @serafort/mcp-server init` prints, to validate a pasted value before sending it. */
export function looksLikeDidKey(value: string): boolean {
  return /^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]{40,60}$/.test(value.trim())
}
