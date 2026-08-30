/**
 * Parse every Mermaid block with Mermaid itself.
 *
 * This replaces a checker that guessed. It rejected parentheses in participant names, which parse
 * fine, and allowed semicolons in note text, which do not — a semicolon is a statement separator, so
 * a diagram containing one fails at render time with a parse error the reader sees and the build
 * never did.
 *
 * Guessing at a grammar produces exactly that: rules that are wrong in both directions. The real
 * parser is already installed for the lab, runs headlessly, and is the only thing that agrees with
 * what a reader will see.
 *
 *   node scripts/check-mermaid.mjs flows
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

/** Flows live in group directories, so the walk is recursive. */
function markdownFiles(root) {
  const out = []
  for (const entry of readdirSync(root).sort()) {
    const full = join(root, entry)
    if (statSync(full).isDirectory()) out.push(...markdownFiles(full))
    else if (entry.endsWith('.md')) out.push(full)
  }
  return out
}

const dir = process.argv[2] ?? 'flows'
const entry = resolve('node_modules/mermaid/dist/mermaid.core.mjs')

if (!existsSync(entry)) {
  console.log(`  ! mermaid is not installed — run pnpm install. Skipping the parse check.`)
  process.exit(0)
}

const mod = await import(entry)
const mermaid = mod.default ?? mod

const problems = []
let blocks = 0

for (const file of markdownFiles(dir)) {
  const text = readFileSync(file, 'utf8')
  // Track the line each block starts on, so a failure points at the source rather than at an
  // offset inside an extracted string.
  const lines = text.split('\n')
  let open = null
  let buffer = []
  for (let i = 0; i < lines.length; i++) {
    if (open === null && lines[i].trim() === '```mermaid') {
      open = i + 2
      buffer = []
      continue
    }
    if (open !== null && lines[i].trim() === '```') {
      blocks++
      const source = buffer.join('\n')
      try {
        await mermaid.parse(source)
      } catch (e) {
        const first = String(e?.message ?? e).split('\n').slice(0, 2).join(' ').slice(0, 200)
        problems.push(`  ${file}:${open} — ${first}`)
      }
      open = null
      continue
    }
    if (open !== null) buffer.push(lines[i])
  }
}

if (problems.length) {
  console.log(problems.join('\n'))
  console.log(`\n  ${problems.length} diagram(s) will not render`)
  process.exit(1)
}
console.log(`  ✓ ${blocks} diagrams parse with mermaid itself`)
