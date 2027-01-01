import GL from './glyphs'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { fa, SYMBOLS } from '../data/market'
import { avatarUri } from '../data/avatar'
import { createStore } from '../data/store'
import { searchMarkets, CoinIcon, PairIcon, Disc } from './Tools'
import { PEOPLE } from './Profile'
import { IDEAS } from './Home'
import { MENUS, READY, menuIco, SymTile, Dropdown } from './SitePanel'
import EmptyState from './Empty'

const EASE = [.32, .72, 0, 1], T = { duration: .34, ease: EASE }
const recent = createStore('recent-search', [])
const G = ({ d, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
// one spelling for Arabic/Persian letters, digits, half spaces and underscores
const norm = (t = '') => String(t).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآ]/g, 'ا').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\s\u200c_/‐-]/g, '')
// best match first: whole name, then its beginning, then anywhere
const rank = (t, ...fields) => Math.min(...fields.map((f, i) => { const v = norm(f); return v === t ? 0 : v.startsWith(t) ? 1 + i : v.includes(t) ? 5 + i : 99 }))
const find = (rows, t, f) => (t ? rows.map((x) => [rank(t, ...f(x)), x]).filter(([r]) => r < 99).sort((a, b) => a[0] - b[0]).map(([, x]) => x) : rows)

const TABS = [['sym', 'نمادها', 'نماد یا نام شرکت'], ['idea', 'تحلیل‌ها', 'نماد، عنوان یا نویسنده تحلیل'], ['user', 'کاربران', 'نام کاربر'], ['page', 'بخش‌ها', 'نام بخش یا ابزار']]
const KINDS = [['stock', 'سهام'], ['crypto', 'کریپتو'], ['forex', 'فارکس'], ['goods', 'طلا، ارز و کالا']]
const Pct = ({ v }) => <span dir="ltr" className={`num text-[11px] ${v > 0 ? 'text-up' : v < 0 ? 'text-down' : 'text-muted'}`}>{v > 0 ? '+' : v < 0 ? '−' : ''}{fa(Math.abs(v), 2)}٪</span>
const Tag = ({ children }) => <span className="shrink-0 rounded-md bg-surface2 px-1.5 py-0.5 text-[10px] text-muted">{children}</span>

// the header's search button grows into a wide field, and the results open under it
export default function Search({ open, close, from, area, onSymbol, onMarket, onIdea }) {
  const n = useRef(0), was = useRef(false)   // every opening is a fresh box, even while the last one is still closing
  if (open && !was.current) n.current++
  was.current = open
  return createPortal(<AnimatePresence>{open && <Box key={n.current} {...{ close, from, area, onSymbol, onMarket, onIdea }} />}</AnimatePresence>, document.body)
}

function Box({ close, from, area, onSymbol, onMarket, onIdea }) {
  const rectOf = (r) => { const b = r.current?.getBoundingClientRect(); return b && { left: b.left, width: b.width, top: b.top, height: b.height } }
  const wide = () => { const a = rectOf(area) || { left: 0, width: innerWidth }, w = Math.min(960, a.width - 32); return { left: a.left + (a.width - w) / 2, width: w, top: 8, height: 40 } }
  const [a] = useState(() => rectOf(from) || wide()), [b, setB] = useState(wide)
  useEffect(() => { const f = () => setB(wide()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const [tab, setTab] = useState('sym'), [kind, setKind] = useState(null), [ind, setInd] = useState(null)
  const [q, setQ] = useState(''), [i, setI] = useState(0)
  const [rec, setRec] = recent.use()
  const input = useRef(null), list = useRef(null)
  const t = norm(q.trim())

  const all = useMemo(() => [...SYMBOLS.map((x) => ({ id: x.s, kind: 'stock', s: x.s, n: x.n, p: x.p, c: x.c, tag: 'سهام', sub: x.ind, x })), ...searchMarkets()], [])
  const inds = useMemo(() => [[null, 'همه صنایع'], ...[...new Set(SYMBOLS.map((x) => x.ind))].map((x) => [x, x])], [])
  const pages = useMemo(() => MENUS.flatMap(([g, xs]) => xs.filter(([k]) => READY.has(k)).map(([k, l, d]) => ({ id: k, l, d, g }))), [])
  const rows = useMemo(() => {
    if (tab === 'idea') return find(IDEAS, t, (x) => [x[0], x[2], x[1]])
    if (tab === 'user') return find(PEOPLE, t, (x) => [x])
    if (tab === 'page') return find(pages, t, (x) => [x.l, x.d])
    const base = all.filter((x) => (!kind || x.kind === kind) && (kind !== 'stock' || !ind || x.sub === ind))
    if (t || kind) return find(base, t, (x) => [x.s, x.n, x.sub])
    const r = rec.map((id) => all.find((x) => x.id === id)).filter(Boolean)   // empty search: what was opened lately, then the rest
    return [...r, ...base.filter((x) => !r.includes(x))]
  }, [tab, t, kind, ind, all, pages, rec])
  const nRec = tab === 'sym' && !t && !kind ? rec.filter((id) => all.some((x) => x.id === id)).length : 0
  useEffect(() => { setI(0); list.current?.scrollTo({ top: 0 }) }, [tab, t, kind, ind])
  useLayoutEffect(() => { list.current?.querySelector('[data-on]')?.scrollIntoView({ block: 'nearest' }) }, [i])
  useEffect(() => { const f = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); close() } }; addEventListener('keydown', f, true); return () => removeEventListener('keydown', f, true) }, [close])

  const pick = (x) => {
    if (!x) return
    close()
    if (tab === 'idea') return onIdea(x)
    if (tab === 'user') return window.dispatchEvent(new CustomEvent('open-user', { detail: x }))
    if (tab === 'page') return window.dispatchEvent(new CustomEvent('open-feature', { detail: x.id }))
    setRec((l) => [x.id, ...l.filter((y) => y !== x.id)].slice(0, 4))
    x.kind === 'stock' ? onSymbol(x.x) : onMarket(x)
  }
  const keys = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(v + 1, rows.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(v - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); pick(rows[i]) }
  }
  // a plain sliding underline (a shared-layout one keeps the closing box from ever leaving the page)
  const bar = useRef(null)
  useLayoutEffect(() => { const el = bar.current?.parentElement.querySelector(`[data-tab="${tab}"]`); if (el) { bar.current.style.width = el.offsetWidth + 'px'; bar.current.style.transform = `translateX(${el.offsetLeft}px)` } }, [tab])
  const go = (k) => { setTab(k); input.current?.focus() }
  const chip = (on) => `flex h-8 items-center whitespace-nowrap rounded-full text-xs transition-colors ${on ? 'bg-ink font-bold text-surface' : 'bg-surface2/70 text-muted hover:bg-surface2 hover:text-ink'}`

  return (
    <div data-overlay dir="rtl" role="dialog" aria-modal="true" aria-label="جست‌وجو" className="fixed inset-0 z-[90]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }} onMouseDown={close} className="absolute inset-0 bg-black/60" />
      {/* the field: starts exactly on the header button and returns to it */}
      <motion.div initial={a} animate={b} exit={{ ...a, transition: { ...T, duration: .28 } }} transition={T} className="fixed flex items-center gap-2 overflow-hidden rounded-full bg-surface2 px-3 text-sm shadow-2xl">
        <span className="shrink-0 text-muted"><G d={GL.search} /></span>
        <input ref={input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={keys} placeholder={TABS.find((x) => x[0] === tab)[2]} aria-label="جست‌وجو" className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
        {q && <button onClick={() => { setQ(''); input.current?.focus() }} className="shrink-0 text-xs text-muted transition-colors hover:text-ink">پاک کردن</button>}
        <i className="h-4 w-px shrink-0 bg-line" />
        <button onClick={close} aria-label="بستن" className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"><G d={GL.close} s={16} /></button>
      </motion.div>
      <motion.div style={{ left: b.left, width: b.width, top: 60, height: 'min(640px, calc(100vh - 84px))', transformOrigin: 'top' }}
        initial={{ opacity: 0, y: -14, scaleY: .94 }} animate={{ opacity: 1, y: 0, scaleY: 1, transition: { ...T, delay: .1 } }} exit={{ opacity: 0, y: -10, scaleY: .96, transition: { duration: .16 } }}
        className="fixed flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl">
        <div className="relative mx-5 flex shrink-0 gap-6 border-b border-line">
          {TABS.map(([k, l]) => <button key={k} data-tab={k} onClick={() => go(k)} className={`relative h-12 text-sm transition-colors ${tab === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>{l}</button>)}
          <i ref={bar} className="absolute -bottom-px left-0 h-0.5 rounded-full bg-brand-light transition-[transform,width] duration-300" />
        </div>
        {tab === 'sym' && <div className="flex shrink-0 flex-wrap items-center gap-2 px-5 pt-3">
          {KINDS.filter(([k]) => !kind || k === kind).map(([k, l]) => <button key={k} aria-pressed={kind === k} title={kind === k ? 'برداشتن این فیلتر' : undefined} onClick={() => { setKind(kind === k ? null : k); setInd(null); input.current?.focus() }} className={`${chip(kind === k)} gap-2 px-3.5`}>{l}{kind === k && <G d={GL.close} s={13} />}</button>)}
          {kind === 'stock' && <Dropdown value={ind} options={inds} onChange={setInd} />}
        </div>}
        <div ref={list} className="scroll-y min-h-0 flex-1 px-3 pb-3 pt-2">
          {!rows.length && <EmptyState compact icon={tab === 'user' ? 'user' : 'search'} t={`برای «${q.trim()}» چیزی پیدا نشد`} d={tab === 'sym' && kind ? 'فیلتر را بردارید یا نام دیگری بنویسید.' : 'نام دیگری بنویسید.'} />}
          {rows.map((x, k) => {
            const on = k === i, p = { 'data-on': on || undefined, onMouseMove: () => i !== k && setI(k), onClick: () => pick(x), className: `flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-right transition-colors ${on ? 'bg-surface2' : ''}` }
            if (tab === 'sym') return (
              <div key={x.id}>
                {nRec > 0 && (k === 0 || k === nRec) && <div className="flex items-center justify-between px-2.5 pb-1 pt-2 text-[11px] text-muted">{k === 0 ? 'بازدیدهای اخیر' : 'همه نمادها'}{k === 0 && <button onClick={() => setRec([])} className="hover:text-ink">پاک کردن</button>}</div>}
                <button {...p}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center [&>span]:!rounded-full">{x.kind === 'stock' ? <SymTile s={x.s} size={40} /> : x.kind === 'crypto' ? <CoinIcon s={x.s} size={38} /> : x.kind === 'forex' ? <PairIcon s={x.s} size={38} /> : x.svg ? <Disc svg={x.svg} size={38} /> : <SymTile s={x.s} size={40} />}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm">{x.s}</b><span className="mt-0.5 flex min-w-0 items-center gap-2">{x.n !== x.s && <span className="truncate text-xs text-muted">{x.n}</span>}<Tag>{x.tag}</Tag></span></span>
                  {x.kind === 'stock' && <span className="hidden text-xs text-muted sm:block">{x.sub}</span>}
                  <span className="w-28 shrink-0 text-left"><b className="num block text-sm">{fa(x.p, x.d)}</b><Pct v={x.c} /></span>
                </button>
              </div>)
            if (tab === 'idea') return (
              <button key={x[2]} {...p}><span className="grid h-10 w-10 shrink-0 place-items-center [&>span]:!rounded-full"><SymTile s={x[0]} size={40} /></span>
                <span className="min-w-0 flex-1"><b className="block truncate text-sm">{x[2]}</b><span className="mt-0.5 block truncate text-xs text-muted">{x[0]} · {x[1]} · {x[5]}</span></span>
                <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${x[3] > 0 ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`}>{x[3] > 0 ? 'خرید' : 'فروش'}</span></button>)
            if (tab === 'user') return <button key={x} {...p}><img src={avatarUri(x)} alt="" className="h-10 w-10 rounded-full" /><b className="min-w-0 flex-1 truncate text-sm">{x}</b><span className="text-muted"><G d={GL['chevron-left']} s={16} /></span></button>
            return <button key={x.id} {...p}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-light">{menuIco(x.id, 20)}</span><span className="min-w-0 flex-1"><b className="block text-sm">{x.l}</b><span className="mt-0.5 block truncate text-xs text-muted">{x.d}</span></span><Tag>{x.g}</Tag></button>
          })}
        </div>
      </motion.div>
    </div>
  )
}
