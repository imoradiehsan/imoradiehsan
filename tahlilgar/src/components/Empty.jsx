import GL from './glyphs'
import { useEffect, useRef, useState } from 'react'

// one empty state for the whole app; it pads itself so its icon sits at the same height in
// the left and right panels, so two empty panels face each other
const P = {
  search: <path d={GL.search} />,
  post: <path d={GL.image} />,
  chat: <path d={GL['comment-text']} />,
  list: <path d={GL.post} />,
  user: <path d={GL['user-off']} />,
  inbox: <path d={GL.inbox} />,
  filter: <path d={GL.filter} />,
  chart: <path d={GL['line-chart-base']} />,
}
export default function EmptyState({ icon = 'search', t, d, compact, action }) {
  const ref = useRef(null), [pad, setPad] = useState(compact ? 24 : 48)
  useEffect(() => {
    if (compact) return
    const f = () => { const el = ref.current; if (!el) return; const top = el.getBoundingClientRect().top - (parseFloat(el.style.paddingTop) || 0); setPad(Math.max(24, window.innerHeight * .34 - top)) }
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f)
  }, [compact])
  return (
    <div ref={ref} style={{ paddingTop: pad }} className="flex flex-col items-center px-6 pb-10 text-center">
      <span className="relative grid h-16 w-16 place-items-center">
        <i aria-hidden className="absolute inset-0 rounded-[22px] bg-brand/10 blur-md" />
        <span className="relative grid h-16 w-16 place-items-center rounded-[22px] border border-brand/20 bg-gradient-to-b from-brand/15 to-brand/5 text-brand-light">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{P[icon] || P.search}</svg>
        </span>
      </span>
      <b className="mt-4 text-[15px]">{t}</b>
      {d && <span className="mt-1.5 max-w-[260px] text-xs leading-5 text-muted">{d}</span>}
      {action && <button onClick={action[1]} className="btn btn-primary mt-5 h-10 gap-1.5 px-4 text-sm"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={GL.plus} /></svg>{action[0]}</button>}
    </div>
  )
}
