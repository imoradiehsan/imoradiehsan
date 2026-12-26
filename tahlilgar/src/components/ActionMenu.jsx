import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

// one options menu for the whole app (⋯ on posts, replies, profile posts):
// each row is a label with its icon; danger rows are red. It opens below the button, or above when there is no room.
const S = (d) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
export const MI = {
  profile: S(<><rect x="4" y="3" width="16" height="18" rx="3" /><circle cx="12" cy="10" r="2.6" /><path d="M8 17a4 4 0 0 1 8 0" /></>),
  copy: S(<><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>),
  share: S(<><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" /></>),
  report: S(<path d="M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v3H5zM12 3v2M4.5 6l1.5 1.5M19.5 6 18 7.5" />),
  reply: S(<path d="M10 7 5 12l5 5M5 12h9a5 5 0 0 1 5 5v1" />),
}
export default function ActionMenu({ rect, items, onClose }) {
  if (!rect) return null
  const h = items.length * 44 + 8, up = rect.bottom + h + 8 > innerHeight
  return createPortal(<>
    <div className="fixed inset-0 z-[90]" onClick={onClose} />
    <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .12 }}
      style={{ left: Math.max(8, Math.min(rect.left, innerWidth - 216)), ...(up ? { bottom: innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }), transformOrigin: up ? 'bottom left' : 'top left' }}
      className="fixed z-[91] w-52 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-2xl">
      {items.map(([t, ic, f, danger]) => (
        <button key={t} onClick={() => { onClose(); f() }} className={`flex h-11 w-full items-center justify-between rounded-lg px-3 text-sm transition-colors ${danger ? 'text-down hover:bg-down/10' : 'hover:bg-surface2'}`}>
          {t}<span className={danger ? '' : 'text-muted'}>{ic}</span></button>))}
    </motion.div></>, document.body)
}
