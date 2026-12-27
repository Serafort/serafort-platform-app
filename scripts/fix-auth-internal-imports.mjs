import fs from 'node:fs'
import path from 'node:path'

const authSrcDir = path.resolve('packages/modules/auth/src')

function walk(dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...walk(full))
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      files.push(full)
    }
  }
  return files
}

const allFiles = walk(authSrcDir)
let fixedCount = 0

for (const file of allFiles) {
  let content = fs.readFileSync(file, 'utf8')
  if (!content.includes('@serafort/module-auth/')) continue

  content = content.replace(/['"]@serafort\/module-auth\/([^'"]+)['"]/g, (match, subpath) => {
    const targetPath = path.join(authSrcDir, subpath)
    let rel = path.relative(path.dirname(file), targetPath).replace(/\\/g, '/')
    if (!rel.startsWith('.')) {
      rel = './' + rel
    }
    return `'${rel}'`
  })

  fs.writeFileSync(file, content, 'utf8')
  fixedCount++
  console.log(`Fixed self-referencing imports in: ${path.relative(authSrcDir, file)}`)
}

console.log(`Total files fixed: ${fixedCount}`)
