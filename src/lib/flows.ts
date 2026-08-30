/**
 * Every flow document, loaded from `flows/` at build time.
 *
 * The Markdown is the source of truth and this lab is only a reader. Writing a new file is the whole
 * publishing step — nothing here needs editing for it to appear.
 *
 * Grouping comes from the directory a file sits in, not from a manifest. A manifest is a second
 * place to update, and the one nobody updates is the one that goes wrong.
 */

const files = import.meta.glob('../../flows/**/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

export type Scenario = {
  index: number
  title: string
  /** The requirement, verbatim, as a blockquote in the source. */
  statement: string
  mermaid: string
}

export type Flow = {
  /** Taken from the filename: `F001-sign-in.md` → `F001`. */
  id: string
  title: string
  group: string
  meta: string
  intro: string
  scenarios: Scenario[]
}

/** `01-access` → `Access`. The numeric prefix orders the sidebar and is not shown. */
function groupName(dir: string): string {
  return dir
    .replace(/^\d+[-_]/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

function parse(path: string, text: string): Flow | null {
  const parts = path.split('/')
  const file = parts[parts.length - 1] ?? ''
  const dir = parts[parts.length - 2] ?? ''

  // Files starting with `_` are templates. All-caps names (README.md, BANDS.md) are documentation
  // about the format rather than instances of it.
  if (file.startsWith('_') || /^[A-Z]+\.md$/.test(file)) return null

  const id = file.replace(/\.md$/, '').split('-')[0] ?? file
  const title = /^# (.+)$/m.exec(text)?.[1] ?? id
  const meta = /^\*\*Group:\*\* (.+)$/m.exec(text)?.[1] ?? ''

  const firstScenario = text.search(/^## \d+\. /m)
  const head = firstScenario === -1 ? text : text.slice(0, firstScenario)
  const intro = head
    .split('\n')
    .filter((l) => !l.startsWith('#') && !l.startsWith('**Group:') && l.trim() !== '---')
    .join('\n')
    .trim()

  const scenarios: Scenario[] = []
  for (const section of text.split(/^## (?=\d+\. )/m).slice(1)) {
    const heading = /^(\d+)\. (.+)$/m.exec(section)
    if (!heading) continue
    const statement = section
      .split('\n')
      .filter((l) => l.startsWith('> '))
      .map((l) => l.slice(2))
      .join('\n')
      .trim()
    const mermaid = /```mermaid\n([\s\S]*?)```/.exec(section)?.[1]?.trim() ?? ''
    scenarios.push({
      index: Number(heading[1]),
      title: (heading[2] ?? '').trim(),
      statement,
      mermaid,
    })
  }

  return { id, title, group: groupName(dir), meta, intro, scenarios }
}

type Parsed = { flow: Flow; dir: string }

const parsed: Parsed[] = Object.entries(files)
  .map(([path, text]) => {
    const flow = parse(path, text)
    return flow ? { flow, dir: path.split('/').slice(-2)[0] ?? '' } : null
  })
  .filter((p): p is Parsed => p !== null)

export const FLOWS: Flow[] = parsed.map((p) => p.flow).sort((a, b) => a.id.localeCompare(b.id))

/** Groups in directory order, so a numeric prefix on a directory controls the sidebar. */
export const BY_GROUP = Array.from(new Set(parsed.map((p) => p.dir)))
  .sort()
  .map((dir) => ({
    name: groupName(dir),
    flows: parsed
      .filter((p) => p.dir === dir)
      .map((p) => p.flow)
      .sort((a, b) => a.id.localeCompare(b.id)),
  }))
  .filter((g) => g.flows.length > 0)

export const TOTAL_SCENARIOS = FLOWS.reduce((n, f) => n + f.scenarios.length, 0)
