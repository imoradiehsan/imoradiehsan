import GL from './glyphs'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// App-wide toasts, after shadcn/ui's Toast: a card in the corner; older ones peek out behind the newest,
// hovering fans the stack out and pauses the timers, and a card can be swiped away or closed.
//   toast('متن', 'ok' | 'info' | 'warn' | 'error' | 'loading', { description, action: { label, onClick }, timeout })
//   toast.close(id)   toast.promise(promise, { loading, success, error })
// <Toaster /> is mounted once in App
const subs = new Set()
let seq = 0, list = []
const emit = (l) => { list = l; subs.forEach((f) => f(l)) }
const MAX = 3
const ALIAS = { success: 'ok', warning: 'warn' }
export function toast(text, kind = 'ok', opts = {}) {
  kind = ALIAS[kind] || kind
  const t = { id: ++seq, text, kind, timeout: kind === 'loading' ? 0 : 4000, ...opts }
  emit([t, ...list].slice(0, MAX)); return t.id
}
toast.close = (id) => emit(list.filter((t) => t.id !== id))
toast.update = (id, p) => emit(list.map((t) => (t.id === id ? { ...t, ...p } : t)))
// shorthands shared by the pages: an action that can be taken back, following someone, copying text
toast.undo = (text, onClick, opts = {}) => toast(text, 'info', { action: { label: 'بازگرداندن', onClick }, ...opts })
toast.follow = (u, was, undo) => (was ? toast.undo(`دیگر ${u} را دنبال نمی‌کنید`, undo) : toast(`${u} را دنبال می‌کنید`))
toast.copy = (text, ok) => (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => toast(ok), () => toast('کپی انجام نشد', 'error'))
toast.promise = (p, { loading, success, error }) => {
  const id = toast(loading, 'loading'), say = (m, v) => (typeof m === 'function' ? m(v) : m)
  return p.then((v) => { toast.update(id, { text: say(success, v), kind: 'ok', timeout: 4000 }); return v }, (e) => { toast.update(id, { text: say(error, e), kind: 'error', timeout: 4000 }); throw e })
}

const ICON = {
  ok: <path d={GL.success} />,
  info: <path d={GL.info} />,
  warn: <path d={GL.warning} />,
  error: <path d={GL.error} />,
  loading: <path d={GL.loading} />,
}
const TONE = { ok: 'text-up', info: 'text-brand-light', warn: 'text-amber-500', error: 'text-down', loading: 'animate-spin text-muted' }
const GAP = 10, PEEK = 10, EASE = { duration: .42, ease: [0.22, 1, 0.36, 1] }

// only transform and opacity move, so nothing is laid out again during the animation
function Card({ t, i, y, front, h, open, onSize }) {
  const ref = useRef(null), dir = useRef(-1)   // dir: the side it leaves to, the way it was swiped
  useLayoutEffect(() => { onSize(t.id, ref.current.offsetHeight) }, [t.text, t.description])
  // the timer waits while the stack is open
  useEffect(() => { if (open || !t.timeout) return; const x = setTimeout(() => toast.close(t.id), t.timeout); return () => clearTimeout(x) }, [open, t.timeout, t.id])
  const shrink = open ? 1 : 1 - i * .06
  return (
    <motion.div data-toast role={t.kind === 'error' ? 'alert' : 'status'} drag="x" dragSnapToOrigin dragElastic={.9} dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, d) => { const v = Math.abs(d.velocity.x) > 500 ? d.velocity.x : Math.abs(d.offset.x) > 80 ? d.offset.x : 0; if (v) { dir.current = Math.sign(v); toast.close(t.id) } }}
      initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: open ? -y : h - front - i * PEEK, scale: shrink }} variants={{ gone: () => ({ pointerEvents: 'none', opacity: 0, x: dir.current * 240, transition: { duration: .22 } }) }} exit="gone" transition={EASE}
      style={{ zIndex: 10 - i, transformOrigin: 'top center', willChange: 'transform, opacity' }}
      className="pointer-events-auto absolute inset-x-0 bottom-0 cursor-grab select-none glass toast-glass overflow-hidden rounded-2xl border border-line text-ink shadow-lg active:cursor-grabbing">
      <div ref={ref} className={`flex items-center gap-3 p-4 transition-opacity duration-200 ${i && !open ? 'opacity-0' : ''}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${TONE[t.kind]}`}>{ICON[t.kind]}</svg>
        <div className="min-w-0 flex-1"><div className="text-sm font-medium leading-6">{t.text}</div>{t.description && <div className="text-xs leading-5 text-muted">{t.description}</div>}</div>
        {t.action && <button onClick={() => { t.action.onClick?.(); toast.close(t.id) }} className="h-8 shrink-0 rounded-lg border border-line px-3 text-xs font-medium transition-colors hover:bg-surface2">{t.action.label}</button>}
        <button onClick={() => toast.close(t.id)} aria-label="بستن" className="-ml-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface2 hover:text-ink"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL.close} /></svg></button>
      </div>
    </motion.div>
  )
}

export function Toaster() {
  const [items, setItems] = useState(list), [open, setOpen] = useState(false), [h, setH] = useState({})
  useEffect(() => { subs.add(setItems); return () => subs.delete(setItems) }, [])
  useEffect(() => { if (!items.length) setOpen(false) }, [items.length])
  const size = (t) => (h[t.id] || 58) + 2, onSize = (id, v) => setH((x) => (x[id] === v ? x : { ...x, [id]: v }))
  const ys = items.map((_, i) => items.slice(0, i).reduce((a, t) => a + size(t) + GAP, 0))
  const total = items.length ? (open ? ys[items.length - 1] + size(items[items.length - 1]) : size(items[0]) + (items.length - 1) * PEEK) : 0
  return (
    <div aria-live="polite" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} style={{ height: total }}
      className={`toaster fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-sm sm:left-4 sm:right-auto sm:mx-0 sm:w-full ${items.length ? '' : 'pointer-events-none'}`}>
      <AnimatePresence>{items.map((t, i) => <Card key={t.id} t={t} i={i} y={ys[i]} front={size(items[0])} h={size(t)} open={open} onSize={onSize} />)}</AnimatePresence>
    </div>
  )
}
