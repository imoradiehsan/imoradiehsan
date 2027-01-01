import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// One tooltip for the whole app. Place <Tooltip/> inside the element it describes:
// it listens to its parent's hover/focus and renders in a portal on top of everything,
// kept inside the viewport, with an arrow pointing at the anchor.
//   title  small muted heading
//   value  bold number (optional pct + tone beside it)
//   text   explanation paragraph
//   side   'top' (default), 'bottom', 'left' or 'right'; flips when there is no room
//   children  rich body (wide = roomier bubble)
export default function Tooltip({ title, value, pct, tone = '', text, children, wide, side = 'top', delay = 0 }) {
  const ref = useRef(null), bub = useRef(null)
  const [anchor, setAnchor] = useState(null)
  const [pos, setPos] = useState(null)

  useEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    let t
    const on = () => { clearTimeout(t); t = setTimeout(() => setAnchor(el.getBoundingClientRect()), delay) }
    const off = () => { clearTimeout(t); setAnchor(null); setPos(null) }
    el.addEventListener('mouseenter', on); el.addEventListener('mouseleave', off)
    el.addEventListener('focusin', on); el.addEventListener('focusout', off)
    el.addEventListener('mousedown', off)
    addEventListener('scroll', off, true)
    return () => {
      clearTimeout(t)
      el.removeEventListener('mouseenter', on); el.removeEventListener('mouseleave', off)
      el.removeEventListener('focusin', on); el.removeEventListener('focusout', off)
      el.removeEventListener('mousedown', off)
      removeEventListener('scroll', off, true)
    }
  }, [delay])

  useLayoutEffect(() => {
    if (!anchor || !bub.current) return
    const b = bub.current.getBoundingClientRect(), gap = 8, m = 8
    if (side === 'right' || side === 'left') {
      let r = side === 'right'
      if (r && anchor.right + b.width + gap > innerWidth - m) r = false
      else if (!r && anchor.left - b.width - gap < m) r = true
      const cy = (anchor.top + anchor.bottom) / 2
      const top = Math.min(Math.max(cy - b.height / 2, m), innerHeight - b.height - m)
      return setPos({ left: r ? anchor.right + gap : anchor.left - b.width - gap, top, h: r ? 'r' : 'l', arrow: Math.min(Math.max(cy - top, 10), b.height - 10) })
    }
    let up = side === 'top'
    if (up && anchor.top - b.height - gap < m) up = false
    else if (!up && anchor.bottom + b.height + gap > innerHeight - m) up = true
    const cx = (anchor.left + anchor.right) / 2
    const left = Math.min(Math.max(cx - b.width / 2, m), innerWidth - b.width - m)
    const top = up ? anchor.top - b.height - gap : anchor.bottom + gap
    setPos({ left, top, up, arrow: Math.min(Math.max(cx - left, 12), b.width - 12) })
  }, [anchor, side])

  return (
    <>
      <span ref={ref} hidden />
      {anchor && createPortal(
        <div ref={bub} role="tooltip" dir="rtl"
          style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, opacity: pos ? 1 : 0 }}
          className={`tip-pop glass-2 pointer-events-none fixed z-[9999] max-w-[240px] rounded-xl border border-line bg-surface2 px-3 py-2 text-right shadow-2xl ${value == null && !text && !children && String(title ?? '').length <= 34 ? 'whitespace-nowrap' : 'leading-6'} ${wide ? '!max-w-[340px]' : ''}`}>
          {title && <span className={`block ${value != null || text || children ? 'text-[11px] text-muted' : 'text-xs font-medium text-ink'}`}>{title}</span>}
          {value != null && (
            <span className="num mt-0.5 flex items-center gap-2 whitespace-nowrap text-sm font-bold text-ink">
              <span>{value}</span>{pct && <span className={`text-xs ${tone}`} dir="ltr">{pct}</span>}
            </span>
          )}
          {text && <span className="mt-0.5 block w-52 text-xs leading-6 text-ink">{text}</span>}
          {children && <div className={`mt-0.5 text-xs leading-6 text-ink ${wide ? 'w-80' : 'w-52'}`}>{children}</div>}
          {pos?.h && <i style={{ top: pos.arrow - 5 }} className={`absolute h-2.5 w-2.5 rotate-45 border-line bg-surface2 ${pos.h === 'r' ? '-left-[6px] border-b border-l' : '-right-[6px] border-r border-t'}`} />}
          {pos && !pos.h && <i style={{ left: pos.arrow - 5 }} className={`absolute h-2.5 w-2.5 rotate-45 border-line bg-surface2 ${pos.up ? '-bottom-[6px] border-b border-r' : '-top-[6px] border-l border-t'}`} />}
        </div>, document.body)}
    </>
  )
}

// Chart hover card in the same design as <Tooltip/>: recharts passes active/payload/label,
// `rows(datum, label)` returns [[name, value, colour?]]; colour shows as a small series dot.
// The one hover card for every chart: date header, then rows of [label, value, dot color]
export function HoverCard({ title, rows, children, className = '', style }) {
  return (
    <div dir="rtl" style={style} className={`glass-2 pointer-events-none min-w-[168px] overflow-hidden rounded-xl border border-line bg-surface2/95 text-right shadow-2xl ${className}`}>
      {title != null && <div className="num border-b border-line bg-surface/60 px-3 py-1.5 text-[11px] font-bold text-muted">{title}</div>}
      <div className="space-y-1 px-3 py-2">
        {rows.filter((r) => r && r[1] != null).map(([k, v, c]) => (
          <div key={k} className="flex items-center justify-between gap-5 text-xs">
            <span className="flex items-center gap-1.5 text-muted"><i className="h-2 w-2 rounded-full" style={{ background: c || 'rgb(var(--muted) / .5)' }} />{k}</span>
            <b className="num text-[13px] text-ink" dir="ltr">{v}</b>
          </div>
        ))}
        {children}
      </div>
    </div>
  )
}

// recharts adapter: recharts passes active/payload/label
export function ChartTip({ active, payload, label, title, rows }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return <HoverCard title={title ? title(d, label) : null} rows={rows(d, label)} />
}
