import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * A single diagram, full screen, pannable and zoomable.
 *
 * Pan and zoom are a CSS transform on a wrapper rather than a library. The SVG is already rendered
 * and static, so the whole interaction is one translate and one scale — a dependency here would be
 * more code to keep current than the twenty lines it replaces, and `AGENTS.md` §5.1's rule about
 * preferring a maintained library is about solved problems, not about arithmetic.
 *
 * Escape closes, because a full-screen reader that traps you is worse than no full-screen reader.
 */
export function DiagramViewer({
  svg,
  title,
  criterion,
  onClose,
}: {
  svg: string
  title: string
  criterion: string
  onClose: () => void
}) {
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const dragging = useRef<{ x: number; y: number } | null>(null)

  const reset = useCallback(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === '0') reset()
      if (e.key === '+' || e.key === '=') setScale((s) => Math.min(s * 1.2, 8))
      if (e.key === '-' || e.key === '_') setScale((s) => Math.max(s / 1.2, 0.2))
    }
    window.addEventListener('keydown', onKey)
    // The page behind must not scroll while the overlay is open, or closing it returns you
    // somewhere you did not choose to be.
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose, reset])

  const onWheel = (e: React.WheelEvent) => {
    // Zoom toward the cursor rather than the centre, so you can enlarge the part you are reading
    // instead of the part that happens to be in the middle.
    e.preventDefault()
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12
    const next = Math.min(Math.max(scale * factor, 0.2), 8)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const cx = e.clientX - rect.left - rect.width / 2
    const cy = e.clientY - rect.top - rect.height / 2
    const ratio = next / scale
    setOffset((o) => ({ x: cx - (cx - o.x) * ratio, y: cy - (cy - o.y) * ratio }))
    setScale(next)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]">
      <header className="flex shrink-0 items-center gap-4 border-b border-[var(--line)] px-5 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-semibold">{title}</h2>
          {criterion && <p className="truncate text-[12px] text-[var(--muted)]">{criterion}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button onClick={() => setScale((s) => Math.max(s / 1.2, 0.2))} className="viewer-btn" title="Zoom out (−)">−</button>
          <span className="w-14 text-center text-[12px] tabular-nums text-[var(--muted)]">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale((s) => Math.min(s * 1.2, 8))} className="viewer-btn" title="Zoom in (+)">+</button>
          <button onClick={reset} className="viewer-btn px-2 text-[12px]" title="Reset (0)">Reset</button>
          <button onClick={onClose} className="viewer-btn px-2 text-[12px]" title="Close (Esc)">Close</button>
        </div>
      </header>

      <div
        className="relative flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
        onWheel={onWheel}
        onPointerDown={(e) => {
          dragging.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
          ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!dragging.current) return
          setOffset({ x: e.clientX - dragging.current.x, y: e.clientY - dragging.current.y })
        }}
        onPointerUp={() => {
          dragging.current = null
        }}
      >
        <div
          className="absolute left-1/2 top-1/2 origin-center"
          style={{ transform: `translate(-50%,-50%) translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>

      <footer className="shrink-0 border-t border-[var(--line)] px-5 py-2 text-[11px] text-[var(--muted)]">
        Drag to pan · scroll to zoom · <kbd>+</kbd> <kbd>−</kbd> zoom · <kbd>0</kbd> reset · <kbd>Esc</kbd> close
      </footer>
    </div>
  )
}
