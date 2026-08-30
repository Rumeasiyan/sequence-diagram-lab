import { useMemo, useState } from 'react'
import { marked } from 'marked'
import { BY_GROUP, FLOWS, TOTAL_SCENARIOS, type Flow } from './lib/flows'
import { Diagram } from './components/Diagram'
import { useTheme } from './lib/theme'

function Markdown({ text }: { text: string }) {
  const html = useMemo(() => marked.parse(text, { async: false }) as string, [text])
  return <div className="prose-flow" dangerouslySetInnerHTML={{ __html: html }} />
}

function Story({ flow, theme }: { flow: Flow; theme: 'light' | 'dark' }) {
  return (
    <article className="mx-auto max-w-[64rem] px-8 py-10">
      <header className="border-b border-[var(--line)] pb-6">
        <p className="text-[12px] uppercase tracking-wider text-[var(--faint)]">{flow.meta || flow.group}</p>
        <h1 className="pt-1 text-[26px] font-semibold tracking-tight">{flow.title}</h1>
        {flow.meta && (
          <div className="pt-2 text-[13px] text-[var(--muted)]">
            <Markdown text={flow.meta} />
          </div>
        )}
      </header>

      {flow.intro && (
        <div className="pt-6 text-[15px] leading-relaxed text-[var(--muted)]">
          <Markdown text={flow.intro} />
        </div>
      )}

      {flow.scenarios.map((s) => (
        <section key={s.index} id={`s${s.index}`} className="pt-12">
          <h2 className="text-[18px] font-semibold tracking-tight">
            <span className="pr-2 text-[var(--faint)]">{s.index}.</span>
            {s.title}
          </h2>
          {s.statement && (
            <blockquote className="mt-3 border-l-2 border-[var(--line)] bg-[var(--quote)] py-3 pl-4 pr-3 text-[14px] leading-relaxed text-[var(--muted)]">
              <Markdown text={s.statement} />
            </blockquote>
          )}
          <div className="mt-5 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-4">
            <Diagram
              code={s.mermaid}
              id={`${flow.id}-${s.index}`}
              theme={theme}
              title={`${flow.id} · ${s.index}. ${s.title}`}
              criterion={s.statement.replace(/\s+/g, ' ').trim()}
            />
          </div>
        </section>
      ))}
    </article>
  )
}

export default function App() {
  const [selected, setSelected] = useState<string>(FLOWS[0]?.id ?? '')
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [theme, setTheme] = useTheme()

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return BY_GROUP
    return BY_GROUP.map((g) => ({
      name: g.name,
      flows: g.flows.filter(
        (f) =>
          f.id.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.scenarios.some(
            (s) => s.title.toLowerCase().includes(q) || s.statement.toLowerCase().includes(q),
          ),
      ),
    })).filter((g) => g.flows.length > 0)
  }, [query])

  const flow = FLOWS.find((f) => f.id === selected)

  return (
    <div className="flex h-screen bg-[var(--bg)] text-[var(--text)]">
      {collapsed ? (
        <div className="flex w-12 shrink-0 flex-col items-center gap-2 border-r border-[var(--line)] bg-[var(--panel)] py-3">
          <button onClick={() => setCollapsed(false)} className="viewer-btn" title="Show the list">
            ›
          </button>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="viewer-btn"
            title={theme === 'dark' ? 'Light' : 'Dark'}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      ) : (
        <aside className="flex w-[19rem] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--panel)]">
          <div className="border-b border-[var(--line)] px-4 py-4">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <h1 className="text-[15px] font-semibold tracking-tight">Sequence Diagram Lab</h1>
                <p className="pt-1 text-[12px] text-[var(--muted)]">
                  {FLOWS.length} flows · {TOTAL_SCENARIOS} scenarios
                </p>
              </div>
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="viewer-btn"
                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              >
                {theme === 'dark' ? '☀' : '☾'}
              </button>
              <button onClick={() => setCollapsed(true)} className="viewer-btn" title="Hide the list">
                ‹
              </button>
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search flows and scenarios"
              className="mt-3 w-full rounded border border-[var(--line)] bg-[var(--bg)] px-2 py-1.5 text-[13px] outline-none focus:border-[var(--muted)]"
            />
          </div>

          <nav className="flex-1 overflow-y-auto px-2 py-3">
            {groups.map((g) => (
              <div key={g.name} className="pb-4">
                <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--faint)]">
                  {g.name}
                </p>
                {g.flows.map((f) => {
                  const active = f.id === selected
                  return (
                    <button
                      key={f.id}
                      onClick={() => setSelected(f.id)}
                      className="block w-full rounded px-2 py-1.5 text-left text-[13px] leading-snug"
                      style={
                        active
                          ? { background: 'var(--accent)', color: 'var(--accent-text)' }
                          : undefined
                      }
                    >
                      <span className={active ? 'opacity-70' : 'text-[var(--faint)]'}>{f.id}</span>{' '}
                      {f.title.replace(/^\S+ — /, '')}
                      <span className="float-right opacity-60">{f.scenarios.length}</span>
                    </button>
                  )
                })}
              </div>
            ))}
            {groups.length === 0 && (
              <p className="px-2 text-[13px] text-[var(--muted)]">Nothing matches.</p>
            )}
          </nav>

          <div className="border-t border-[var(--line)] px-4 py-3 text-[11px] leading-relaxed text-[var(--faint)]">
            The Markdown in <code>flows/</code> is the source. This lab only reads it — add a file
            and it appears here. See <code>AGENTS.md</code>.
          </div>
        </aside>
      )}

      <main className="flex-1 overflow-y-auto">
        {flow ? (
          <Story flow={flow} theme={theme} />
        ) : (
          <div className="p-10 text-[14px] text-[var(--muted)]">Select a flow.</div>
        )}
      </main>
    </div>
  )
}
