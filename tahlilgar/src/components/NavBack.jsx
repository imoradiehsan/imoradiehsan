import GL from './glyphs'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

// "back to the previous page", shared by every breadcrumb row. SitePanel records where the user has been.
let st = { label: null, go: () => {} }
const subs = new Set()
const set = (v) => { st = v; subs.forEach((f) => f()) }

// key: what the left panel shows now; snap: everything needed to come back to it; restore: puts a snap back.
// Redirects settle within a moment, so only the place the user ends up on counts as a step.
export function useNavHistory({ key, label, snap, restore }) {
  const cur = useRef(null), past = useRef([]), latest = useRef(restore)
  latest.current = restore
  const [, tick] = useState(0)
  const publish = () => set({ label: past.current.at(-1)?.label || null, go })
  const go = () => {
    const to = past.current.pop()
    if (!to) return
    cur.current = to
    publish(); latest.current(to.snap); tick((n) => n + 1)
  }
  useEffect(() => {
    const t = setTimeout(() => {
      const c = cur.current
      if (c && c.key !== key) { past.current = [...past.current, c].slice(-30); if (past.current.at(-2)?.key === c.key) past.current.splice(-2, 1) }
      cur.current = { key, label, snap }
      publish()
    }, 220)
    return () => clearTimeout(t)
  })
  useEffect(() => {
    const f = () => st.go()
    addEventListener('nav-back', f)
    return () => { removeEventListener('nav-back', f); set({ label: null, go: () => {} }) }
  }, [])
}

export default function BackButton() {
  const { label, go } = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)
  if (!label) return null
  return (
    <button onClick={go} title={`بازگشت به ${label}`} className="group flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium text-muted transition-colors hover:border-brand/40 hover:bg-brand/10 hover:text-brand-light focus-visible:border-brand">
      بازگشت
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-translate-x-0.5"><path d={GL['arrow-left']} /></svg>
    </button>
  )
}
