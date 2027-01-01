import GL from './glyphs'
import { Fragment } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

// one options menu for the whole app (⋯ on posts, replies, profile posts):
// each row is a label with its icon; danger rows are red. It opens below the button, or above when there is no room.
const S = (d) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
export const MI = {
  profile: S(<path d={GL['user-card']} />),
  copy: S(<path d={GL.copy} />),
  share: S(<path d={GL.share} />),
  report: S(<path d={GL.report} />),
  reply: S(<path d={GL.reply} />),
}
export default function ActionMenu({ rect, items, onClose }) {
  if (!rect) return null
  const h = items.length * 36 + 21, up = rect.bottom + h + 8 > innerHeight
  return createPortal(<>
    <div className="fixed inset-0 z-[90]" onClick={onClose} />
    <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .12 }}
      style={{ left: Math.max(8, Math.min(rect.left, innerWidth - 216)), ...(up ? { bottom: innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }), transformOrigin: up ? 'bottom left' : 'top left' }}
      className="fixed z-[91] min-w-[200px] overflow-hidden rounded-xl glass border border-line bg-surface p-1.5">
      {items.map(([t, ic, f, danger], i) => (<Fragment key={t}>
        {danger && i > 0 && !items[i - 1][3] && <div className="mx-2 my-1 h-px bg-line" />}
        <button onClick={() => { onClose(); f() }} className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-right text-sm transition-colors ${danger ? 'text-down hover:bg-down/10' : 'hover:bg-surface2'}`}>
          <span className={`grid w-4 place-items-center [&>svg]:h-4 [&>svg]:w-4 ${danger ? '' : 'text-muted'}`}>{ic}</span><span className="flex-1">{t}</span></button></Fragment>))}
    </motion.div></>, document.body)
}
