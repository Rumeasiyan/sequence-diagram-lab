import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'
import { mermaidConfig } from '../lib/mermaid-theme'
import type { Theme } from '../lib/theme'
import { DiagramViewer } from './DiagramViewer'

let initialisedFor: Theme | null = null

/**
 * One rendered sequence diagram, with a control to open it full screen.
 *
 * Mermaid is initialised per theme rather than once: its palette is baked into the SVG at render
 * time, so switching theme without re-initialising leaves every existing diagram in the old colours
 * — light notes on a dark page, which is precisely where the rules live.
 *
 * A parse failure shows the error and the source. A diagram that fails silently is worse than no
 * diagram, because the navigation still claims it exists.
 */
export function Diagram({
  code,
  id,
  theme,
  title,
  criterion,
}: {
  code: string
  id: string
  theme: Theme
  title: string
  criterion: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (initialisedFor !== theme) {
      mermaid.initialize(mermaidConfig(theme))
      initialisedFor = theme
    }
    let cancelled = false
    // The id must differ per render or mermaid reuses a stale definition when the theme changes.
    mermaid
      .render(`d-${id}-${theme}`, code)
      .then((result) => {
        if (cancelled) return
        setSvg(result.svg)
        if (ref.current) ref.current.innerHTML = result.svg
        setError(null)
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e))
      })
    return () => {
      cancelled = true
    }
  }, [code, id, theme])

  if (error) {
    return (
      <div className="rounded border border-red-400 bg-red-50 p-4 text-[13px] dark:bg-red-950/40">
        <p className="font-medium text-red-800 dark:text-red-300">This diagram did not parse.</p>
        <pre className="mt-2 whitespace-pre-wrap text-red-700 dark:text-red-300">{error}</pre>
        <pre className="mt-3 overflow-x-auto rounded bg-[var(--panel)] p-3 text-[12px]">{code}</pre>
      </div>
    )
  }

  return (
    <div className="group relative">
      <button
        onClick={() => setExpanded(true)}
        className="absolute right-2 top-2 z-10 rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
        title="Open full screen"
      >
        Expand
      </button>
      <div ref={ref} className="flow-diagram overflow-x-auto" />
      {expanded && svg && (
        <DiagramViewer svg={svg} title={title} criterion={criterion} onClose={() => setExpanded(false)} />
      )}
    </div>
  )
}
