// دیده‌بان و پرتفوی: جدول، حالت تابلو، جابجایی ردیف‌ها، چند دیده‌بان، افزودن نماد، تنظیمات
import { needPlan } from '../data/session'
import { atLimit, limitText, spend } from '../data/session'
import Tooltip, { HoverCard } from './Tooltip'
import { toast } from './Toast'
import CloseIcon from './CloseIcon'
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, Reorder, useDragControls } from 'framer-motion'
import { SYMBOLS, fa } from '../data/market'
import { symbolData } from '../data/symbol'
import { useSort, SortHead } from './sort'
import { Modal, Dropdown } from './SitePanel'
import EmptyState from './Empty'
import { openCtx } from './Shortcuts'

const big = (n) => (n >= 1e9 ? fa(n / 1e9, 1) + ' B' : n >= 1e6 ? fa(n / 1e6, 1) + ' M' : n >= 1e3 ? fa(n / 1e3, 1) + ' K' : fa(n))
const sgn = (v, d = 2) => `${v >= 0 ? '+' : '−'}${fa(Math.abs(v), d)}٪`
const Pct = ({ v, d = 2, className = '' }) => <span className={`num ${v >= 0 ? 'text-up' : 'text-down'} ${className}`} dir="ltr">({sgn(v, d)})</span>
const I = {
  move: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" /></svg>,
  gear: <svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></svg>,
  grip: <svg strokeLinejoin="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M5 8h14M5 12h14M5 16h14" /></svg>,
  plus: <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>,
  edit: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /></svg>,
  trash: <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>,
  star: (on) => <svg strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" /></svg>,
  chev: <svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m15 6-6 6 6 6" /></svg>,
  play: <svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7l5.5-3.5Z" fill="currentColor" /></svg>,
  list: <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>,
  board: <svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /></svg>,
  swap: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></svg>,
}

// per-symbol numbers the watchlist needs (deterministic sample data)
function rowData(x) {
  const d = symbolData(x)
  const seed = [...x.s].reduce((a, c) => a + c.charCodeAt(0), 0)
  const vol = Number(String(d.stats[0][1]).replace(/[^\d۰-۹٫.]/g, '').replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace('٫', '.')) * 1e6 || (seed % 200) * 1e6
  const avg = vol * (.6 + (seed % 9) / 10)
  const m1 = (x.spark.at(-1).v - x.spark[0].v) / x.spark[0].v * 100
  const close = Math.round(x.p * (1 - x.c / 300))
  return { ...x, d, vol, avg, m1, close, closeP: (close - d.prev) / d.prev * 100 }
}

function Spark({ data, up }) {
  const vs = data.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), W = 84, H = 26
  const pts = vs.map((v, i) => [i / (vs.length - 1) * W, H - 2 - (v - lo) / (hi - lo || 1) * (H - 4)])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('')
  const col = up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-[26px] w-full max-w-[84px]" style={{ direction: 'ltr' }}>
      <path d={`${line}L${W},${H}L0,${H}Z`} fill={col} opacity=".15" />
      <path d={line} fill="none" stroke={col} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function Toggle({ on, set, label }) {
  return (
    <button onClick={() => set(!on)} className="flex items-center gap-2 text-xs text-muted" role="switch" aria-checked={on}>
      {label}
      <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${on ? 'justify-end bg-brand' : 'justify-start bg-line'}`}><motion.span className="h-4 w-4 rounded-full bg-white shadow" /></span>
    </button>
  )
}

/* ---------------- small centered dialog for name prompts and confirmations ---------------- */
// confirm dialog: the app's standard centered warning (same as logout)
export function Dialog({ open, title, text, okText = 'حذف', danger = true, onOk, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} actions={<>
      <button onClick={onOk} className={`h-11 flex-1 rounded-xl font-bold text-white ${danger ? 'bg-down' : 'bg-brand'}`}>{okText}</button>
      <button onClick={onCancel} className="h-11 flex-1 rounded-xl border border-line font-bold hover:bg-surface2">انصراف</button></>}>
      <p className="text-sm leading-7 text-muted">{text}</p>
    </Modal>
  )
}

// portfolio row lives at top level so re-renders of the list never remount it (which replayed its animations)
function PortRow({ x, reorder, onPick, cols, sym, amtCell, onDetail }) {
  const controls = useDragControls()
  const body = (
    <div data-sym={x.s} data-list="port" onClick={() => !reorder && onPick(x)} onDoubleClick={() => !reorder && onDetail?.(x.s)} className={`grid items-center gap-2 border-b border-line/60 px-3 py-2.5 text-xs transition-colors ${cols} ${reorder ? 'bg-surface' : 'cursor-pointer hover:bg-surface2/50'} ${!reorder && sym.s === x.s ? 'bg-brand/10' : ''}`}>
      <span className="flex items-center gap-1.5">{reorder && <span onPointerDown={(e) => { e.preventDefault(); window.getSelection()?.removeAllRanges(); controls.start(e) }} className="cursor-grab touch-none text-muted">{I.grip}</span>}<i className={`h-2 w-2 rounded-sm ${x.c >= 0 ? 'bg-up' : 'bg-down'}`} /><b className="text-sm">{x.s}</b></span>
      <span className="num text-center leading-5"><span className="block font-semibold">{fa(x.price)}</span><Pct v={x.c} className="text-[10px]" /></span>
      {amtCell(x.plAmt, x.pl, x.pl >= 0)}
      {amtCell(x.val, x.w, null)}
      {reorder ? <span /> : <button onClick={(e) => { e.stopPropagation(); onDetail?.(x.s) }} aria-label={`جزئیات ${x.s}`} title="جزئیات و ویرایش" className="-mr-1 grid h-7 w-6 place-items-center rounded-md text-muted transition-colors hover:bg-surface2 hover:text-brand-light">{detIco}</button>}
    </div>
  )
  return reorder ? <Reorder.Item value={x.s} dragListener={false} dragControls={controls} className="bg-surface" whileDrag={{ zIndex: 5, boxShadow: '0 12px 30px -10px rgba(0,0,0,.5)' }}>{body}</Reorder.Item> : body
}

// small styled tooltip under icon buttons (replaces the native title bubble)
export function Tip({ text, children }) {
  return <span className="relative inline-flex">{children}<Tooltip title={text} side="bottom" delay={150} /></span>
}

/* ---------------- one table row (with drag handle in reorder mode) ---------------- */
function Row({ r, cols, active, reorder, onPick }) {
  const controls = useDragControls()
  const body = (
    <div data-sym={r.s} data-list="watch" onClick={() => !reorder && onPick(r)} style={{ gridTemplateColumns: cols }} className={`group/row relative grid items-center gap-2 border-b border-line/60 px-3 py-2.5 text-xs transition-colors ${reorder ? 'bg-surface' : 'cursor-pointer hover:bg-surface2/50'} ${active ? 'bg-brand/10' : ''}`}>
      <span className="flex min-w-0 items-center gap-1.5">
        {reorder && <span onPointerDown={(e) => { e.preventDefault(); window.getSelection()?.removeAllRanges(); controls.start(e) }} className="cursor-grab touch-none text-muted active:cursor-grabbing" title="جابجایی">{I.grip}</span>}
        <i className={`h-2 w-2 shrink-0 rounded-sm ${r.c >= 0 ? 'bg-up' : 'bg-down'}`} />
        <b className="truncate text-sm">{r.s}</b>
      </span>
      <span className="num text-center leading-5"><span className="block font-semibold">{fa(r.p)}</span><Pct v={r.c} className="text-[10px]" /></span>
      <span className="num overflow-hidden text-center leading-5 text-muted" dir="ltr"><span className="block text-ink">{big(r.vol)}</span>{big(r.avg)}</span>
      {cols.split(' ').length === 4 && <span className="flex min-w-0 flex-col items-center"><Spark data={r.spark} up={r.m1 >= 0} /><span className={`num text-[10px] ${r.m1 >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{sgn(r.m1)}</span></span>}
    </div>
  )
  return reorder
    ? <Reorder.Item value={r.s} dragListener={false} dragControls={controls} className="relative select-none bg-surface" whileDrag={{ boxShadow: '0 12px 30px -10px rgba(0,0,0,.5)', zIndex: 5 }}>{body}</Reorder.Item>
    : body
}

/* ---------------- tablo (board) card ---------------- */
function Board({ r, fav, toggleFav, onPick, active }) {
  const { d } = r, span = d.limHi - d.limLo, pos = (v) => Math.min(100, Math.max(0, (v - d.limLo) / span * 100))
  const b = d.book[0], mx = Math.max(b.bq, b.aq)
  return (
    <motion.div onClick={() => onPick(r)} className={`cursor-pointer overflow-hidden rounded-2xl border bg-surface2/25 dark:bg-card text-xs transition-colors hover:border-brand/40 ${active ? 'border-brand/50' : 'border-line'}`}>
      <div className="flex items-center gap-2 px-3 pt-3">
        <span className="flex w-16 shrink-0 items-center gap-1.5"><i className={`h-2 w-2 rounded-sm ${r.c >= 0 ? 'bg-up' : 'bg-down'}`} /><b className="truncate text-sm">{r.s}</b></span>
        <div className="min-w-0 flex-1">
          <div className="num flex items-center justify-center gap-1.5"><span className="text-[10px]">▼</span><b className="text-sm">{fa(r.p)}</b><Pct v={r.c} className="text-[10px]" /></div>
          <div className="relative my-1.5 h-1.5 rounded-full bg-line" dir="ltr">
            <span className="absolute inset-y-0 rounded-full bg-down" style={{ left: `${pos(d.low)}%`, width: `${Math.max(0, pos(d.prev) - pos(d.low))}%` }} />
            <span className="absolute inset-y-0 rounded-full bg-up" style={{ left: `${pos(d.prev)}%`, width: `${Math.max(0, pos(d.high) - pos(d.prev))}%` }} />
            <span className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-down" style={{ left: `${pos(d.low)}%` }} />
            <span className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-up" style={{ left: `${pos(d.high)}%` }} />
          </div>
          <div className="num flex items-center justify-center gap-1.5 text-muted"><span className="text-[10px]">▲</span><span className="text-ink">{fa(r.close)}</span><Pct v={r.closeP} className="text-[10px]" /></div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); toggleFav() }} className={fav ? 'text-amber-400' : 'text-muted hover:text-ink'} title="حذف از دیده‌بان">{I.star(fav)}</button>
      </div>
      <div className="num mx-3 mt-2 grid grid-cols-6 items-center gap-1 border-t border-line/60 py-2 text-center text-[11px]">
        <span className="text-muted">{fa(b.bn)}</span>
        <span className="relative"><span className="absolute inset-y-0 right-0 rounded bg-up/20" style={{ width: `${b.bq / mx * 100}%` }} /><span className="relative">{big(b.bq)}</span></span>
        <span className="border-l border-line leading-4"><b>{fa(b.bp)}</b></span>
        <span className="leading-4"><b>{fa(b.ap)}</b></span>
        <span className="relative"><span className="absolute inset-y-0 left-0 rounded bg-down/20" style={{ width: `${b.aq / mx * 100}%` }} /><span className="relative">{big(b.aq)}</span></span>
        <span className="text-muted">{fa(b.an)}</span>
      </div>
      <div className="num flex justify-between bg-brand/5 px-3 py-1.5 text-[11px] text-muted">
        <span>حجم: <b className="text-ink" dir="ltr">{big(r.vol)}</b></span>
        <span className="flex items-center gap-1">مبنا: <b className="text-ink">{fa(1)}</b><i className="grid h-3.5 w-3.5 place-items-center rounded-full bg-brand text-[8px] not-italic text-white">✓</i></span>
        <span>میانگین: <b className="text-ink" dir="ltr">{big(r.avg)}</b></span>
      </div>
    </motion.div>
  )
}

/* ---------------- portfolio ---------------- */
const HOLD = { 'فولاد': [42000, 5810], 'شستا': [120000, 1295], 'خودرو': [60000, 3050], 'فارس': [8000, 10600], 'فملی': [15000, 6600], 'کگل': [20000, 4800], 'وبملت': [50000, 3400], 'شپنا': [6000, 8100], 'خساپا': [30000, 2500], 'رمپنا': [9000, 5900] }
const FEE = 0.00575
// the last row of a list: add a symbol (also the N key)
function AddRow({ onClick }) {
  return (
    <button onClick={onClick} className="group flex h-11 w-full items-center gap-2 px-3 text-right text-xs text-muted transition-colors hover:text-brand-light">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md [&>svg]:h-4 [&>svg]:w-4">{I.plus}</span>
      <span className="flex-1">افزودن نماد</span>
      <kbd className="grid h-5 min-w-5 place-items-center rounded border border-line px-1 font-sans text-[10px] font-bold opacity-0 transition-opacity group-hover:opacity-100">N</kbd>
    </button>
  )
}
const trashIco = <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
const detIco = <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M14 3l5 5M14 3v5h5M9 12h6M9 16h3" /><path d="m17.5 14.5 2 2-4 4H13.5v-2z" /></svg>
const chevIco = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>
const todayFa = () => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

function Portfolio({ sym, onPick, items, setItems, reorder, settings, holds, onAdd, onDetail }) {
  const [period, setPeriod] = useState('day')     // day | total | value
  const [hold, setHold] = useState(false), [sum, setSum] = useState(false)
  useEffect(() => { if (hold) return; const t = setInterval(() => setPeriod((x) => ({ day: 'total', total: 'value', value: 'day' })[x]), 4000); return () => clearInterval(t) }, [hold, period])
  const [unit, setUnit] = useState('pct')         // pct | amt
  const rows = useMemo(() => {
    const r = items.map((s) => SYMBOLS.find((x) => x.s === s)).filter(Boolean).map((x) => {
      const { q, avg } = holds[x.s] || { q: 10000, avg: x.p * .9 }
      const price = settings.by === 'close' ? Math.round(x.p * (1 - x.c / 300)) : x.p
      const val = q * price * (settings.fee ? 1 - FEE : 1), cost = q * avg
      return { ...x, q, avg, price, val, plAmt: val - cost, pl: (val - cost) / cost * 100, dayAmt: val * x.c / (100 + x.c) }
    })
    const tot = r.reduce((a, x) => a + x.val, 0)
    return r.map((x) => ({ ...x, w: x.val / tot * 100 }))
  }, [items, settings, holds])
  const [sorted, st, toggle] = useSort(rows, { s: (x) => x.s, p: (x) => x.c, pl: (x) => x.pl, w: (x) => x.w })
  const total = rows.reduce((a, x) => a + x.val, 0)
  const dayAmt = rows.reduce((a, x) => a + x.dayAmt, 0), allAmt = rows.reduce((a, x) => a + x.plAmt, 0), cost = rows.reduce((a, x) => a + x.q * x.avg, 0)
  const [amt, pct] = period === 'total' ? [allAmt, allAmt / cost * 100] : [dayAmt, dayAmt / (total - dayAmt) * 100]
  const cols = 'grid-cols-[minmax(52px,1.3fr)_minmax(70px,1fr)_minmax(56px,1fr)_minmax(50px,1fr)_20px]'
  const amtCell = (a, p, up) => unit === 'amt'
    ? <span className="num text-center leading-5" dir="ltr"><span className={`block font-semibold ${up == null ? '' : up ? 'text-up' : 'text-down'}`}>{big(Math.abs(a))}</span><span className={`text-[10px] ${up == null ? 'text-muted' : up ? 'text-up' : 'text-down'}`}>{up == null ? fa(p, 2) + '٪' : sgn(p)}</span></span>
    : <span className={`num text-center font-semibold ${up == null ? 'text-muted' : up ? 'text-up' : 'text-down'}`} dir="ltr">{up == null ? fa(p, 2) + '٪' : sgn(p)}</span>
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
      {reorder ? (
        <motion.div key="re" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: -6 }} className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b border-brand/40 bg-surface bg-gradient-to-b from-brand/10 to-brand/10 px-3 text-xs">
          <span className="text-brand-light">{I.move}</span><span className="flex-1">ردیف‌ها را با دستگیره بکشید و جابجا کنید</span>
          <button onClick={settings.done} className="btn btn-on !h-7">پایان</button>
        </motion.div>
      ) : (
      <motion.div key="tb" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: 6 }} className="num glass-bar sticky top-0 z-20 flex h-12 shrink-0 items-center gap-1 border-b border-line bg-surface px-3 text-xs text-muted">
        <div className="relative ml-2 min-w-0 flex-1" onMouseEnter={() => { setHold(true); setSum(true) }} onMouseLeave={() => { setHold(false); setSum(false) }}>
        <button aria-label="خلاصه بازده پرتفوی" className="relative h-9 w-full overflow-hidden rounded-xl border border-line/70 bg-surface2/40 text-right transition-colors hover:border-brand/40 hover:bg-surface2">
          <AnimatePresence initial={false}>
            <motion.span key={period} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: .35, ease: 'easeOut' }} className="absolute inset-0 flex items-center gap-1.5 whitespace-nowrap px-3">
              {period === 'value' ? <>ارزش روز: <b className="text-ink" dir="ltr">{big(total)}</b></> : <>{period === 'day' ? 'بازده روز' : 'بازده فعلی'}: <b className={amt >= 0 ? 'text-up' : 'text-down'} dir="ltr">{amt >= 0 ? '+' : '−'}{big(Math.abs(amt))} ({sgn(pct)})</b></>}
            </motion.span>
          </AnimatePresence>
        </button>
        {sum && <div className="absolute inset-x-0 top-full z-40 mt-1"><HoverCard className="w-full !min-w-0" title="خلاصه پرتفوی" rows={[
          ['بازده روز', `${dayAmt >= 0 ? '+' : '−'}${big(Math.abs(dayAmt))} (${sgn(dayAmt / (total - dayAmt) * 100)})`, dayAmt >= 0 ? 'rgb(var(--up))' : 'rgb(var(--down))'],
          ['بازده فعلی', `${allAmt >= 0 ? '+' : '−'}${big(Math.abs(allAmt))} (${sgn(allAmt / cost * 100)})`, allAmt >= 0 ? 'rgb(var(--up))' : 'rgb(var(--down))'],
          ['ارزش روز', fa(Math.round(total))],
          ['تاریخ تشکیل', '۱۴۰۰/۰۵/۲۹'],
        ]} /></div>}
        </div>
        <Tip text={unit === 'pct' ? 'نمایش مبلغ' : 'نمایش درصد'}><button onClick={() => setUnit(unit === 'pct' ? 'amt' : 'pct')} aria-label={unit === 'pct' ? 'نمایش مبلغ' : 'نمایش درصد'} className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${unit === 'amt' ? 'bg-brand/15 text-brand-light' : 'text-muted hover:bg-surface2 hover:text-ink'}`}>{I.swap}</button></Tip>
        {settings.toolbar}
      </motion.div>
      )}
      </AnimatePresence>
      <div className={`sticky top-12 z-10 grid items-center gap-2 border-b border-line bg-surface2 px-3 py-2 text-[11px] text-muted ${cols}`}>
        <SortHead label="نماد" k="s" s={reorder ? null : st} toggle={reorder ? () => {} : toggle} align="start" /><SortHead label="آخرین قیمت" k="p" s={reorder ? null : st} toggle={reorder ? () => {} : toggle} />
        <SortHead label="سود / زیان" k="pl" s={reorder ? null : st} toggle={reorder ? () => {} : toggle} /><SortHead label="٪ از پرتفوی" k="w" s={reorder ? null : st} toggle={reorder ? () => {} : toggle} /><span />
      </div>
      {reorder
        ? <Reorder.Group axis="y" values={items} onReorder={setItems} className="select-none">{items.map((s) => { const x = rows.find((r) => r.s === s); return x && <PortRow key={s} x={x} reorder={reorder} onPick={onPick} cols={cols} sym={sym} amtCell={amtCell} onDetail={onDetail} /> })}</Reorder.Group>
        : sorted.map((x) => <PortRow key={x.s} x={x} reorder={reorder} onPick={onPick} cols={cols} sym={sym} amtCell={amtCell} onDetail={onDetail} />)}
      {!reorder && rows.length > 0 && <AddRow onClick={onAdd} />}
      {!rows.length && <EmptyState icon="list" t="این پرتفوی هنوز نمادی ندارد" d="اولین سهم خود را با تعداد و قیمت خرید اضافه کنید" action={['افزودن نماد', onAdd]} />}
    </>
  )
}

/* ---------------- main ---------------- */
export default function Watchlist({ sym, setSym, initial = 'watch' }) {
  const [sub, setSub] = useState(initial)
  useEffect(() => setSub(initial), [initial])
  const [lists, setLists] = useState([
    { id: 'd', name: 'دیده‌بان پیش‌فرض', items: SYMBOLS.slice(0, 8).map((x) => x.s), fixed: true },
    { id: 't', name: 'تست', items: ['شستا'] },
  ])
  const [cur, setCur] = useState('d')
  const [plists, setPlists] = useState([{ id: 'p', name: 'پرتفوی پیش‌فرض', items: Object.keys(HOLD), fixed: true }])
  const [pcur, setPcur] = useState('p')
  const [pset, setPset] = useState({ fee: false, by: 'last' })
  const [holds, setHolds] = useState(() => Object.fromEntries(Object.entries(HOLD).map(([k, [q, avg]], i) => [k, { q, avg, date: `۱۴۰۴/۰${1 + (i % 9)}/${String(10 + i * 2).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])}` }])))
  const [pdetail, setPdetail] = useState(null), [pdel, setPdel] = useState(null)
  const plist = plists.find((l) => l.id === pcur) || plists[0]
  const setPItems = (items) => setPlists((ls) => ls.map((l) => (l.id === plist.id ? { ...l, items } : l)))
  const [board, setBoard] = useState(false)
  const [reorder, setReorder] = useState(false)
  const say = (m) => toast(m)
  const [del, setDel] = useState(null)   // symbol waiting for remove confirmation
  const [opts, setOpts] = useState({ chart: true, vol: true })
  const [sheet, setSheet] = useState(null) // 'lists' | 'add' | 'settings'
  const list = lists.find((l) => l.id === cur) || lists[0]
  // entering a tab or switching lists selects its first symbol, so the site panel always shows something
  useEffect(() => {
    const code = (sub === 'port' ? plist : list).items[0]
    const x = SYMBOLS.find((y) => y.s === code)
    if (x) setSym(x, true)   // silent: switching tabs keeps the market summary open
  }, [sub, cur, pcur])
  const rows = useMemo(() => list.items.map((s) => SYMBOLS.find((x) => x.s === s)).filter(Boolean).map(rowData), [list.items])
  const [sorted, st, toggle] = useSort(rows, { s: (r) => r.s, p: (r) => r.c, v: (r) => r.vol, m: (r) => r.m1 })
  const setItems = (items) => setLists((ls) => ls.map((l) => (l.id === list.id ? { ...l, items } : l)))
  // keyboard: ↑/↓ move through the list, N opens add-symbol
  const symRef = useRef(sym); symRef.current = sym
  const order = sub === 'watch' ? sorted.map((r) => r.s) : plist.items
  const orderRef = useRef(order); orderRef.current = order
  const subRef = useRef(sub); subRef.current = sub
  const listRef = useRef(list); listRef.current = list
  const plistRef = useRef(plist); plistRef.current = plist
  useEffect(() => {
    const step = ({ detail: d }) => { const o = orderRef.current; if (!o.length) return; const i = o.indexOf(symRef.current?.s); const next = SYMBOLS.find((x) => x.s === o[i < 0 ? 0 : (i + d + o.length) % o.length]); if (next) { setSym(next); requestAnimationFrame(() => document.querySelector(`[data-sym="${next.s}"]`)?.scrollIntoView({ block: 'nearest' })) } }
    const add = () => setSheet(subRef.current === 'port' ? 'padd' : 'add')
    const rm = ({ detail: x }) => { const code = x || symRef.current?.s; if (subRef.current === 'port') { if (plistRef.current.items.includes(code)) setPdel(code) } else if (listRef.current.items.includes(code)) setDel(code) }
    const det = ({ detail: x }) => setPdetail(x)
    const addSym = ({ detail: code }) => { const L = listRef.current; if (L.items.includes(code)) return toast(`${code} در «${L.name}» هست`, 'info'); if (atLimit('watchCap', L.items.length)) return; setLists((ls) => ls.map((l) => (l.id === L.id ? { ...l, items: [...l.items, code] } : l))); toast(`نماد ${code} به ${L.name} اضافه شد`) }
    addEventListener('wl-step', step); addEventListener('wl-add', add); addEventListener('wl-remove', rm); addEventListener('port-detail', det); addEventListener('wl-add-sym', addSym)
    return () => { removeEventListener('wl-step', step); removeEventListener('wl-add', add); removeEventListener('wl-remove', rm); removeEventListener('port-detail', det); removeEventListener('wl-add-sym', addSym) }
  }, [])
  const showChart = opts.chart   // same columns in reorder mode: only the handle appears
  // inline template: dynamic Tailwind class names would not be generated at build time
  const cols = ['minmax(52px,1.3fr)', 'minmax(60px,1fr)', opts.vol ? 'minmax(56px,1fr)' : '0px', showChart ? 'minmax(56px,1fr)' : null].filter(Boolean).join(' ')
  const startReorder = () => { const on = !reorder; setReorder(on); setBoard(false);  }

  return (
    <div className="flex h-full flex-col">
      {/* sub tabs */}
      <div className="grid shrink-0 grid-cols-2 border-b border-line">
        {[['watch', 'دیده‌بان'], ['port', 'پرتفوی']].map(([k, t]) => (
          <button key={k} onClick={() => { setSub(k); setReorder(false) }} className={`relative h-12 text-sm ${sub === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>
            {t}{sub === k && <motion.span layoutId="wl-sub" className="absolute inset-x-8 -bottom-px h-0.5 rounded-full bg-brand-light" />}
          </button>
        ))}
      </div>

      {sub === 'watch' ? (
        <>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* toolbar: view switch on one side, row tools on the other; reorder mode replaces it with a clear "done" bar */}
          <AnimatePresence mode="wait" initial={false}>
            {reorder ? (
              <motion.div key="re" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: -6 }} className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b border-brand/40 bg-surface bg-gradient-to-b from-brand/10 to-brand/10 px-3 text-xs">
                <span className="text-brand-light">{I.move}</span><span className="flex-1">ردیف‌ها را با دستگیره بکشید و جابجا کنید</span>
                <button onClick={startReorder} className="btn btn-on !h-7">پایان</button>
              </motion.div>
            ) : (
              <motion.div key="tb" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: 6 }} className="glass-bar sticky top-0 z-20 flex h-12 shrink-0 items-center gap-1 border-b border-line bg-surface px-3">
                <div className="seg !h-8">{[[false, 'جدول'], [true, 'تابلو']].map(([k, t]) => (
                  <button key={t} onClick={() => setBoard(k)} className="seg-item !px-2.5">
                    {board === k && <motion.span layoutId="wl-view" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
                    <span className={`relative ${board === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
                  </button>
                ))}</div>
                <span className="flex-1" />
                {!board && <Tip text="جابجایی ردیف‌ها"><button onClick={startReorder} aria-label="جابجایی ردیف‌ها" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{I.move}</button></Tip>}
                <Tip text="تنظیمات ستون‌ها"><button onClick={() => setSheet('settings')} aria-label="تنظیمات ستون‌ها" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{I.gear}</button></Tip>
              </motion.div>
            )}
          </AnimatePresence>
            {board ? (
              <div className="space-y-2.5 p-3">{sorted.map((r) => <Board key={r.s} r={r} active={sym.s === r.s} onPick={setSym} fav toggleFav={() => setDel(r.s)} />)}</div>
            ) : (
              <>
                <div style={{ gridTemplateColumns: cols }} className="sticky top-12 z-10 grid items-center gap-2 border-b border-line bg-surface2 px-3 py-2 text-[10px] leading-4 text-muted">
                  <SortHead label="نماد" k="s" s={reorder ? null : st} toggle={reorder ? () => {} : toggle} align="start" />
                  <SortHead label="آخرین قیمت" k="p" s={reorder ? null : st} toggle={reorder ? () => {} : toggle} />
                  {opts.vol ? <SortHead label={<span className="leading-4">حجم معامله<br />م. حجم ۱ ماهه</span>} k="v" s={reorder ? null : st} toggle={reorder ? () => {} : toggle} /> : <span />}
                  {showChart && <SortHead label={<span className="leading-4">نمودار ۱ ماهه<br />(تقویمی)</span>} k="m" s={st} toggle={toggle} />}
                </div>
                {reorder ? (
                  <Reorder.Group axis="y" values={list.items} onReorder={setItems} className="select-none">
                    {list.items.map((s) => { const r = rows.find((x) => x.s === s); return r && <Row key={s} r={r} cols={cols} reorder active={false} onPick={setSym} /> })}
                  </Reorder.Group>
                ) : sorted.map((r) => <Row key={r.s} r={r} cols={cols} active={sym.s === r.s} onPick={setSym} />)}
              </>
            )}
            {!rows.length && <EmptyState icon="list" t="این دیده‌بان هنوز نمادی ندارد" d="نمادهایی را که دنبال می‌کنید اینجا اضافه کنید" action={['افزودن نماد', () => setSheet('add')]} />}
            {!reorder && rows.length > 0 && <AddRow onClick={() => setSheet('add')} />}
            {false && <button onClick={() => setSheet('add')} className="group flex w-full items-center gap-3 border-b border-line/60 px-3 py-2.5 text-right transition-colors hover:bg-brand/5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-dashed border-brand/50 text-brand-light transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-white">{I.plus}</span>
              <span className="min-w-0 flex-1"><b className="block text-xs text-brand-light">افزودن نماد</b><span className="block truncate text-[11px] text-muted">جستجو و انتخاب از همه نمادهای بازار</span></span>
              <kbd className="grid h-6 min-w-6 place-items-center rounded-md border border-line bg-surface2 px-1.5 font-sans text-[11px] font-bold text-muted">N</kbd>
            </button>}
          </div>

        </>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"><Portfolio sym={sym} onPick={setSym} items={plist.items} setItems={setPItems} reorder={reorder} holds={holds} onAdd={() => setSheet('padd')} onDetail={setPdetail}
          settings={{ ...pset, done: startReorder, toolbar: <>
            <Tip text="جابجایی ردیف‌ها"><button onClick={startReorder} aria-label="جابجایی ردیف‌ها" className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${reorder ? 'bg-brand/15 text-brand-light' : 'text-muted hover:bg-surface2 hover:text-ink'}`}>{I.move}</button></Tip>
            <Tip text="تنظیمات پرتفوی"><button onClick={() => setSheet('plists')} aria-label="تنظیمات پرتفوی" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{I.gear}</button></Tip>
          </> }} /></div>
      )}

      {/* list switcher (watchlists or portfolios) */}
      <div className="flex shrink-0 items-center gap-2 border-t border-line px-3 py-2">
        <ChipRail items={sub === 'watch' ? lists : plists} active={sub === 'watch' ? cur : pcur}
          pick={(id) => { (sub === 'watch' ? setCur : setPcur)(id); setReorder(false) }} manage={() => setSheet(sub === 'watch' ? 'lists' : 'plists')} />
        <StrategyFab onClick={() => setSheet('strategy')} />
      </div>

      <ListsSheet open={sheet === 'lists'} close={() => setSheet(null)} lists={lists} setLists={setLists} cur={cur} setCur={setCur} />
      <ListsSheet kind="پرتفوی" open={sheet === 'plists'} close={() => setSheet(null)} lists={plists} setLists={setPlists} cur={pcur} setCur={setPcur}
        extra={<div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
          <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={pset.fee} onChange={(e) => setPset({ ...pset, fee: e.target.checked })} className="h-4 w-4 accent-[#2E62FF]" />محاسبه کارمزد فروش</label>
          <span className="flex items-center gap-2 text-muted">ارزش بر حسب:<Dropdown up value={pset.by} options={[['last', 'آخرین قیمت'], ['close', 'قیمت پایانی']]} onChange={(v) => setPset({ ...pset, by: v })} /></span>
        </div>} />
      <Dialog open={!!del} title="حذف نماد" text={`آیا از حذف نماد «${del ?? ''}» از «${list.name}» مطمئن هستید؟`} okText="حذف" danger
        onOk={() => { const { id, items } = list; setItems(items.filter((x) => x !== del)); toast(`نماد ${del} حذف شد`, 'ok', { description: `از «${list.name}»`, action: { label: 'بازگرداندن', onClick: () => setLists((ls) => ls.map((l) => (l.id === id ? { ...l, items } : l))) } }); setDel(null) }} onCancel={() => setDel(null)} />
      <StrategySheet open={sheet === 'strategy'} close={() => setSheet(null)} target={sub === 'watch' ? list : plist} onRun={(name, n) => say(`استراتژی «${name}» روی ${fa(n)} نماد اجرا شد`)} />
      <AddSheet open={sheet === 'add'} close={() => setSheet(null)} items={list.items} setItems={setItems} name={list.name} say={say} />
      <PortAddSheet open={sheet === 'padd'} close={() => setSheet(null)} name={plist.name} have={plist.items}
        onAdd={(code, h) => { if (!plist.items.includes(code) && atLimit('portCap', plist.items.length)) return false; setHolds((x) => ({ ...x, [code]: h })); if (!plist.items.includes(code)) setPItems([...plist.items, code]); say(`نماد ${code} به ${plist.name} اضافه شد`) }} />
      <PortDetail code={pdetail} hold={holds[pdetail]} items={plist.items} holds={holds} fee={pset.fee} close={() => setPdetail(null)}
        save={(h) => { setHolds((x) => ({ ...x, [pdetail]: h })); say(`تغییرات ${pdetail} ثبت شد`) }} remove={() => setPdel(pdetail)} />
      <Dialog open={!!pdel} title="حذف نماد" text={`آیا از حذف نماد «${pdel ?? ''}» از «${plist.name}» مطمئن هستید؟`} okText="حذف" danger
        onOk={() => { setPItems(plist.items.filter((x) => x !== pdel)); say(`نماد ${pdel} از ${plist.name} حذف شد`); setPdel(null); setPdetail(null) }} onCancel={() => setPdel(null)} />
      <Modal side open={sheet === 'settings'} title="تنظیمات دیده‌بان" onClose={() => setSheet(null)} closeText="تایید" primary>
        <div className="space-y-3">
          {[['vol', 'نمایش ستون حجم معامله'], ['chart', 'نمایش نمودار ۱ ماهه']].map(([k, t]) => (
            <div key={k} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm"><span>{t}</span><Toggle on={opts[k]} set={(v) => setOpts({ ...opts, [k]: v })} label="" /></div>
          ))}
        </div>
      </Modal>
    </div>
  )
}

// manage lists: pick with a radio, rename inline, drag the handle to reorder, add from a dashed row; "تایید" applies the pick
function ListsSheet({ open, close, lists, setLists, cur, setCur, kind = 'دیده‌بان', extra }) {
  const lk = kind === 'پرتفوی' ? 'port' : 'watch'
  const [pick, setPick] = useState(cur)
  const [edit, setEdit] = useState(null), [name, setName] = useState('')
  const [adding, setAdding] = useState(false), [newName, setNewName] = useState('')
  const [delId, setDelId] = useState(null)
  useEffect(() => { if (open) { setPick(cur); setEdit(null); setAdding(false) } }, [open])
  const saveEdit = () => { if (name.trim()) setLists(lists.map((l) => (l.id === edit ? { ...l, name: name.trim() } : l))); setEdit(null) }
  const saveNew = () => { if (newName.trim()) { const id = 'l' + Date.now(); setLists([...lists, { id, name: newName.trim(), items: [] }]); setPick(id) } setAdding(false); setNewName('') }
  const confirmDel = () => { const rest = lists.filter((l) => l.id !== delId); setLists(rest); if (pick === delId) setPick(rest[0].id); if (cur === delId) setCur(rest[0].id); setDelId(null) }
  const field = 'h-9 min-w-0 flex-1 rounded-lg border border-brand/50 bg-surface2 px-3 text-sm outline-none'
  return (
    <Modal side open={open} title={`${kind === 'پرتفوی' ? 'پرتفوی‌ها' : 'دیده‌بان‌ها'} (${limitText(lk, lists.length)})`} onClose={close}
      actions={<motion.button whileTap={{ scale: .97 }} onClick={() => { setCur(pick); close() }} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-glow">تایید</motion.button>}>
      <Reorder.Group axis="y" values={lists} onReorder={setLists} className="select-none space-y-2">
        {lists.map((l) => <ListRow key={l.id} l={l} on={pick === l.id} pick={() => setPick(l.id)} editing={edit === l.id}
          editField={<input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') { e.stopPropagation(); setEdit(null) } }} onBlur={saveEdit} className={field} />}
          onEdit={() => { setEdit(l.id); setName(l.name) }} onDelete={() => setDelId(l.id)} />)}
      </Reorder.Group>
      <div className="relative mt-2 h-[52px]">
      <AnimatePresence initial={false}>
        {adding ? (
          <motion.div key="new" initial={{ opacity: 0, scale: .98 }} animate={{ opacity: 1, scale: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .15 }} className="absolute inset-0 flex items-center gap-2 rounded-xl border border-brand/50 bg-brand/5 px-3">
            <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveNew(); if (e.key === 'Escape') { e.stopPropagation(); setAdding(false); setNewName('') } }} placeholder={`نام ${kind} جدید`} className={field} />
            <button onClick={saveNew} disabled={!newName.trim()} className="btn btn-on !h-9 disabled:opacity-40">افزودن</button>
            <button onClick={() => { setAdding(false); setNewName('') }} aria-label="انصراف" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2"><CloseIcon /></button>
          </motion.div>
        ) : (
          <motion.button key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .15 }} onClick={() => !atLimit(lk, lists.length) && setAdding(true)}
            className="absolute inset-0 flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line text-sm text-muted transition-colors hover:border-brand/60 hover:text-brand-light">
            {I.plus} {kind === 'پرتفوی' ? 'پرتفوی جدید' : 'دیده‌بان جدید'}
          </motion.button>
        )}
      </AnimatePresence>
      </div>
      {extra}
      <Dialog open={!!delId} title={`حذف ${kind}`} text={`آیا از حذف ${kind} «${lists.find((l) => l.id === delId)?.name ?? ''}» مطمئن هستید؟`} okText="حذف" danger onOk={confirmDel} onCancel={() => setDelId(null)} />
    </Modal>
  )
}

function ListRow({ l, on, pick, editing, editField, onEdit, onDelete }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={l} dragListener={false} dragControls={controls} whileDrag={{ boxShadow: '0 12px 30px -10px rgba(0,0,0,.5)', zIndex: 5 }}
      className={`flex items-center gap-2 rounded-xl border px-2 py-2 text-sm transition-colors ${on ? 'border-brand/60 bg-brand/10' : 'border-line bg-surface2/30'}`}>
      <span onPointerDown={(e) => { e.preventDefault(); window.getSelection()?.removeAllRanges(); controls.start(e) }} title="برای جابجایی بکشید" className="grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center text-muted hover:text-ink active:cursor-grabbing">{I.grip}</span>
      {editing ? editField : (
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-1">
          <input type="radio" checked={on} onChange={pick} className="sr-only" />
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors ${on ? 'border-brand' : 'border-line'}`}>{on && <motion.i layoutId="radio-dot" className="h-2.5 w-2.5 rounded-full bg-brand" />}</span>
          <span className={`truncate ${on ? 'font-bold' : ''}`}>{l.name}</span>
          <span className="num shrink-0 text-xs text-muted">({fa(l.items.length)})</span>
        </label>
      )}
      {!editing && <>
        <button onClick={onEdit} title="تغییر نام" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{I.edit}</button>
        {l.fixed
          ? <span className="w-8" title="فهرست پیش‌فرض قابل حذف نیست" />
          : <button onClick={onDelete} title="حذف" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-down/15 hover:text-down">{I.trash}</button>}
      </>}
    </Reorder.Item>
  )
}

// add a holding: pick a symbol, then quantity, buy price and date
function PortAddSheet({ open, close, name, have, onAdd }) {
  const [q, setQ] = useState(''), [pick, setPick] = useState(null)
  const [n, setN] = useState(''), [price, setPrice] = useState(''), [date, setDate] = useState('')
  useEffect(() => { if (open) { setQ(''); setPick(null) } }, [open])
  const choose = (x) => { setPick(x); setN(''); setPrice(String(x.p)); setDate(todayFa()) }
  const num = (v) => +String(v).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^\d.]/g, '')
  const ok = pick && num(n) > 0 && num(price) > 0
  const found = SYMBOLS.filter((x) => x.s.includes(q) || x.n.includes(q))
  const field = 'h-11 w-full rounded-xl border border-line bg-surface2/50 px-4 text-sm outline-none transition-colors focus:border-brand/60'
  return (
    <Modal side open={open} title={pick ? `افزودن ${pick.s}` : `افزودن نماد به «${name}»`} onClose={close}
      actions={pick && <>
        <button onClick={() => setPick(null)} className="h-11 rounded-xl border border-line px-5 text-sm font-bold hover:bg-surface2">بازگشت</button>
        <button disabled={!ok} onClick={() => { if (onAdd(pick.s, { q: num(n), avg: num(price), date }) !== false) close() }} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-glow disabled:opacity-40 disabled:shadow-none">افزودن به پرتفوی</button>
      </>}>
      {!pick ? <>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نماد..." className={`mb-3 ${field}`} />
        <div className="space-y-1">
          {found.map((x) => { const on = have.includes(x.s); return (
            <button key={x.s} onClick={() => choose(x)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm hover:bg-surface2">
              <b>{x.s}</b><span className="min-w-0 flex-1 truncate text-xs text-muted">{x.n}</span>
              {on ? <span className="rounded-md bg-brand/10 px-1.5 py-0.5 text-[10px] text-brand-light">در پرتفوی</span> : <span className="text-muted">{chevIco}</span>}
            </button>) })}
        </div>
      </> : <div className="space-y-4">
        <div className="flex items-center justify-between rounded-xl bg-surface2/50 px-4 py-3 text-sm"><span><b>{pick.s}</b> <span className="text-xs text-muted">{pick.n}</span></span><span className="num text-xs text-muted">آخرین: <b className="text-ink">{fa(pick.p)}</b></span></div>
        {have.includes(pick.s) && <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs leading-6 text-amber-500">این نماد در پرتفوی هست؛ با ثبت، اطلاعات خرید قبلی جایگزین می‌شود.</p>}
        <label className="block text-xs text-muted">تعداد سهم<input autoFocus inputMode="numeric" value={n} onChange={(e) => setN(e.target.value)} placeholder="مثلا ۱۰۰۰" className={`mt-1.5 text-ink ${field}`} /></label>
        <label className="block text-xs text-muted">قیمت خرید (ریال)<input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} className={`mt-1.5 text-ink ${field}`} /></label>
        <label className="block text-xs text-muted">تاریخ خرید<input value={date} onChange={(e) => setDate(e.target.value)} placeholder="۱۴۰۵/۰۱/۰۱" className={`mt-1.5 text-ink ${field}`} /></label>
        {ok && <p className="num text-xs text-muted">ارزش خرید: <b className="text-ink">{fa(num(n) * num(price))}</b> ریال</p>}
      </div>}
    </Modal>
  )
}

// one holding: numbers, edit and remove
function PortDetail({ code, hold, items, holds, fee, close, save, remove }) {
  const x = SYMBOLS.find((y) => y.s === code)
  const [edit, setEdit] = useState(false), [n, setN] = useState(''), [price, setPrice] = useState('')
  useEffect(() => { setEdit(false) }, [code])
  const last = useRef(null); if (x && hold) last.current = { x, hold }
  const v = last.current
  const num = (s) => +String(s).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^\d.]/g, '')
  let body = null
  if (v) {
    const { x: y, hold: h } = v
    const close_ = Math.round(y.p * (1 - y.c / 300))
    const val = h.q * y.p, cost = h.q * h.avg, tradeFee = Math.round(cost * 0.00375), pl = val - cost - (fee ? val * FEE : 0)
    const tot = items.reduce((a, s) => { const z = SYMBOLS.find((t) => t.s === s); const hh = holds[s]; return a + (z && hh ? hh.q * z.p : 0) }, 0) || val
    const cell = (k, val_, cls = '') => <div className="flex h-12 items-center justify-between gap-3"><span className="text-xs text-muted">{k}</span><span className={`num text-sm font-bold ${cls}`}>{val_}</span></div>
    const field = 'h-9 w-28 rounded-lg border border-brand/50 bg-surface2 px-2 text-center text-sm outline-none focus:border-brand'
    body = <>
      <div className="mb-4 text-center"><h4 className="text-lg font-black">{y.s}</h4><p className="num mt-0.5 text-xs text-muted">تاریخ خرید: {h.date || '—'}</p></div>
      <div className="grid grid-cols-1 divide-y divide-line/60 sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0">
        <div className="divide-y divide-line/60">
          {edit ? <div className="flex h-12 items-center justify-between gap-3"><span className="text-xs text-muted">تعداد خرید</span><input autoFocus inputMode="numeric" value={n} onChange={(e) => setN(e.target.value)} className={field} /></div> : cell('تعداد خرید', fa(h.q))}
          {cell('ارزش فعلی', big(val))}
          {cell(<span className="inline-flex items-center gap-1">هزینه معامله<Tip text="کارمزد خرید که هنگام معامله از شما کسر شده؛ کارمزد خرید و فروش این سهم ۰٫۰۰۰۳۷۵ است"><span className="grid h-4 w-4 cursor-help place-items-center rounded-full border border-line text-[10px]">؟</span></Tip></span>, fa(tradeFee))}
          {cell('درصد از پرتفوی', fa(val / tot * 100, 2) + '٪')}
        </div>
        <div className="divide-y divide-line/60">
          {edit ? <div className="flex h-12 items-center justify-between gap-3"><span className="text-xs text-muted">قیمت خرید</span><input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} className={field} /></div> : cell('قیمت خرید', fa(h.avg))}
          {cell('آخرین', <>{fa(y.p)} <Pct v={y.c} className="text-[10px]" /></>)}
          {cell('پایانی', fa(close_))}
          {cell(pl >= 0 ? 'سود' : 'ضرر', <span dir="ltr">{big(Math.abs(pl))} ({sgn(pl / cost * 100)})</span>, pl >= 0 ? 'text-up' : 'text-down')}
        </div>
      </div>
    </>
  }
  return (
    <Modal side open={!!(code && hold)} title="جزئیات نماد" onClose={close}
      actions={v && (edit ? <>
        <button onClick={() => setEdit(false)} className="h-11 rounded-xl border border-line px-5 text-sm font-bold hover:bg-surface2">انصراف</button>
        <button disabled={!(num(n) > 0 && num(price) > 0)} onClick={() => { save({ ...v.hold, q: num(n), avg: num(price) }); setEdit(false) }} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-glow disabled:opacity-40">ثبت تغییرات</button>
      </> : <>
        <button onClick={remove} className="flex h-11 items-center gap-1.5 rounded-xl border border-down/30 px-4 text-sm font-bold text-down hover:bg-down/10">{trashIco}حذف نماد</button>
        <button onClick={() => { setN(String(v.hold.q)); setPrice(String(v.hold.avg)); setEdit(true) }} className="h-11 flex-1 rounded-xl bg-brand font-bold text-white hover:bg-brand-dark">ویرایش</button>
      </>)}>
      {body}
    </Modal>
  )
}

function AddSheet({ open, close, items, setItems, name, say }) {
  const [q, setQ] = useState('')
  const found = SYMBOLS.filter((x) => x.s.includes(q) || x.n.includes(q))
  return (
    <Modal side open={open} title={`افزودن نماد به «${name}» (${limitText('watchCap', items.length)})`} onClose={close} closeText="تایید" primary>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نماد..." className="mb-3 h-11 w-full rounded-xl border border-line bg-surface2/50 px-4 text-sm outline-none focus:border-brand/60" />
      <div className="space-y-1">
        {found.map((x) => { const on = items.includes(x.s); return (
          <button key={x.s} onClick={() => { if (!on && atLimit('watchCap', items.length)) return; setItems(on ? items.filter((s) => s !== x.s) : [...items, x.s]); say(on ? `نماد ${x.s} از ${name} حذف شد` : `نماد ${x.s} به ${name} اضافه شد`) }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm hover:bg-surface2">
            <span className={`grid h-5 w-5 place-items-center rounded-md border text-[11px] ${on ? 'border-brand bg-brand text-white' : 'border-line'}`}>{on && '✓'}</span>
            <b>{x.s}</b><span className="truncate text-xs text-muted">{x.n}</span>
          </button>) })}
      </div>
    </Modal>
  )
}

// extended button: shows its label for 3s, then shrinks to an icon; hover or focus shows the label again
function StrategyFab({ onClick }) {
  const [wide, setWide] = useState(true), [hover, setHover] = useState(false)
  useEffect(() => { const t = setTimeout(() => setWide(false), 3000); return () => clearTimeout(t) }, [])
  const open = wide || hover
  // pure CSS max-width/opacity transition: GPU-friendly, no per-frame layout measuring
  return (
    <button onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      aria-label="اجرای استراتژی" title="اجرای استراتژی"
      className="flex h-8 shrink-0 items-center overflow-hidden rounded-lg bg-gradient-to-l from-brand-light to-brand-dark px-2 text-xs font-bold text-white shadow-glow transition-transform active:scale-95">
      {I.play}
      <span className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,padding] duration-300 ease-out ${open ? 'max-w-[8rem] pr-1.5 opacity-100' : 'max-w-0 pr-0 opacity-0'}`}>اجرای استراتژی</span>
    </button>
  )
}

const STRATS = [
  ['breakout', 'شکست مقاومت', 'نمادهایی که امروز از مقاومت ۲۰ روزه عبور کرده‌اند'],
  ['money', 'ورود پول حقیقی', 'ورود پول حقیقی سنگین در سه روز اخیر'],
  ['rsi', 'اشباع فروش (RSI زیر ۳۰)', 'نمادهای نزدیک کف با احتمال برگشت'],
  ['volume', 'حجم مشکوک', 'حجم امروز بیش از دو برابر میانگین ماهانه'],
]
function StrategySheet({ open, close, target, onRun }) {
  const [pick, setPick] = useState('breakout')
  const cur = STRATS.find((x) => x[0] === pick)
  return (
    <Modal side open={open} title="اجرای استراتژی" onClose={close}
      actions={<motion.button whileTap={{ scale: .97 }} onClick={() => { if (spend('listRun')) return; onRun(cur[1], target.items.length); close() }} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-glow">{I.play} اجرا روی «{target.name}» ({fa(target.items.length)} نماد)</motion.button>}>
      <div className="space-y-2">
        {STRATS.map(([k, t, d]) => (
          <button key={k} onClick={() => setPick(k)} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-right transition-colors ${pick === k ? 'border-brand/60 bg-brand/10' : 'border-line hover:border-brand/30'}`}>
            <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${pick === k ? 'border-brand' : 'border-line'}`}>{pick === k && <i className="h-1.5 w-1.5 rounded-full bg-brand" />}</span>
            <span><b className="block text-sm">{t}</b><span className="text-xs text-muted">{d}</span></span>
          </button>
        ))}
      </div>
    </Modal>
  )
}

// list switcher: no visible scrollbar, faded edges only where more chips are hidden, arrows to page,
// wheel scrolls sideways, active chip always scrolled into view; a fixed "all lists" button opens the manager
function ChipRail({ items, active, pick, manage }) {
  const ref = useRef(null)
  const [edge, setEdge] = useState({ start: false, end: false })
  const measure = () => {
    const el = ref.current; if (!el) return
    const max = el.scrollWidth - el.clientWidth, x = Math.abs(el.scrollLeft)  // RTL scrollLeft is ≤ 0
    setEdge({ start: x > 2, end: x < max - 2 })
  }
  useEffect(() => { measure(); const ro = new ResizeObserver(measure); ro.observe(ref.current); return () => ro.disconnect() }, [items])
  useEffect(() => { ref.current?.querySelector('[data-on]')?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }) }, [active, items])
  // wheel scrolls sideways; drag with the mouse to scroll, and a real drag swallows the click that follows it
  useEffect(() => { const el = ref.current; const w = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) { e.preventDefault(); el.scrollLeft -= e.deltaY } }; el.addEventListener('wheel', w, { passive: false }); return () => el.removeEventListener('wheel', w) }, [])
  const drag = useRef(null)
  // the drag follows the mouse on the whole window, so leaving the bar mid-drag doesn't drop it
  const onDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false }
    const move = (ev) => { const d = drag.current; if (!d) return; const dx = ev.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; if (d.moved) ref.current.scrollLeft = d.left - dx }
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); setTimeout(() => (drag.current = null), 0) }
    addEventListener('pointermove', move); addEventListener('pointerup', up)
  }
  const mask = `linear-gradient(to left, ${edge.start ? 'transparent, #000 24px' : '#000, #000'}, ${edge.end ? '#000 calc(100% - 24px), transparent' : '#000'})`
  return (
    <>
      <div ref={ref} onScroll={measure} onPointerDown={onDown}
        onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault() } }} onDragStart={(e) => e.preventDefault()}
        className="flex min-w-0 flex-1 cursor-grab select-none items-center gap-1 overflow-x-auto [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        {items.map((l) => {
          const on = l.id === active
          return (
            <button key={l.id} data-on={on || undefined} onClick={() => pick(l.id)} onContextMenu={(e) => openCtx(e, [{ t: 'نمایش این فهرست', run: () => pick(l.id) }, { t: 'تغییر نام، ترتیب یا حذف…', run: manage }, { t: 'فهرست جدید', run: manage }, '-', { t: `کپی نمادها (${fa(l.items.length)})`, run: () => navigator.clipboard?.writeText(l.items.join('، ')).then(() => toast('نمادهای فهرست کپی شد')) }], l.name)} title={`${l.name} · ${fa(l.items.length)} نماد`}
              className={`relative flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs transition-colors ${on ? 'font-bold text-white' : 'bg-surface2/60 text-muted hover:bg-surface2 hover:text-ink'}`}>
              {on && <motion.span layoutId="chip-on" transition={{ type: 'spring', stiffness: 500, damping: 38 }} className="absolute inset-0 rounded-lg bg-brand" />}
              <span className="relative max-w-[7rem] truncate">{l.name.replace(/^(دیده‌بان|پرتفوی) /, '')}</span>
              <span className={`num relative text-[10px] ${on ? 'text-white/70' : 'text-muted/70'}`}>{fa(l.items.length)}</span>
            </button>
          )
        })}
      </div>
      <i aria-hidden className="h-5 w-px shrink-0 bg-line" />
      <button onClick={manage} title="مدیریت فهرست‌ها · افزودن، تغییر نام و ترتیب" aria-label="مدیریت فهرست‌ها" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface2 hover:text-ink">
        <svg strokeLinejoin="round" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 6h11M4 12h11M4 18h7M18 15v6M15 18h6" /></svg>
      </button>
    </>
  )
}
