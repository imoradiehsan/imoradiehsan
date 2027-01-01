import { useId } from 'react'
import { motion, PresenceContext } from 'framer-motion'

// The one segmented control of the app: pick one of a few options.
// items: [value, label, icon?, title?]. `full` stretches it to the container.
// Two heights: 32px beside toolbar buttons, 40px when it stands on its own (`full` or `big`); give `label` when nothing next to it names it.
// When room runs out, SegFit shrinks the text so it stays on one line.
export default function Segment({ items, value, onChange, full, big = full, label, className = '' }) {
  const id = useId()
  return (
    <div role="group" aria-label={label} className={`seg ${big ? 'seg-big' : ''} ${full ? 'w-full' : 'shrink-0'} ${className}`}>
      {items.map(([k, t, icon, title]) => {
        const on = value === k
        return (
          <button type="button" key={String(k)} aria-pressed={on} title={title} aria-label={t ? undefined : title} onClick={() => onChange(k)} className={`seg-item ${full ? 'flex-1' : ''}`}>
            {/* kept out of any page transition around it: a sliding marker there can hold the old page on screen */}
            {on && <PresenceContext.Provider value={null}><motion.span layoutId={id} layoutDependency={value} transition={{ type: 'spring', stiffness: 500, damping: 40 }} className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-inset ring-brand/50" /></PresenceContext.Provider>}
            <span className={`relative flex items-center gap-1.5 ${on ? 'font-bold text-brand-light' : ''}`}>{icon}{t}</span>
          </button>
        )
      })}
    </div>
  )
}
