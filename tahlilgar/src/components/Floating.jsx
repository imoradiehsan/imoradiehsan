import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

// one popover layer for the whole app: rendered on <body> so no panel can clip it or cover it,
// placed under its trigger (or above when there is no room), and closed by an outside click or Esc.
// The trigger is the nearest parent of where <Floating> is rendered, so call sites stay unchanged.
export default function Floating({ onClose, align = 'left', gap = 6, className = '', children, motionProps }) {
  const mark = useRef(null), box = useRef(null), [pos, setPos] = useState(null)
  const close = useRef(onClose); close.current = onClose
  useLayoutEffect(() => {
    const place = () => {
      const a = mark.current?.parentElement?.getBoundingClientRect(), el = box.current; if (!a || !el) return
      const w = el.offsetWidth, h = el.offsetHeight
      const left = Math.min(Math.max(8, align === 'left' ? a.left : a.right - w), innerWidth - w - 8)
      let top = a.bottom + gap; if (top + h > innerHeight - 8 && a.top - gap - h > 8) top = a.top - gap - h
      top = Math.max(8, Math.min(top, innerHeight - h - 8))   // taller than the room on either side: stay inside the window
      setPos((p) => (p && p.left === left && p.top === top ? p : { left, top }))
    }
    place(); const ro = new ResizeObserver(place); box.current && ro.observe(box.current)
    addEventListener('resize', place); addEventListener('scroll', place, true)
    return () => { ro.disconnect(); removeEventListener('resize', place); removeEventListener('scroll', place, true) }
  }, [align, gap])
  useEffect(() => {
    const down = (e) => { if (box.current?.contains(e.target) || mark.current?.parentElement?.contains(e.target) || e.target.closest?.('[data-floating]')) return; close.current?.() }
    const key = (e) => { if (e.key === 'Escape') close.current?.() }
    document.addEventListener('mousedown', down, true); addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down, true); removeEventListener('keydown', key) }
  }, [])
  return <>
    <span ref={mark} hidden />
    {createPortal(
      <motion.div ref={box} data-floating dir="rtl" initial={{ opacity: 0, y: -6, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ pointerEvents: 'none', opacity: 0, y: -6, scale: .98 }} transition={{ duration: .15 }} {...motionProps}
        style={{ position: 'fixed', left: pos?.left ?? -9999, top: pos?.top ?? -9999, zIndex: 90, visibility: pos ? 'visible' : 'hidden' }} className={`${className} ${/bg-surface/.test(className) ? 'glass' : ''}`}>{children}</motion.div>,
      document.body)}
  </>
}
