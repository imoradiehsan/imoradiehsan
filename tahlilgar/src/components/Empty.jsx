import { useEffect, useRef, useState } from 'react'

// one empty state for the whole app; it pads itself so its icon sits at the same height in
// the left and right panels, so two empty panels face each other
const P = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  post: <><rect x="3.5" y="4" width="17" height="16" rx="3" /><circle cx="9" cy="10" r="1.8" /><path d="m20.5 15.5-4.5-4.5-8 8" /></>,
  chat: <><path d="M4 5.5h16v10.5H9l-5 4z" /><path d="M8.5 10h7M8.5 13h4" /></>,
  list: <><rect x="4" y="3.5" width="16" height="17" rx="3" /><path d="M8 8.5h8M8 12h8M8 15.5h5" /></>,
  user: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /><path d="m4 4 16 16" /></>,
  inbox: <><path d="M4 13.5 6.5 5h11l2.5 8.5V19H4z" /><path d="M4 13.5h4.5l1 2h5l1-2H20" /></>,
  filter: <path d="M4 5h16l-6 7.5V19l-4-2v-4.5z" />,
  chart: <><path d="M4 19h16" /><path d="M6 15l4-4 3 3 5-6" /></>,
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
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{P[icon] || P.search}</svg>
        </span>
      </span>
      <b className="mt-4 text-[15px]">{t}</b>
      {d && <span className="mt-1.5 max-w-[260px] text-xs leading-5 text-muted">{d}</span>}
      {action && <button onClick={action[1]} className="btn btn-primary mt-5 h-10 gap-1.5 px-4 text-sm"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>{action[0]}</button>}
    </div>
  )
}
