import { useMe } from '../data/me'
import Avatar from './Avatar'
import { holidayOf } from '../data/holidays'
import GL from './glyphs'
import { jp, MONTHS, TODAY } from '../data/jalali'
import { useSession } from '../data/session'
import { ico as _ico } from './Icon'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceDot } from 'recharts'
import Floating from './Floating'
import { motion, AnimatePresence } from 'framer-motion'
import { Category, Graph, Activity, Filter, Discovery, Notification, Chat, Paper, Swap, TimeCircle, People, Document, ChevronLeft, Show, Work, Calendar } from 'react-iconly'
import { fa, SYMBOLS } from '../data/market'
import { NEWS, TOOLS, CAP, CRYPTO, FOREX, GOODS, AGM, CoinIcon, PairIcon, Disc, goodsSvg } from './Tools'
import { ChartTip } from './Tooltip'
import { menuIco } from './SitePanel'

const card = 'rounded-2xl border border-line bg-surface2/25 dark:bg-card'
const go = (k) => window.dispatchEvent(new CustomEvent('open-feature', { detail: k }))
const ico = (I, s = 20) => _ico(I, s)

// ---- live simulation: one shared tick every 3s while the page is visible
let tick = 0; const subs = new Set()
setInterval(() => { if (document.hidden) return; tick++; subs.forEach((f) => f(tick)) }, 3000)
// a chart screenshot as posted with an analysis: candles, a trend line and a target zone
function AnalysisShot({ seed, up }) {
  const W = 160, H = 100, n = 26, pts = walk(seed, n, up ? 1.4 : -1.4)
  const lo = Math.min(...pts) - 2, hi = Math.max(...pts) + 2, y = (v) => 8 + (hi - v) / (hi - lo) * (H - 22), x = (i) => 6 + i * (W - 26) / n
  const a = y(pts[3]), b = y(pts[n - 3]), tz = up ? y(hi - 1) : y(lo + 1)
  return <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
    {[.25, .5, .75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#ffffff10" strokeWidth=".5" />)}
    <rect x={W * .62} y={Math.min(tz, tz + (up ? 10 : -10))} width={W * .38} height="10" fill={up ? 'rgb(var(--up) / .13)' : 'rgb(var(--down) / .13)'} />
    {pts.map((v, i) => { const o = i ? pts[i - 1] : v, c = v >= o ? 'rgb(var(--up))' : 'rgb(var(--down))', t = y(Math.max(o, v)), bt = y(Math.min(o, v)); return <g key={i}><line x1={x(i) + 1.6} x2={x(i) + 1.6} y1={t - 2} y2={bt + 2} stroke={c} strokeWidth=".6" /><rect x={x(i)} y={t} width="3.2" height={Math.max(1, bt - t)} fill={c} /></g> })}
    <line x1={x(3)} y1={a} x2={x(n - 3)} y2={b} stroke="#5B8CFF" strokeWidth="1.1" strokeDasharray="3 2" />
    <line x1="0" x2={W} y1={H - 10} y2={H - 10} stroke="#ffffff14" strokeWidth=".5" />
  </svg>
}

function useTick() { const [t, setT] = useState(tick); useEffect(() => { subs.add(setT); return () => subs.delete(setT) }, []); return t }
const jit = (seed, t, amp) => { const x = Math.sin(seed * 12.9898 + t * 78.233) * 43758.5453; return (x - Math.floor(x) - .5) * 2 * amp }
// value that flashes green/red when it moves
function Live({ v, fmt = fa, className = '' }) {
  const [prev, setPrev] = useState(v), [dir, setDir] = useState(0)
  useEffect(() => { if (v !== prev) { setDir(v > prev ? 1 : -1); setPrev(v); const id = setTimeout(() => setDir(0), 900); return () => clearTimeout(id) } }, [v])
  return <span className={`rounded px-0.5 transition-colors duration-700 ${dir > 0 ? 'bg-up/20' : dir < 0 ? 'bg-down/20' : 'bg-transparent'} ${className}`}>{fmt(v)}</span>
}
// count up from zero on first show
function CountUp({ to, fmt = fa, dur = 900 }) {
  const [v, setV] = useState(0)
  useEffect(() => { let raf, t0; const step = (t) => { t0 ??= t; const p = Math.min(1, (t - t0) / dur); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step) }; raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf) }, [to])
  return fmt(v)
}
// scrolling ticker
function Ticker() {
  const t = useTick()
  const items = SYMBOLS.slice(0, 14).map((x, i) => { const c = +(x.c ?? x.chg ?? 0) + jit(i, t, .15); return { s: x.s, p: Math.round((x.p ?? x.price ?? 1000) * (1 + jit(i + 50, t, .002))), c } })
  const row = items.map((x) => (
    <span key={x.s} data-sym={x.s} className="flex shrink-0 items-center gap-2 px-4 text-xs"><b>{x.s}</b><span className="num"><Live v={x.p} /></span><span dir="ltr" className={`num ${x.c >= 0 ? 'text-up' : 'text-down'}`}>{x.c >= 0 ? '+' : '−'}{fa(Math.abs(x.c), 2)}٪</span></span>))
  return (
    <div className="group relative -mx-1 overflow-hidden py-1.5" dir="ltr">
      <div className="flex w-max animate-[ticker_45s_linear_infinite] group-hover:[animation-play-state:paused]" dir="rtl">{row}{row}</div>
      <span className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-surface to-transparent" /><span className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-surface to-transparent" />
    </div>
  )
}

// deterministic little walk for sparklines
const walk = (seed, n = 28, drift = 0) => {
  let v = 50, x = seed * 9301 + 49297
  return Array.from({ length: n }, () => { x = (x * 9301 + 49297) % 233280; v += (x / 233280 - .5) * 8 + drift; return v })
}
function Spark({ data, up, h = 40 }) {
  const min = Math.min(...data), max = Math.max(...data), w = 120
  const pts = data.map((v, i) => [i / (data.length - 1) * w, h - 2 - (v - min) / (max - min || 1) * (h - 4)])
  const line = pts.map((p) => p.join(',')).join(' ')
  const id = 'sp' + (up ? 'u' : 'd') + data.length + Math.round(data[0])
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-10 w-full">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".28" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={`url(#${id})`} />
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}
const pct = (c) => <span dir="ltr" className={`num font-medium ${c >= 0 ? 'text-up' : 'text-down'}`}>{c >= 0 ? '+' : '−'}{fa(Math.abs(c), 2)}٪</span>

const INDICES = [
  ['شاخص کل', 3184520, 1.24, 'indices'], ['شاخص هم‌وزن', 924310, .68, 'indices'],
  ['شاخص فرابورس', 41260, -.31, 'indices'], ['ارزش معاملات خرد', '۱۱٫۴ همت', 8.6, 'trend'],
]
const ASSETS = [['دلار آزاد', '۸۴٬۲۵۰', .42], ['سکه امامی', '۹۲٬۴۰۰٬۰۰۰', -.35], ['طلای ۱۸ عیار', '۸٬۹۱۰٬۰۰۰', .18], ['بیت‌کوین', '$۹۴٬۸۲۰', 1.92]]
const FLOW = [['شنبه', 412], ['یک‌شنبه', -268], ['دوشنبه', 185], ['سه‌شنبه', 630], ['امروز', 842]]
const FEATURES = [
  ['filter', 'فیلترنویسی', 'نماد مناسب را پیدا کنید', Filter, 'from-violet-500 to-fuchsia-500'],
  ['strategy', 'استراتژی', 'شرط خرید و فروش', Discovery, 'from-amber-500 to-orange-500'],
  ['alert', 'هشدار', 'باخبر شوید، جا نمانید', Notification, 'from-rose-500 to-pink-500'],
  ['map', 'نقشه بازار', 'کل بازار در یک نگاه', Graph, 'from-emerald-500 to-teal-500'],
  ['option', 'آپشن', 'زنجیره و استراتژی‌ها', Work, 'from-sky-500 to-brand'],
  ['trend', 'روند بازار', 'شاخص کل و جریان پول', Graph, 'from-cyan-500 to-sky-500'],
  ['holders', 'سهامداران', 'خرید و فروش بزرگان', Work, 'from-lime-500 to-emerald-500'],
  ['social', 'شبکه اجتماعی', 'نظر و تحلیل کاربران', Chat, 'from-brand to-indigo-500'],
]

// ---- features: horizontal rail (wheel, drag, arrows) ----
function Scroller({ children, gap = 'gap-3' }) {
  const ref = useRef(null), drag = useRef(null), [edge, setEdge] = useState([false, true])
  const upd = () => { const e = ref.current; if (!e) return; const x = Math.abs(e.scrollLeft), m = e.scrollWidth - e.clientWidth; setEdge([x > 4, x < m - 4]) }
  useEffect(() => { upd(); const e = ref.current; const w = (ev) => { if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) && e.scrollWidth > e.clientWidth) { const m = e.scrollWidth - e.clientWidth, x = Math.abs(e.scrollLeft); if ((ev.deltaY > 0 && x < m - 1) || (ev.deltaY < 0 && x > 1)) { ev.preventDefault(); glide(-ev.deltaY) } } }; e.addEventListener('wheel', w, { passive: false }); return () => e.removeEventListener('wheel', w) }, [])
  const anim = useRef({ to: null, raf: 0 })
  const glide = (dx) => { const e = ref.current, a = anim.current, m = e.scrollWidth - e.clientWidth
    a.to = Math.max(-m, Math.min(m, (a.to ?? e.scrollLeft) + dx))
    if (!a.raf) { const step = () => { const d = a.to - e.scrollLeft; if (Math.abs(d) < .5) { e.scrollLeft = a.to; a.raf = 0; a.to = null; return } e.scrollLeft += d * .18; a.raf = requestAnimationFrame(step) }; a.raf = requestAnimationFrame(step) } }
  const by = (d) => ref.current?.scrollBy({ left: d * 300, behavior: 'smooth' })
  const down = (e) => { drag.current = { x: e.clientX, l: ref.current.scrollLeft, moved: false } }
  const move = (e) => { const d = drag.current; if (!d || !(e.buttons & 1)) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; ref.current.scrollLeft = d.l - dx }
  const arrow = (show, d, side) => <AnimatePresence>{show && <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => by(d)} aria-label={d > 0 ? 'بعدی' : 'قبلی'} className={`absolute ${side} top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-card shadow-lg hover:text-brand-light`}><ChevronLeft set="light" size={18} primaryColor="currentColor" style={{ transform: d > 0 ? 'scaleX(-1)' : 'none' }} /></motion.button>}</AnimatePresence>
  return (
    <div>
      <div className="relative">
        {arrow(edge[0], 1, '-right-3')}{arrow(edge[1], -1, '-left-3')}
        <div ref={ref} onScroll={upd} onPointerDown={down} onPointerMove={move} onPointerUp={() => setTimeout(() => (drag.current = null))} onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault() } }}
          className={`-mx-1 flex ${gap} overflow-x-auto overscroll-x-contain px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`} style={{ cursor: 'grab' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

function FeatureRail() {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">مهم‌ترین امکانات</h3><span className="text-[11px] text-muted">برای دیدن بقیه بکشید یا اسکرول کنید</span></div>
      <Scroller>
        {FEATURES.map(([k, t, d, I, g]) => (
          <motion.button key={k} data-feat={k} whileTap={{ scale: .97 }} onClick={() => go(k)} draggable={false} className={`${card} group w-44 shrink-0 select-none p-4 text-right transition-colors hover:border-brand/40`}>
            <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${g} text-white shadow-lg`}>{menuIco(k, 20)}</span>
            <b className="mt-3 block text-sm transition-colors group-hover:text-brand-light">{t}</b>
            <span className="mt-0.5 block truncate text-[11px] text-muted">{d}</span>
          </motion.button>
        ))}
      </Scroller>
    </div>
  )
}

// ---- big index chart ----
const IDX = [['شاخص کل', 3184520, 1.24], ['شاخص هم‌وزن', 924310, .68], ['شاخص فرابورس', 41260, -.31], ['شاخص قیمت', 1052300, .92]]
const idxSeries = (base, c, n, seed) => {
  const w = walk(seed, n, c >= 0 ? .6 : -.6), last = w[w.length - 1]
  return w.map((v, i) => ({ i, v: Math.round(base * (1 + (v - last) / 900)) }))
}
// every trading day (Sat–Wed) of the last six months, oldest first
const WEEKDAY = ['یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه']
const IDX_DAYS = (() => {
  const out = [], g = new Date(TODAY)
  for (let k = 0; k < 183; k++, g.setDate(g.getDate() - 1)) { const w = g.getDay(); if (w !== 4 && w !== 5) out.unshift({ w, ...jp(g) }) }
  return out
})()
const MONTH_TICKS = IDX_DAYS.flatMap((d, i) => (i && IDX_DAYS[i - 1].m !== d.m ? [i] : []))
const dayTitle = (i) => { const d = IDX_DAYS[i]; return `${WEEKDAY[d.w]} ${fa(d.d)} ${MONTHS[d.m - 1]}` }
// weekly shape filled in day by day; the last day moves by exactly today's change c
const dailySeries = (base, c, seed) => {
  const wk = idxSeries(base, c, 26, seed), f0 = wk[0].v, start = base / (1 + c * 5 / 100), N = IDX_DAYS.length
  const fit = (v) => base - (base - v) * ((base - start) / (base - f0 || 1))
  const noise = walk(seed + 5, N, 0), lo = Math.min(...noise), hi = Math.max(...noise)
  const out = IDX_DAYS.map((_, i) => {
    const x = i / (N - 1) * 25, a = Math.min(24, Math.floor(x)), f = (1 - Math.cos((x - a) * Math.PI)) / 2
    const v = fit(wk[a].v) * (1 - f) + fit(wk[a + 1].v) * f
    return { i, v: Math.round(v * (1 + (i && i < N - 1 ? ((noise[i] - lo) / (hi - lo || 1) - .5) * .012 : 0))) }
  })
  out[N - 2].v = Math.round(base / (1 + c / 100))
  return out
}
function IndexChart() {
  const [k, setK] = useState(0), tk = useTick()
  const [t, base, c] = IDX[k]
  const data = useMemo(() => dailySeries(base, c, k * 7 + 26), [k])
  const first = data[0].v, ch = (base - first) / first * 100, upc = ch >= 0, col = upc ? 'rgb(var(--up))' : 'rgb(var(--down))'
  return (
    <div className={`${card} p-4`}>
      <div className="mb-3 flex items-center gap-3">
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 xl:grid-cols-4">
          {IDX.map(([n2, v, cc], i) => (
          <button key={n2} onClick={() => setK(i)} className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-right transition-colors ${k === i ? 'border-brand/60 bg-brand/10' : 'border-line hover:border-brand/40'}`}>
            <span className="min-w-0"><span className={`block text-[11px] ${k === i ? 'text-brand-light' : 'text-muted'}`}>{n2}</span><b className="num text-sm"><Live v={Math.round(v * (1 + jit(i, tk, .0004)))} /></b>
              <span dir="ltr" className={`num block text-[10px] ${cc >= 0 ? 'text-up' : 'text-down'}`}>{cc >= 0 ? '+' : '−'}{fa(Math.round(Math.abs(v * cc / (100 + cc))))}</span></span>
            <span className="flex flex-col items-end gap-1">{pct(cc)}<span className={`block w-14 [&_svg]:h-5 ${cc >= 0 ? "text-up" : "text-down"}`}><Spark up={cc >= 0} data={walk(i * 11 + 3, 20, cc)} h={20} /></span></span>
          </button>
        ))}
        </div>
      </div>
      <div>
        <span className="text-xs text-muted">{t}</span>
        <div className="flex items-baseline gap-2"><b className="num text-2xl"><CountUp key={k} to={base} /></b>{pct(ch)}<span className="text-[11px] text-muted">در ۶ ماه اخیر</span></div>
      </div>
      <div className="mt-3 h-56" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <defs><linearGradient id="hix" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={col} stopOpacity=".3" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
            <XAxis dataKey="i" ticks={MONTH_TICKS} interval={0} tickFormatter={(i) => MONTHS[IDX_DAYS[i].m - 1]} padding={{ left: 0, right: 14 }} tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <YAxis orientation="right" domain={['auto', 'auto']} tickFormatter={(v) => fa(v)} width={70} tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <Tooltip isAnimationActive={false} cursor={{ stroke: 'rgb(var(--muted))', strokeDasharray: '3 3' }} content={<ChartTip title={(d) => dayTitle(d.i)} rows={(d) => { const dv = d.v - first, dp = dv / first * 100, c2 = dv >= 0 ? 'rgb(var(--up))' : 'rgb(var(--down))'; const dy = d.i ? (d.v / data[d.i - 1].v - 1) * 100 : null; return [[t, fa(d.v)], dy != null && ['تغییر روز', `${dy >= 0 ? '+' : '−'}${fa(Math.abs(dy), 2)}٪`, dy >= 0 ? 'rgb(var(--up))' : 'rgb(var(--down))'], ['تغییر از ابتدای دوره', `${dv >= 0 ? '+' : '−'}${fa(Math.abs(dv))}`, c2], ['درصد تغییر', `${dp >= 0 ? '+' : '−'}${fa(Math.abs(dp), 2)}٪`, c2], ['فاصله تا مقدار فعلی', `${fa(Math.abs(base - d.v))}`]] }} />} />
            <Area key={k} type="monotone" dataKey="v" stroke={col} strokeWidth={2} fill="url(#hix)" activeDot={{ r: 4, fill: col, stroke: 'rgb(var(--surface))', strokeWidth: 2 }} isAnimationActive animationDuration={700} animationEasing="ease-out" />
            {/* the latest value: a live dot that pulses once the line has drawn in */}
            <ReferenceDot key={'e' + k} x={data.length - 1} y={data[data.length - 1].v} ifOverflow="visible" shape={({ cx, cy }) => (
              <g className="live-dot" pointerEvents="none"><circle className="live-dot-ring" cx={cx} cy={cy} r={4} fill={col} /><circle cx={cx} cy={cy} r={4} fill={col} stroke="rgb(var(--surface))" strokeWidth={2} /></g>)} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

// ---- global markets ----
const GTABS = [['fx', 'ارز و طلا'], ['crypto', 'کریپتو'], ['forex', 'فارکس']]
const gRows = (k) => k === 'crypto' ? CRYPTO.slice(0, 6).map(([s, n, p, , c]) => ({ k: s, icon: <CoinIcon s={s} size={28} />, t: s, sub: n, p, f: (v) => '$' + fa(v, p < 10 ? 4 : 2), c, go: 't:crypto' }))
  : k === 'forex' ? FOREX.slice(0, 6).map(([s, p, , c]) => ({ k: s, icon: <PairIcon s={s} size={28} />, t: s.slice(0, 3) + '/' + s.slice(3), sub: 'فارکس', p, f: (v) => fa(v, 4), c, go: 't:crypto' }))
  : [...GOODS.cur.slice(0, 2), ...GOODS.coin.slice(0, 2), ...GOODS.gold.slice(0, 2)].map(([n, p, , c]) => ({ k: n, icon: goodsSvg(n) ? <Disc svg={goodsSvg(n)} size={28} /> : <span className="h-7 w-7 rounded-full bg-surface2" />, t: n, sub: 'ریال', p: p / 10, f: (v) => fa(Math.round(v)), c, go: 't:fx' }))
function Global() {
  const [k, setK] = useState('fx')
  const rows = useMemo(() => gRows(k), [k]), t = useTick()
  return (
    <div className={`${card} flex flex-col p-4`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="font-bold">بازارهای جهانی</h3>
        <div className="seg !h-8 shrink-0">{GTABS.map(([kk, tt]) => (
          <button key={kk} onClick={() => setK(kk)} className="seg-item !px-2.5 whitespace-nowrap">
            {k === kk && <motion.span layoutId="home-gl" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${k === kk ? 'font-bold text-brand-light' : ''}`}>{tt}</span>
          </button>))}
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between divide-y divide-line">
        {rows.map((x, j) => (
          <button key={x.k} data-feat={x.go} onClick={() => go(x.go)} className="group flex items-center gap-3 py-2 text-right">
            {x.icon}
            <span className="min-w-0 flex-1"><b className="block truncate text-sm transition-colors group-hover:text-brand-light">{x.t}</b><span className="block truncate text-[11px] text-muted">{x.sub}</span></span>
            <span className="text-left"><b className="num block text-sm" dir="ltr"><Live v={x.p * (1 + jit(j + 30, t, .0015))} fmt={x.f} /></b><span className="text-[11px]">{pct(x.c + jit(j + 70, t, .05))}</span></span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ---- mini heatmap ----
function Heat({ openSym }) {
  const list = [...SYMBOLS].sort((a, b) => parseFloat(b.mc) - parseFloat(a.mc))
  const bg = (c) => c >= 3 ? 'bg-up' : c >= 1 ? 'bg-up/70' : c >= 0 ? 'bg-up/40' : c > -1 ? 'bg-down/40' : c > -3 ? 'bg-down/70' : 'bg-down'
  return (
    <div className={`${card} flex flex-col p-4`}>
      <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">نقشه بازار</h3><button onClick={() => go('map')} className="flex items-center text-[11px] text-muted hover:text-brand-light">نقشه کامل<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
      <div className="grid flex-1 auto-rows-fr grid-cols-4 gap-1.5">
        {list.map((x, i) => (
          <motion.button key={x.s} whileHover={{ scale: 1.04 }} onClick={() => openSym(x)} className={`${bg(x.c)} ${i < 2 ? 'col-span-2' : ''} flex min-h-[54px] flex-col items-center justify-center rounded-lg text-white`}>
            <b className="text-xs">{x.s}</b><span dir="ltr" className="num text-[10px] opacity-90">{x.c >= 0 ? '+' : '−'}{fa(Math.abs(x.c), 2)}٪</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

// ---- upcoming events ----
const EVENTS = [
  ...AGM.slice(0, 4).map(([s, , d, t, ag]) => { return { s, d, t: 'مجمع ' + t, sub: ag, c: 'bg-brand', tone: 'from-brand-light to-brand-dark', ring: 'ring-brand/30', go: 't:agm' } }),
  ...CAP.slice(0, 2).map(([s, n, pc]) => ({ s, d: '۰۹/۲۴', t: 'افزایش سرمایه', sub: n + ' · ' + fa(pc) + ' مرحله', c: 'bg-up', tone: 'from-emerald-400 to-emerald-600', ring: 'ring-up/30', go: 't:capital' })),
].sort((a, b) => a.d.localeCompare(b.d))
function Events() {
  return (
    <div className={`${card} flex flex-col p-4`}>
      <div className="mb-2 flex items-center justify-between"><h3 className="font-bold">رویدادهای پیش رو</h3><button onClick={() => go('t:agm')} className="flex items-center text-[11px] text-muted hover:text-brand-light">همه مجامع<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
      <div className="flex flex-1 flex-col justify-between divide-y divide-line">
        {EVENTS.map((e, i) => { const [m, day] = e.d.split('/'); return (
          <button key={i} onClick={() => go(e.go)} className="group flex items-center gap-3 py-2 text-right">
            <span className={`w-11 shrink-0 overflow-hidden rounded-xl bg-surface2/50 text-center shadow-sm ring-1 ${e.ring} transition-transform group-hover:-translate-y-0.5`}>
              <span className={`block bg-gradient-to-l ${e.tone} py-0.5 text-[10px] font-bold text-white`}>{m === '۰۹' ? 'آذر' : 'دی'}</span>
              <b className="num block py-1 text-base leading-5">{day}</b>
            </span>
            <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5"><b className="text-sm transition-colors group-hover:text-brand-light">{e.s}</b><span className={`h-1.5 w-1.5 rounded-full ${e.c}`} /><span className="text-[11px] text-muted">{e.t}</span></span><span className="block truncate text-[11px] text-muted">{e.sub}</span></span>
          </button>) })}
      </div>
    </div>
  )
}

// ---- community ideas ----
const IDEAS = [
  ['فولاد', 'نوسان‌گیر', 'شکست مقاومت ۶۳۰۰ با حجم بالا', 1, 142, '۲ ساعت پیش'],
  ['شستا', 'سرو_سبز', 'تشکیل الگوی کف دوقلو در تایم روزانه', 1, 98, '۴ ساعت پیش'],
  ['خودرو', 'ماهی_طلایی', 'خروج پول حقیقی؛ احتیاط تا حمایت ۲۷۰۰', -1, 76, '۵ ساعت پیش'],
  ['فملی', 'تحلیل‌چی', 'واگرایی مثبت MACD و آماده برگشت', 1, 64, 'دیروز'],
]
function Ideas() {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">تحلیل‌های برتر</h3><button onClick={() => go('social')} className="flex items-center text-[11px] text-muted hover:text-brand-light">شبکه اجتماعی<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {IDEAS.map(([s, u, t, d, likes, when], i) => (
          <motion.button key={s} whileHover={{ y: -3 }} onClick={() => go('social')} className={`${card} group overflow-hidden text-right transition-colors hover:border-brand/40`}>
            <div className="relative aspect-[16/10] overflow-hidden bg-[#0d1117]">
              <AnalysisShot seed={i * 7 + 3} up={d > 0} />
              <span className={`absolute right-2 top-2 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white ${d > 0 ? 'bg-up' : 'bg-down'}`}>{s} · {d > 0 ? 'خرید' : 'فروش'}</span>
            </div>
            <div className="p-3">
              <b className="line-clamp-2 h-10 text-xs leading-5 transition-colors group-hover:text-brand-light">{t}</b>
              <div className="mt-2 flex items-center justify-between text-[10px] text-muted">
                <span className="flex items-center gap-1.5"><Avatar name={u} size={24} />{u}</span>
                <span className="num">♥ {fa(likes)} · {when}</span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}


// ---- how many symbols are up, flat and down; hovering a part puts it in focus ----
function Breadth({ up, flat, down, buyQ, sellQ }) {
  const all = up + flat + down, [hot, setHot] = useState(null)
  const parts = [['up', 'مثبت', up, 'bg-gradient-to-l from-up to-up/70', 'text-up', 'bg-up'], ['flat', 'بدون تغییر', flat, 'bg-muted/50', 'text-ink', 'bg-muted/60'], ['down', 'منفی', down, 'bg-gradient-to-r from-down to-down/70', 'text-down', 'bg-down']]
  const pc = (v) => Math.round(v / all * 100)
  const cur = parts.find((x) => x[0] === hot) || (up >= down ? parts[0] : parts[2])
  const dim = (k) => (hot && hot !== k ? 'opacity-35' : '')
  const on = (k) => ({ onMouseEnter: () => setHot(k), onMouseLeave: () => setHot(null) })
  const q = buyQ / (buyQ + sellQ) * 100
  return (
    <>
      <div className="mb-1 flex items-center justify-between"><h3 className="font-bold">وضعیت نمادها</h3><span className="num text-[11px] text-muted">{fa(all)} نماد</span></div>
      <div className="flex items-baseline gap-1.5"><b className={`num text-lg ${cur[4]}`}>{fa(pc(cur[2]))}٪</b><span className="text-xs text-muted">نمادها {cur[1]}{cur[0] === 'flat' ? '' : ' هستند'}</span></div>
      <div className="mt-3 flex h-3 gap-1">
        {parts.map(([k, , v, bg], i) => (
          <span key={k} {...on(k)} style={{ flex: `${v} 1 0%` }} className={`relative transition-opacity duration-200 before:absolute before:-inset-y-2 before:inset-x-0 ${dim(k)}`}>
            <motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: .1 + i * .12, duration: .6, ease: [.22, 1, .36, 1] }} style={{ transformOrigin: 'right' }} className={`absolute inset-0 rounded-full ${bg}`} />
          </span>))}
      </div>
      <div className="mt-3 grid grid-cols-3">
        {parts.map(([k, t, v, , tx, dot], i) => (
          <div key={k} {...on(k)} className={`transition-opacity duration-200 ${dim(k)} ${i === 1 ? 'text-center' : i === 2 ? 'text-left' : ''}`}>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] text-muted"><i className={`h-2 w-2 rounded-full ${dot}`} />{t}</span>
            <b className={`num block text-sm ${tx}`}>{fa(v)}</b>
          </div>))}
      </div>
      <div className="mt-3 border-t border-line pt-3">
        <div className="flex items-center justify-between text-xs"><span className="text-muted">صف خرید <b className="num mr-1 text-sm text-up">{fa(buyQ)}</b></span><span className="text-muted">صف فروش <b className="num mr-1 text-sm text-down">{fa(sellQ)}</b></span></div>
        <div className="mt-2 flex h-1.5 gap-1"><i style={{ width: `${q}%` }} className="rounded-full bg-up/80" /><i className="flex-1 rounded-full bg-down/80" /></div>
      </div>
    </>
  )
}

// ---- market status (Tehran: Sat–Wed, 09:00–12:30) ----
const DAYS = ['یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه']
const OPEN_M = 9 * 60, CLOSE_M = 12 * 60 + 30
function marketNow() {
  const t = new Date(Date.now() + 3.5 * 3600e3), day = t.getUTCDay(), m = t.getUTCHours() * 60 + t.getUTCMinutes()
  const at = (n) => new Date(+t + n * 864e5)
  const trading = (n) => { const d = at(n).getUTCDay(); return d !== 4 && d !== 5 && !holidayOf(at(n)) }
  const today = trading(0), open = today && m >= OPEN_M && m < CLOSE_M
  let wait, next = 0
  if (open) wait = CLOSE_M - m
  else { if (!today || m >= OPEN_M) do next++; while (!trading(next)); wait = next * 1440 - m + OPEN_M }
  return { open, today, day, m, wait, holiday: holidayOf(t), next, nextDay: DAYS[at(next).getUTCDay()], weekend: day === 4 || day === 5 }
}
const span = (w) => { const d = Math.floor(w / 1440), h = Math.floor(w % 1440 / 60), mi = w % 60; return [d && `${fa(d)} روز`, h && `${fa(h)} ساعت`, !d && mi && `${fa(mi)} دقیقه`].filter(Boolean).join(' و ') || 'کمتر از یک دقیقه' }
const hm = (m) => `${fa(Math.floor(m / 60)).padStart(2, '۰')}:${fa(m % 60).padStart(2, '۰')}`
export function MarketStatus() {
  const [st, setSt] = useState(marketNow)
  const [on, setOn] = useState(false)
  useEffect(() => { const id = setInterval(() => setSt(marketNow()), 30e3); return () => clearInterval(id) }, [])
  const { open, today, day, m, wait, holiday, next, nextDay, weekend } = st
  const title = open ? 'بازار باز است' : holiday ? 'تعطیل رسمی' : weekend ? 'تعطیل آخر هفته' : 'بازار بسته است'
  const tone = open ? ['bg-up/15 text-up', 'bg-up/10 text-up hover:bg-up/15', 'animate-pulse bg-up'] : holiday ? ['bg-cyan-500/15 text-cyan-400', 'bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/15', 'bg-cyan-500'] : ['bg-surface2 text-muted', 'bg-surface2/60 text-muted hover:text-ink', 'bg-muted']
  const text = open ? 'معاملات در جریان است.' : holiday ? <>بازار به مناسبت <b className="text-ink">{holiday}</b> تعطیل است.</> : weekend ? 'بازار پنج‌شنبه و جمعه معامله ندارد.' : m < OPEN_M ? 'معاملات امروز هنوز شروع نشده است.' : 'معاملات امروز تمام شده است.'
  return (
    <div className="relative" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <button onClick={() => setOn((v) => !v)} className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${tone[1]}`}>
        <span className={`h-2 w-2 rounded-full ${tone[2]}`} />{open ? `بازار باز است · تا ${hm(CLOSE_M)}` : title}
      </button>
      <AnimatePresence>{on && (
        <Floating gap={8} onClose={() => setOn(false)} className="w-80 rounded-2xl border border-line bg-surface p-4 shadow-2xl">
          <div className="flex gap-3">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone[0]}`}>{ico(open ? Activity : holiday ? Calendar : TimeCircle, 20)}</span>
            <div className="min-w-0 flex-1">
              <b className="block text-base leading-9">{title}</b>
              <p className="text-sm leading-7 text-muted">{text}<b className="block text-ink">{open ? `${span(wait)} دیگر بسته می‌شود.` : <>{span(wait)} دیگر باز می‌شود{next ? <> <span className="whitespace-nowrap font-normal text-muted">({nextDay} {hm(OPEN_M)})</span></> : '.'}</>}</b></p>
            </div>
          </div>
          <div className="mt-4 flex items-start gap-3 text-[11px]">
            <span className="w-14 shrink-0 leading-4 text-muted">{DAYS[day]}</span>
            <div className="min-w-0 flex-1" dir="ltr">
              <div className="relative my-[5px] h-1.5 rounded-full bg-surface2">
                {today && <span className={`absolute inset-y-0 overflow-hidden rounded-full ${open ? 'bg-up/30' : 'bg-muted/50'}`} style={{ left: `${OPEN_M / 14.4}%`, width: `${(CLOSE_M - OPEN_M) / 14.4}%` }}>
                  {open && <i className="absolute inset-y-0 left-0 bg-up" style={{ width: `${(m - OPEN_M) / (CLOSE_M - OPEN_M) * 100}%` }} />}
                </span>}
                <span className="absolute -top-[5px] h-4 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${m / 14.4}%` }} />
              </div>
              <div className="num relative mt-2 flex h-4 justify-between text-[10px] text-muted"><span>۰۰:۰۰</span>{today && <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(OPEN_M + CLOSE_M) / 28.8}%` }}>{hm(OPEN_M)} – {hm(CLOSE_M)}</span>}<span>۲۴:۰۰</span></div>
            </div>
          </div>
          <p className="mt-3 text-center text-[10px] text-muted">ساعت معاملات: شنبه تا چهارشنبه · به وقت تهران</p>
        </Floating>
      )}</AnimatePresence>
    </div>
  )
}


// ---- top promo grid: ad carousel (right, fixed 15:8 — design at 1200×640) + two in-app promo cards (left)
// Put image paths in BANNERS once they are ready; with more than one, it rotates every 5 seconds.
const BANNERS = ['./banner-1.jpg', './banner-2.jpg']
function AdCarousel() {
  const [[i, dir], set] = useState([0, 1]), n = BANNERS.length, setI = (k, d) => set(([c]) => [k, d ?? (k > c ? 1 : -1)]), [hover, setHover] = useState(false)
  useEffect(() => { if (n < 2) return; if (hover) return; const id = setInterval(() => set(([c]) => [(c + 1) % n, 1]), 5000); return () => clearInterval(id) }, [n, hover])
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="relative aspect-[15/8] w-full overflow-hidden rounded-2xl">
      {n ? <AnimatePresence initial={false} custom={dir}>
          <motion.img key={i} src={BANNERS[i]} alt="" draggable={false} custom={dir} variants={{ in: (d) => ({ x: d > 0 ? '-100%' : '100%' }), on: { x: 0 }, out: (d) => ({ x: d > 0 ? '100%' : '-100%' }) }} initial="in" animate="on" exit="out" transition={{ duration: .55, ease: [.32, .72, 0, 1] }} drag={n > 1 ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={.25} onDragEnd={(_, { offset, velocity }) => { const sw = offset.x + velocity.x * .2; if (sw > 60) setI((i + 1) % n, 1); else if (sw < -60) setI((i - 1 + n) % n, -1) }} style={{ cursor: n > 1 ? 'grab' : 'default', touchAction: 'pan-y' }} className="absolute inset-0 h-full w-full object-cover" />
        </AnimatePresence>
        : <div className="grid h-full w-full place-items-center rounded-2xl border-2 border-dashed border-line bg-surface2/20 text-center text-muted">
            <span><b className="block text-sm text-ink/80">محل بنر تبلیغاتی</b><span className="num text-[11px]">اندازه ۱۲۰۰ × ۶۴۰ پیکسل (نسبت ۱۵ به ۸)</span></span>
          </div>}
      {n > 1 && <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5" dir="ltr">{BANNERS.map((_, k) => (
        <button key={k} onClick={() => setI(k)} aria-label={`بنر ${fa(k + 1)}`} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'}`} />))}</div>}
      <span className="absolute left-3 top-3 rounded-md bg-black/30 px-1.5 py-0.5 text-[10px] text-white/90 backdrop-blur-md">تبلیغ</span>
    </div>
  )
}

function Promo({ t, d, cta, k, g, art }) {
  return (
    <motion.button data-feat={k} whileHover={{ y: -2 }} whileTap={{ scale: .98 }} onClick={() => go(k)} className={`promo group relative flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-2xl bg-gradient-to-br ${g} text-right text-white`}>
      {/* soft decoration */}
      <i aria-hidden className="pointer-events-none absolute -left-10 -top-12 h-36 w-36 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-110" />
      <i aria-hidden className="pointer-events-none absolute -bottom-14 left-24 h-28 w-28 rounded-full bg-white/[.06]" />
      <span className="relative my-auto flex w-full min-w-0 items-center justify-between gap-3">
        <span className="promo-main flex min-w-0 items-center">
          <span className="promo-ico grid shrink-0 place-items-center rounded-2xl bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,.35)] ring-1 ring-white/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">{art}</span>
          <span className="min-w-0"><b className="promo-t block truncate">{t}</b><span className="promo-d block truncate text-xs text-white/80">{d}</span></span>
        </span>
        <span className="promo-cta h-10 shrink-0 items-center gap-1 rounded-full bg-white px-4 text-xs font-bold text-[#14161c] shadow-lg transition-transform group-hover:-translate-x-1">{cta}<ChevronLeft set="light" size={14} primaryColor="currentColor" /></span>
      </span>
    </motion.button>
  )
}
const ART_CROWN = <svg width="120" height="120" viewBox="0 0 24 24" fill="none"><path d={GL.crown} stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
const ART_STRAT = <svg width="120" height="120" viewBox="0 0 24 24" fill="none"><path d={GL['trend-up']} stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
const ART_MAP = <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d={GL.dashboard} stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
const ART_FEED = <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d={GL['comment-text']} stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
const ART_TREND = <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d={GL['line-chart-base']} stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
function MiniMap() {
  const t = useTick()
  const groups = useMemo(() => { const m = {}; SYMBOLS.forEach((x) => { (m[x.ind] ||= []).push(x) }); return Object.entries(m).sort((a, b) => b[1].length - a[1].length).slice(0, 6) }, [])
  const col = (c) => c >= 3 ? 'bg-[#15A04A]' : c >= 1 ? 'bg-[#1F7A43]' : c > -1 ? 'bg-[#3A3D45]' : c > -3 ? 'bg-[#8E2A33]' : 'bg-[#C62F3B]'
  return (
    <button data-feat="map" onClick={() => go('map')} className="group flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-line bg-card p-3 text-right transition-colors hover:border-brand/40">
      <div className="mb-2 flex items-center justify-between px-1"><b className="text-sm">نقشه بازار</b><span className="flex items-center text-[11px] text-muted transition-colors group-hover:text-brand-light">مشاهده کامل<svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL['chevron-left']} /></svg></span></div>
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-1">{groups.map(([n, xs]) => (
        <div key={n} className="flex min-h-[44px] flex-col gap-1 rounded-lg bg-surface2/40 p-1">
          <span className="truncate px-0.5 text-[10px] text-muted">{n}</span>
          <div className="grid flex-1 grid-cols-2 gap-0.5">{xs.slice(0, 4).map((x, i) => { const c = x.c + jit(i + n.length, t, .4); return (
            <span key={x.s} className={`grid place-items-center rounded px-0.5 text-[10px] font-bold text-white transition-colors duration-700 ${col(c)}`}><span className="truncate">{x.s}</span></span>) })}</div>
        </div>))}</div>
    </button>
  )
}

function MiniTrend() {
  const t = useTick(), mx = Math.max(...FLOW.map((x) => Math.abs(x[1])))
  return (
    <button data-feat="trend" onClick={() => go('trend')} className="group flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-line bg-card p-3 text-right transition-colors hover:border-brand/40">
      <div className="mb-2 flex items-center justify-between px-1"><b className="text-sm">روند بازار</b><span className="flex items-center text-[11px] text-muted transition-colors group-hover:text-brand-light">مشاهده کامل<svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL['chevron-left']} /></svg></span></div>
      <div className="flex items-end justify-between px-1"><span className="text-[11px] text-muted">ورود پول حقیقی امروز</span><b className="num text-sm text-up">+<Live v={842 + Math.round(jit(3, t, 12))} fmt={(v) => fa(v)} /> <span className="text-[10px] font-medium">میلیارد</span></b></div>
      <div className="mt-2 flex min-h-0 flex-1 items-end gap-1.5">{FLOW.map(([d, v]) => (
        <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><span className={`w-full rounded-md transition-all duration-700 ${v >= 0 ? 'bg-up' : 'bg-down'}`} style={{ height: `${Math.max(8, Math.abs(v) / mx * 100)}%` }} /><span className="text-[10px] text-muted">{d === 'امروز' ? d : d.slice(0, 2)}</span></div>))}</div>
    </button>
  )
}

function TopPromos() {
  return (
    <div className="promo-wrap"><div className="promo-grid">
      <AdCarousel />
      <div className="promo-side">
        <div className="promo-list">
          <Promo k="map" t="نقشه بازار" d="کل بازار در یک نگاه" cta="مشاهده" g="from-[#16A34A] via-[#15803D] to-[#065F46]" art={ART_MAP} />
          <Promo k="trend" t="روند بازار" d="ورود و خروج پول" cta="مشاهده" g="from-brand-light via-brand to-indigo-700" art={ART_TREND} />
          <Promo k="feed" t="تحلیل‌ها" d="تحلیل‌ها و دنبال‌شده‌ها" cta="مشاهده" g="from-[#9333EA] via-[#7C3AED] to-[#4C1D95]" art={ART_FEED} />
        </div>
      </div>
    </div></div>
  )
}

const QUICK = ['pullback', 'pdiffUp', 'pdiffDn', 'sr', 'vol', 'qbuy', 'agm', 'capital']

export default function MarketHome({ openSym }) {
  const sess = useSession(), [mine] = useMe()
  const [mv, setMv] = useState('up')
  const movers = useMemo(() => {
    const l = [...SYMBOLS]
    if (mv === 'up') return l.sort((a, b) => b.c - a.c).slice(0, 6)
    if (mv === 'down') return l.sort((a, b) => a.c - b.c).slice(0, 6)
    if (mv === 'vola') return l.sort((a, b) => Math.abs(b.c) - Math.abs(a.c)).slice(0, 6)
    return l.sort((a, b) => parseInt(b.vol.replace(/[^\d۰-۹]/g, '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) - parseInt(a.vol.replace(/[^\d۰-۹]/g, '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))).slice(0, 6)
  }, [mv])
  const inds = useMemo(() => {
    const m = {}; SYMBOLS.forEach((x) => { (m[x.ind] ||= []).push(x.c) })
    return Object.entries(m).map(([n, cs], i) => { const c = cs.reduce((a, b) => a + b, 0) / cs.length; return [n, c, Math.round(c * 190 + ((i * 53) % 70) - 30), cs.length] }).sort((a, b) => b[1] - a[1])
  }, [])
  const up = 412, down = 238, flat = 54, maxF = Math.max(...FLOW.map((x) => Math.abs(x[1])))
  const rise = (i) => i < 2 ? { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * .05, duration: .3 } } : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .15 }, transition: { duration: .45, ease: [.22, 1, .36, 1] } }

  return (
    <div className="scroll-y h-full">
      <div className="space-y-4 px-6 py-6">
        {/* greeting */}
        <motion.div {...rise(0)} className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">{sess.guest ? 'سلام، به تحلیل‌گر بورس خوش آمدید' : `سلام ${mine.name.split(' ')[0]}، خوش آمدید`}</h1>
            <p className="mt-1 text-xs text-muted">خلاصه بازار امروز را ببینید؛ برای جزئیات هر نماد، آن را از دیده‌بان انتخاب کنید.</p>
          </div>
          <MarketStatus />
        </motion.div>

        <motion.div {...rise(1)}><Ticker /></motion.div>
        <motion.div {...rise(1)}><TopPromos /></motion.div>
        <motion.div {...rise(1)}><IndexChart /></motion.div>

        <div className="grid gap-3 lg:grid-cols-2">
          <motion.div {...rise(5)} className={`${card} p-4`}><Breadth up={up} flat={flat} down={down} buyQ={64} sellQ={23} /></motion.div>
          {/* real money */}
          <motion.button {...rise(6)} data-feat="trend" onClick={() => go('trend')} className={`${card} group p-4 text-right transition-colors hover:border-brand/40`}>
            <div className="mb-1 flex items-center justify-between"><h3 className="font-bold">ورود پول حقیقی</h3><span className="text-[11px] text-muted transition-colors group-hover:text-brand-light">۵ روز اخیر</span></div>
            <b className="num text-lg text-up">+<CountUp to={842} /> <span className="text-xs font-medium">میلیارد تومان</span></b>
            <div className="mt-3 flex h-[132px] items-stretch">
              {FLOW.map(([d, v], i) => { const last = i === FLOW.length - 1, pos = v >= 0; return (
                <div key={d} className={`group/b flex flex-1 flex-col items-center rounded-xl pb-1 transition-colors hover:bg-surface2/60 ${last ? 'bg-surface2/50' : ''}`}>
                  <div className="relative w-full flex-1">
                    <span className="absolute inset-x-0 top-[66%] h-px bg-line" />
                    <motion.span initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: .15 + i * .07, duration: .55, ease: [.22, 1, .36, 1] }}
                      style={{ height: `${Math.max(3, Math.abs(v) / maxF * 44)}%`, [pos ? 'bottom' : 'top']: pos ? '34%' : '66%', transformOrigin: pos ? 'bottom' : 'top' }}
                      className={`absolute left-[calc(50%-10px)] w-5 transition-opacity ${last ? '' : 'opacity-60 group-hover/b:opacity-100'} ${pos ? 'rounded-t-md bg-gradient-to-t from-up/50 to-up' : 'rounded-b-md bg-gradient-to-b from-down/50 to-down'}`} />
                    <span dir="ltr" style={pos ? { bottom: `calc(34% + ${Math.max(3, Math.abs(v) / maxF * 44)}% + 3px)` } : { bottom: 'calc(34% + 3px)' }}
                      className={`num absolute inset-x-0 text-center text-[10px] font-bold ${pos ? 'text-up' : 'text-down'}`}>{pos ? '+' : '−'}{fa(Math.abs(v))}</span>
                  </div>
                  <span className={`text-[10px] ${last ? 'font-bold text-ink' : 'text-muted'}`}>{d}</span>
                </div>) })}
            </div>
          </motion.button>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {/* movers */}
          <motion.div {...rise(7)} className={`${card} flex flex-col p-4`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="whitespace-nowrap font-bold">نمادهای برتر</h3>
              <div className="seg !h-8 shrink-0">{[['up', 'رشد'], ['down', 'افت'], ['vola', 'نوسان'], ['vol', 'حجم']].map(([k, t]) => (
                <button key={k} onClick={() => setMv(k)} className="seg-item !px-2.5 whitespace-nowrap">
                  {mv === k && <motion.span layoutId="home-mv" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
                  <span className={`relative ${mv === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
                </button>))}
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between divide-y divide-line">
              {movers.map((x) => (
                <button key={x.s} onClick={() => openSym(x)} className="group flex w-full items-center gap-3 py-2.5 text-right">
                  <span className="min-w-0 flex-1"><b className="block text-sm transition-colors group-hover:text-brand-light">{x.s}</b><span className="block truncate text-[11px] text-muted">{x.n}</span></span>
                  <span className={`hidden w-20 sm:block ${x.c >= 0 ? 'text-up' : 'text-down'}`}><Spark data={x.spark.map((p) => p.v)} up={x.c >= 0} /></span>
                  <span className="w-20 text-left"><b className="num block text-sm">{fa(x.p)}</b><span className="text-[11px]">{mv === 'vol' ? <span className="num text-muted">{x.vol}</span> : pct(x.c)}</span></span>
                </button>
              ))}
            </div>
          </motion.div>
          {/* industries */}
          <motion.div {...rise(8)} className={`${card} flex flex-col p-4`}>
            <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">صنایع امروز</h3><button onClick={() => go('map')} className="flex items-center text-[11px] text-muted hover:text-brand-light">نقشه بازار<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
            <div className="mb-1 flex px-0.5 text-[10px] text-muted"><span className="flex-1">صنعت</span><span className="w-20 whitespace-nowrap text-center">پول حقیقی (م.ت)</span><span className="w-14 text-left">تغییر</span></div>
            <div className="flex flex-1 flex-col justify-between">
              {inds.map(([n, c, f, k]) => (
                <button key={n} onClick={() => go('map')} className="group flex items-center gap-3 rounded-lg px-0.5 py-1.5 text-xs transition-colors hover:bg-surface2/40">
                  <span className="w-28 shrink-0 truncate text-right transition-colors group-hover:text-brand-light">{n}<span className="num mr-1 text-[10px] text-muted">({fa(k)})</span></span>
                  <div className="relative h-2 flex-1 rounded-full bg-surface2">
                    <motion.span initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.abs(c) / 4.5 * 100)}%` }} transition={{ duration: .5 }} className={`absolute inset-y-0 right-0 rounded-full ${c >= 0 ? 'bg-up' : 'bg-down'}`} />
                  </div>
                  <span className={`num w-20 whitespace-nowrap text-center text-[11px] ${f >= 0 ? 'text-up' : 'text-down'}`}>{f >= 0 ? 'ورود' : 'خروج'} {fa(Math.abs(f))}</span>
                  <span className="w-14 text-left">{pct(c)}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div {...rise(9)} className="grid gap-3 lg:grid-cols-2"><Global /><Heat openSym={openSym} /></motion.div>

        {/* features */}
        <motion.div {...rise(10)}>
          <FeatureRail />
        </motion.div>

        <motion.div {...rise(11)}><Ideas /></motion.div>

        <div className="grid gap-3 lg:grid-cols-2">
          <motion.div {...rise(11)} className="flex"><div className="flex-1"><Events /></div></motion.div>
          {/* news */}
          <motion.div {...rise(12)} className={`${card} flex flex-col p-4`}>
            <div className="mb-1 flex items-center justify-between"><h3 className="font-bold">آخرین اخبار</h3><button onClick={() => go('t:news')} className="flex items-center text-[11px] text-muted hover:text-brand-light">همه اخبار<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
            <div className="flex flex-1 flex-col justify-between divide-y divide-line">
              <button onClick={() => go('t:news')} className="group block w-full pb-3 text-right">
                <span className="mb-1.5 flex items-center gap-2"><span className="rounded-md bg-brand/15 px-1.5 py-0.5 text-[10px] font-bold text-brand-light">خبر برتر</span><span className="num text-[10px] text-muted">{NEWS[0].src} · {NEWS[0].h}</span></span>
                <b className="line-clamp-2 text-sm leading-6 transition-colors group-hover:text-brand-light">{NEWS[0].t}</b>
                <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted">{NEWS[0].body}</p>
              </button>
              {NEWS.slice(1, 5).map((n) => (
                <button key={n.key} onClick={() => go('t:news')} className="group block w-full py-2.5 text-right">
                  <b className="line-clamp-1 text-xs leading-6 transition-colors group-hover:text-brand-light">{n.t}</b>
                  <span className="num text-[10px] text-muted">{n.src} · {n.h}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
