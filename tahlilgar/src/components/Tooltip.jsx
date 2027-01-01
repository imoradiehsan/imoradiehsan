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
  const ref = useRef(null), [anchor, setAnchor] = useState(null)

  useEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    let t
    const on = () => { clearTimeout(t); t = setTimeout(() => setAnchor(el.getBoundingClientRect()), delay) }
    const off = () => { clearTimeout(t); setAnchor(null) }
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

  return (
    <>
      <span ref={ref} hidden />
      {anchor && <TipBubble anchor={anchor} side={side} wide={wide}><TipBody {...{ title, value, pct, tone, text }}>{children}</TipBody></TipBubble>}
    </>
  )
}

// what every tooltip says, in one type scale: a lone label, or a muted heading over a value, a text or richer content
export function TipBody({ title, value, pct, tone = '', text, children }) {
  const lone = value == null && !text && !children, mid = value != null && !text && !children ? 'text-center justify-center' : ''   // a heading over one number is centred
  return <>
    {title && <span className={`block ${lone ? 'whitespace-pre-line text-xs font-medium leading-5 text-ink' : `text-[11px] leading-5 text-muted ${mid}`}`}>{title}</span>}
    {value != null && <span className={`num flex items-center gap-2 whitespace-nowrap text-sm font-bold text-ink ${mid}`}><span>{value}</span>{pct && <span className={`text-xs ${tone}`} dir="ltr">{pct}</span>}</span>}
    {text && <span className="mt-0.5 block text-xs leading-6 text-ink">{text}</span>}
    {children && <div className="mt-0.5 text-xs leading-6 text-ink">{children}</div>}
  </>
}

// the one bubble: sits beside `anchor` (a DOMRect) on top of everything, stays inside the window and points at the anchor
export function TipBubble({ anchor, side = 'top', wide, children }) {
  const bub = useRef(null), [pos, setPos] = useState(null)
  useLayoutEffect(() => {
    if (!anchor || !bub.current) return
    const b = { width: bub.current.offsetWidth, height: bub.current.offsetHeight }, gap = 9, m = 8
    const ax = anchor.left + anchor.width / 2, ay = anchor.top + anchor.height / 2, right = anchor.left + anchor.width, bottom = anchor.top + anchor.height
    const clamp = (v, a, z) => Math.min(Math.max(v, a), z)
    if (side === 'right' || side === 'left') {
      let r = side === 'right'
      if (r && right + b.width + gap > innerWidth - m) r = false
      else if (!r && anchor.left - b.width - gap < m) r = true
      const top = clamp(ay - b.height / 2, m, innerHeight - b.height - m)
      return setPos({ left: r ? right + gap : anchor.left - b.width - gap, top, at: r ? 'r' : 'l', arrow: clamp(ay - top, 12, b.height - 12) })
    }
    let up = side === 'top'
    if (up && anchor.top - b.height - gap < m) up = false
    else if (!up && bottom + b.height + gap > innerHeight - m) up = true
    const left = clamp(ax - b.width / 2, m, innerWidth - b.width - m)
    setPos({ left, top: clamp(up ? anchor.top - b.height - gap : bottom + gap, m, innerHeight - b.height - m), at: up ? 'u' : 'd', arrow: clamp(ax - left, 14, b.width - 14) })
  }, [anchor, side, children])
  const ARROW = { u: '-bottom-[5px] border-b border-r', d: '-top-[5px] border-l border-t', r: '-left-[5px] border-b border-l', l: '-right-[5px] border-r border-t' }
  return createPortal(
    <div ref={bub} role="tooltip" dir="rtl" style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, opacity: pos ? 1 : 0 }}
      className={`tip tip-pop pointer-events-none fixed z-[9999] w-max px-3 py-2 ${wide ? 'max-w-[344px]' : 'max-w-[240px]'}`}>
      {children}
      {pos && <i aria-hidden style={{ [pos.at === 'u' || pos.at === 'd' ? 'left' : 'top']: pos.arrow - 4 }} className={`tip-arrow absolute h-2 w-2 rotate-45 ${ARROW[pos.at]}`} />}
    </div>, document.body)
}

// Chart hover card in the same design as <Tooltip/>: recharts passes active/payload/label,
// `rows(datum, label)` returns [[name, value, colour?]]; colour shows as a small series dot.
// The one hover card for every chart: the date or time centred on a soft band, then rows of [label, value, series colour]
export function HoverCard({ title, rows, children, className = '', style }) {
  return (
    <div dir="rtl" style={style} className={`tip pointer-events-none min-w-[176px] overflow-hidden ${className}`}>
      {title != null && <div className="num border-b border-line bg-brand/10 px-3 py-1.5 text-center text-xs font-bold leading-5 text-ink">{title}</div>}
      <div className="space-y-1.5 px-3 py-2.5">
        {rows.filter((r) => r && r[1] != null).map(([k, v, c]) => (
          <div key={k} className="flex items-center justify-between gap-6 text-xs leading-5">
            <span className="flex items-center gap-2 whitespace-nowrap text-muted"><i className="h-3 w-[3px] rounded-full" style={{ background: c || 'rgb(var(--muted) / .5)' }} />{k}</span>
            <b className="num whitespace-nowrap text-[13px] text-ink" dir="ltr">{v}</b>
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
