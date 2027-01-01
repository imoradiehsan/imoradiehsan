import GL from './glyphs'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { fa, SYMBOLS } from '../data/market'
import { fp } from '../data/display'
import { createStore } from '../data/store'
import { searchMarkets, CoinIcon, PairIcon, Disc } from './Tools'
import { SymTile, Dropdown } from './SitePanel'
import EmptyState from './Empty'
import { ico } from './Icon'
import { Search as SearchIcon } from 'react-iconly'

const T = { duration: .34, ease: [.32, .72, 0, 1] }
const recent = createStore('recent-search', [])
const G = ({ d, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
// one spelling for Arabic/Persian letters, digits, half spaces and underscores
const norm = (t = '') => String(t).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآ]/g, 'ا').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\s\u200c_/‐-]/g, '')
// best match first: whole name, then its beginning, then anywhere
const rank = (t, ...fields) => Math.min(...fields.map((f, i) => { const v = norm(f); return v === t ? 0 : v.startsWith(t) ? 1 + i : v.includes(t) ? 5 + i : 99 }))

const PAD = 4   // space between the field and its frame: small, so the frame clears the window's top edge while the field stays put
const KINDS = [['stock', 'سهام'], ['crypto', 'کریپتو'], ['forex', 'فارکس'], ['goods', 'طلا، ارز و کالا']]
const POPULAR = ['فولاد', 'شستا', 'خودرو', 'crBTC', 'gدلار']
const Pct = ({ v }) => <span dir="ltr" className={`num text-[11px] ${v > 0 ? 'text-up' : v < 0 ? 'text-down' : 'text-muted'}`}>{v > 0 ? '+' : v < 0 ? '−' : ''}{fa(Math.abs(v), 2)}٪</span>

// the header's search button grows into a frame on the same line, centred in the site panel;
// the frame keeps one size whatever is typed
export default function Search({ open, close, from, area, onSymbol, onMarket }) {
  const n = useRef(0), was = useRef(false)   // every opening is a fresh box, even while the last one is still closing
  if (open && !was.current) n.current++
  was.current = open
  return createPortal(<AnimatePresence>{open && <Box key={n.current} {...{ close, from, area, onSymbol, onMarket }} />}</AnimatePresence>, document.body)
}

function Box({ close, from, area, onSymbol, onMarket }) {
  const rectOf = (r) => { const b = r.current?.getBoundingClientRect(); return b && { left: b.left, width: b.width, top: b.top, height: b.height } }
  const btn = () => { const r = rectOf(from); return r?.width ? r : { left: innerWidth / 2 - 80, width: 160, top: 10, height: 36 } }
  // always centred in the site panel, at a width that follows the panel's; only the height of the button's line is kept
  const natural = useRef(460)   // height of the opening view, so the last row sits as close to the bottom edge as to the sides
  const frame = () => {
    const ar = rectOf(area) || { left: 0, width: innerWidth }, t0 = btn().top - PAD, top = t0 >= 0 && t0 < 80 ? t0 : 12   // stacked panels: the header can be far down the page
    const w = Math.min(ar.width - 24, Math.max(420, Math.min(760, ar.width * .6)))
    return { left: ar.left + (ar.width - w) / 2, width: w, top, height: Math.min(natural.current, 480, innerHeight - top - 16) }
  }
  const [a] = useState(() => { const r = btn(); return { left: r.left - PAD, width: r.width + PAD * 2, top: Math.max(0, r.top - PAD), height: r.height + PAD * 2, small: r.width < 60 } }), [b, setB] = useState(frame)
  const { small, ...start } = a
  useEffect(() => { const f = () => setB(frame()), ro = new ResizeObserver(f); area.current && ro.observe(area.current); addEventListener('resize', f); return () => { ro.disconnect(); removeEventListener('resize', f) } }, [])
  const [kind, setKind] = useState(null), [ind, setInd] = useState(null)
  const [q, setQ] = useState(''), [i, setI] = useState(0)
  const [rec, setRec] = recent.use()
  const input = useRef(null), list = useRef(null)
  const t = norm(q.trim()), idle = !t && !kind

  const all = useMemo(() => [...SYMBOLS.map((x) => ({ id: x.s, kind: 'stock', s: x.s, n: x.n, p: x.p, c: x.c, tag: 'سهام', sub: x.ind, x })), ...searchMarkets()], [])
  const inds = useMemo(() => [[null, 'همه صنایع'], ...[...new Set(SYMBOLS.map((x) => x.ind))].map((x) => [x, x])], [])
  const byId = (ids) => ids.map((id) => all.find((x) => x.id === id)).filter(Boolean)
  const rows = useMemo(() => {
    if (idle) return byId(POPULAR)
    const base = all.filter((x) => (!kind || x.kind === kind) && (kind !== 'stock' || !ind || x.sub === ind))
    return t ? base.map((x) => [rank(t, x.s, x.n, x.sub), x]).filter(([r]) => r < 99).sort((m, n) => m[0] - n[0]).map(([, x]) => x) : base
  }, [t, kind, ind, all, idle])
  const recents = byId(rec), hasRec = recents.length > 0
  // measured on the opening view only: typing or filtering keeps the size
  useLayoutEffect(() => {
    const l = list.current; if (!l || !idle) return
    let h = 36 + PAD * 2 + 8   // field, frame padding, the list's top margin and the body's bottom padding
    for (const c of l.parentElement.children) h += c === l ? [...l.children].reduce((n, r) => n + r.offsetHeight, 0) : c.offsetHeight
    if (h !== natural.current) { natural.current = h; setB(frame()) }
  }, [b.width, hasRec])
  useEffect(() => { setI(0); list.current?.scrollTo({ top: 0 }) }, [t, kind, ind])
  useLayoutEffect(() => { list.current?.querySelector('[data-on]')?.scrollIntoView({ block: 'nearest' }) }, [i])
  useEffect(() => { const f = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); close() } }; addEventListener('keydown', f, true); return () => removeEventListener('keydown', f, true) }, [close])

  const pick = (x) => {
    if (!x) return
    close()
    setRec((l) => [x.id, ...l.filter((y) => y !== x.id)].slice(0, 8))
    x.kind === 'stock' ? onSymbol(x.x) : onMarket(x)
  }
  const keys = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.max(0, Math.min(v + 1, rows.length - 1))) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(v - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); pick(rows[i]) }
  }
  const filter = (k) => { setKind(kind === k ? null : k); setInd(null); input.current?.focus() }
  const chip = 'flex h-8 items-center gap-2 whitespace-nowrap rounded-full border px-3 text-xs transition-colors'
  const Group = ({ title, xs, clear }) => (
    <section>
      <div className="mb-2 flex items-center justify-between"><h3 className="text-sm font-bold">{title}</h3><button onClick={clear} className="text-xs text-muted transition-colors hover:text-ink">پاک کردن</button></div>
      <div className="flex flex-wrap gap-2">{xs.map((x) => <button key={x.id} onClick={() => pick(x)} className={`${chip} border-line hover:border-brand/50 hover:bg-surface2`}>{x.s}</button>)}</div>
    </section>
  )

  return (
    <div data-overlay dir="rtl" role="dialog" aria-modal="true" aria-label="جست‌وجوی نماد" className="fixed inset-0 z-[90]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} onMouseDown={close} className="absolute inset-0 bg-black/60" />
      <motion.div initial={{ ...start, borderRadius: 22 }} animate={{ ...b, borderRadius: 22 }} exit={{ ...start, borderRadius: 22, opacity: [1, 1, 0], transition: { ...T, duration: .26 } }} transition={T}
        className="fixed flex flex-col overflow-clip bg-surface shadow-2xl ring-1 ring-line" style={{ padding: PAD }}>
        <div className={`flex h-9 shrink-0 items-center gap-2 rounded-full bg-surface2 text-[13px] ${small ? 'px-[9px]' : 'px-3'}`}>
          <span className="shrink-0 text-muted">{ico(SearchIcon, 18)}</span>
          <input ref={input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={keys} placeholder="جست‌وجو" aria-label="جست‌وجوی نماد" className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
          {q && <button onClick={() => { setQ(''); input.current?.focus() }} className="shrink-0 text-xs text-muted transition-colors hover:text-ink">پاک کردن</button>}
          <button onClick={close} aria-label="بستن" className="-ml-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"><G d={GL.close} s={16} /></button>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: .14, duration: .2 } }} exit={{ opacity: 0, transition: { duration: .08 } }} className="flex min-h-0 flex-1 flex-col px-1 pb-1" style={{ width: b.width - PAD * 2 }}>
          <div className="flex shrink-0 flex-wrap items-center gap-2 px-2 pb-1 pt-3">
            {KINDS.filter(([k]) => !kind || k === kind).map(([k, l]) => <button key={k} aria-pressed={kind === k} onClick={() => filter(k)} className={`${chip} ${kind === k ? 'border-transparent bg-ink font-bold text-surface' : 'border-transparent bg-surface2/70 text-muted hover:bg-surface2 hover:text-ink'}`}>{l}{kind === k && <G d={GL.close} s={13} />}</button>)}
            {kind === 'stock' && <Dropdown value={ind} options={inds} onChange={setInd} />}
          </div>
          {idle && recents.length > 0 && <div className="shrink-0 px-2 pt-3"><Group title="جست‌وجوهای اخیر" xs={recents.slice(0, 5)} clear={() => setRec([])} /></div>}
          {idle && <h3 className="shrink-0 px-2 pb-1 pt-3 text-sm font-bold">نمادهای پرطرفدار</h3>}
            <div ref={list} className="scroll-y -mx-1 mt-1 min-h-0 flex-1 px-1">
              {!rows.length && <EmptyState compact icon="search" t={`برای «${q.trim()}» نمادی پیدا نشد`} d={kind ? 'فیلتر را بردارید یا نام دیگری بنویسید.' : 'نام دیگری بنویسید.'} />}
              {rows.map((x, k) => (
                <button key={x.id} data-on={k === i || undefined} onMouseMove={() => i !== k && setI(k)} onClick={() => pick(x)} className={`flex w-full items-center gap-3 rounded-2xl px-2 py-1.5 text-right transition-colors ${k === i ? 'bg-surface2' : ''}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center [&>span]:!rounded-full">{x.kind === 'crypto' ? <CoinIcon s={x.s} size={38} /> : x.kind === 'forex' ? <PairIcon s={x.s} size={38} /> : x.svg ? <Disc svg={x.svg} size={38} /> : <SymTile s={x.s} size={40} />}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm">{x.s}</b><span className="mt-0.5 block truncate text-xs text-muted">{[x.n !== x.s && x.n, x.sub || x.tag].filter(Boolean).join(' | ')}</span></span>
                  <span className="shrink-0 text-left"><b className="num block text-sm">{x.kind === 'crypto' || x.kind === 'forex' ? fa(x.p, x.d) : fp(x.p, x.d)}</b><Pct v={x.c} /></span>
                </button>))}
            </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
