import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const EXTENSIONS = new Set(['.ts', '.tsx', '.json', '.js', '.mjs', '.cjs'])
const EXCLUDE_DIRS = new Set(['node_modules', 'dist', 'build', '.git', '.system_generated', 'coverage'])

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE_DIRS.has(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(full, out)
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name))) {
      out.push(full)
    }
  }
  return out
}

const files = [
  ...walk(path.join(ROOT, 'packages')),
  ...walk(path.join(ROOT, 'app')),
  ...walk(path.join(ROOT, 'scripts')),
  path.join(ROOT, 'package.json'),
  path.join(ROOT, 'eslint.config.js'),
  path.join(ROOT, 'tsconfig.madge.json'),
].filter(f => fs.existsSync(f))

let modifiedCount = 0

for (const file of files) {
  const original = fs.readFileSync(file, 'utf8')
  
  // Replace @serafort/ with @serafort/
  let updated = original.replace(/@serafort\//g, '@serafort/')
  
  // Also in scripts/check-tier-boundaries.mjs regex: (@serafort\/[a-z0-9-]+) -> (@serafort\/[a-z0-9-]+)
  updated = updated.replace(/@cap\\\//g, '@serafort\\/')

  if (updated !== original) {
    fs.writeFileSync(file, updated, 'utf8')
    modifiedCount++
    console.log(`Updated: ${path.relative(ROOT, file)}`)
  }
}

console.log(`\nMigration complete. Modified ${modifiedCount} files.`)
