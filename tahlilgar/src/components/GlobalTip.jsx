import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// replaces the browser's native title tooltip everywhere with the app tooltip style
export default function GlobalTip() {
  const [tip, setTip] = useState(null) // { text, r }
  const [pos, setPos] = useState(null)
  const bub = useRef(null), cur = useRef(null), timer = useRef(0)
  useEffect(() => {
    const restore = () => { const el = cur.current; if (el && el.dataset.tip != null && !el.getAttribute('title')) el.setAttribute('title', el.dataset.tip); cur.current = null }
    const hide = () => { clearTimeout(timer.current); restore(); setTip(null); setPos(null) }
    const over = (e) => {
      const el = e.target.closest?.('[title]')
      if (!el || el === cur.current) return
      const text = el.getAttribute('title'); if (!text) return
      hide(); el.dataset.tip = text; el.removeAttribute('title'); cur.current = el
      timer.current = setTimeout(() => { if (cur.current === el && el.isConnected) setTip({ text, r: el.getBoundingClientRect() }) }, 250)
    }
    const out = (e) => { if (cur.current && !cur.current.contains(e.relatedTarget)) hide() }
    document.addEventListener('mouseover', over); document.addEventListener('mouseout', out)
    document.addEventListener('mousedown', hide, true); addEventListener('scroll', hide, true)
    return () => { document.removeEventListener('mouseover', over); document.removeEventListener('mouseout', out); document.removeEventListener('mousedown', hide, true); removeEventListener('scroll', hide, true) }
  }, [])
  useLayoutEffect(() => {
    if (!tip || !bub.current) return
    const b = bub.current.getBoundingClientRect(), r = tip.r, m = 8
    let top = r.top - b.height - 8; if (top < m) top = r.bottom + 8
    const left = Math.max(m, Math.min(innerWidth - b.width - m, r.left + r.width / 2 - b.width / 2))
    setPos({ top, left })
  }, [tip])
  if (!tip) return null
  return createPortal(
    <div ref={bub} style={pos ? { top: pos.top, left: pos.left } : { top: -999, left: -999 }}
      className="tip-pop glass-2 pointer-events-none fixed z-[9999] max-w-[240px] whitespace-pre-line rounded-xl border border-line bg-surface2 px-3 py-2 text-right text-xs font-medium text-ink shadow-2xl">{tip.text}</div>,
    document.body)
}
