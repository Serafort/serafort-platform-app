/**
 * The canonical JSON a request body is signed in: object keys sorted at every depth, and `undefined` as
 * `JSON.stringify` treats it (an absent key, a null array element).
 *
 * Must stay byte-for-byte what the gateway computes (`agent-service/src/services/agents/canonical_json.ts`)
 * and what the CLI bridge computes (`mcp-server/src/canonical.mjs`), or no signature verifies.
 * `signing-vectors.json` pins it against the bridge.
 */
export function canonicalJson(value: unknown): string {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') {
      return Object.fromEntries(
        Object.entries(v as Record<string, unknown>)
          .filter(([, val]) => val !== undefined)
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([k, val]) => [k, walk(val)])
      )
    }
    return v ?? null
  }
  return JSON.stringify(walk(value))
}
