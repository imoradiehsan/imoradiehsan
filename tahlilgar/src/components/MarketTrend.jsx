import Sep from './Sep'
import GL from './glyphs'
import { HoverCard } from './Tooltip'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import Floating from './Floating'
import { motion, AnimatePresence } from 'framer-motion'
import { TimeCircle } from 'react-iconly'
import { fa, digits } from '../data/market'
import { toast } from './Toast'
import { jp, MONTHS, TODAY } from '../data/jalali'
export { jp, MONTHS, TODAY }
import { MarketStatus, dayNotOver } from './Home'
import { demoMarket } from '../data/demo'
import { needPlan, useSession } from '../data/session'

const faD = digits
const UP = 'rgb(var(--up))', DN = 'rgb(var(--down))', BL = '#3C7CFF'

// one deterministic trading session, 08:45 → 12:30, one point per minute
function session(seed) {
  let r = seed; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  let dem = 2.05e14, sup = .3e14, pos = 590, neg = 210
  return Array.from({ length: 226 }, (_, i) => {
    const m = 8 * 60 + 45 + i
    if (i < 3) { dem = 1.3e14 + i * .6e14; sup = .1e14 + i * .08e14 }
    else { dem += (R() - .48) * .03e14 + (i > 130 && i < 160 ? .004e14 : 0); sup += (R() - .5) * .006e14 }
    if (i < 12) { pos = 590; neg = 210 - i * 6 } else if (i < 16) { pos = 590 - (i - 11) * 110; neg = 140 } else { pos = Math.max(80, pos + (R() - .55) * 8); neg = Math.max(30, neg + (R() - .55) * 6) }
    const early = i < 14 ? 2 : 1
    return {
      t: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`,
      dem: Math.max(1.6e14, dem), sup: Math.max(.15e14, sup), pos: Math.round(pos), neg: Math.round(neg),
      eb: +(Math.max(.5, (R() * 5 + 2) * early)).toFixed(1), es: +(Math.max(.5, (R() * 4.5 + 2) * early)).toFixed(1),
      val: i < 15 ? 0 : (R() < .03 ? (6 + R() * 18) : .6 + R() * 2.4 + (i > 210 ? 1.5 : 0)) * 1e12,
    }
  })
}


// --- Jalali calendar helpers (via Intl's persian calendar) ---
export function monthDays(y, m) {
  // walk from a date inside the month back to day 1, then forward until the month changes
  let g = new Date(TODAY); const t = jp(g); g.setDate(g.getDate() + ((y - t.y) * 12 + (m - t.m)) * 30.4 | 0)
  while (jp(g).m !== m) g.setDate(g.getDate() + (jp(g).m < m || jp(g).y < y ? 1 : -1))
  while (jp(g).d !== 1) g.setDate(g.getDate() - 1)
  const out = []; const c = new Date(g)
  while (jp(c).m === m) { out.push(new Date(c)); c.setDate(c.getDate() + 1) }
  return out
}
export const key = (j) => `${j.y}/${String(j.m).padStart(2, '0')}/${String(j.d).padStart(2, '0')}`
function Wrap({ inline, close, children }) {
  return inline ? <div className="mx-auto w-72">{children}</div> : <Floating onClose={close} className="w-72 rounded-2xl border border-line bg-surface p-3 shadow-2xl">{children}</Floating>
}
export function DatePicker({ value, onPick, close, inline }) {
  const tj = jp(TODAY)
  const [ym, setYm] = useState({ y: value.y, m: value.m }), [view, setView] = useState('days')
  const [yPage, setYPage] = useState(() => Math.min(jp(TODAY).y - 5, value.y - 2))   // first year in the 6-year strip
  const days = monthDays(ym.y, ym.m), lead = (days[0].getDay() + 1) % 7   // Saturday-first week
  const shift = (n) => setYm(({ y, m }) => { const t = m + n; return t < 1 ? { y: y - 1, m: 12 } : t > 12 ? { y: y + 1, m: 1 } : { y, m: t } })
  const atEnd = ym.y === tj.y && ym.m === tj.m
  return (
    <Wrap inline={inline} close={close}>
      <div className="mb-2 flex items-center justify-between">
        <button onClick={() => (view === 'days' ? shift(-1) : (setYm({ ...ym, y: ym.y - 1 }), ym.y - 1 < yPage && setYPage(yPage - 6)))} aria-label={view === 'days' ? 'ماه قبل' : 'سال قبل'} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL['chevron-right']} /></svg></button>
        <button onClick={() => setView(view === 'days' ? 'months' : 'days')} className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold hover:bg-surface2">
          {view === 'days' ? MONTHS[ym.m - 1] : 'سال'} <span className="num">{faD(ym.y)}</span>
          <motion.svg animate={{ rotate: view === 'months' ? 180 : 0 }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d={GL['chevron-down']} /></motion.svg>
        </button>
        <button disabled={view === 'days' ? atEnd : ym.y >= tj.y} onClick={() => (view === 'days' ? shift(1) : setYm({ ...ym, y: Math.min(tj.y, ym.y + 1), m: ym.y + 1 >= tj.y ? Math.min(ym.m, tj.m) : ym.m }))} aria-label={view === 'days' ? 'ماه بعد' : 'سال بعد'} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink disabled:opacity-30"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL['chevron-left']} /></svg></button>
      </div>
      {view === 'months' ? (
        <div className="grid grid-cols-3 gap-1.5 py-1">
          {MONTHS.map((mn, i) => {
            const future = ym.y > tj.y || (ym.y === tj.y && i + 1 > tj.m), on = ym.m === i + 1
            return <button key={mn} disabled={future} onClick={() => { setYm({ ...ym, m: i + 1 }); setView('days') }}
              className={`h-10 rounded-xl text-xs transition-colors ${on ? 'bg-brand font-bold text-white' : 'hover:bg-surface2'} disabled:opacity-25`}>{mn}</button>
          })}
          <div className="col-span-3 mt-1 flex items-center justify-center gap-1 border-t border-line pt-2">
            <button onClick={() => setYPage(yPage - 6)} aria-label="سال‌های قبل" className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL['chevron-right']} /></svg></button>
            {Array.from({ length: 6 }, (_, k) => yPage + k).map((yy) => (
              <button key={yy} onClick={() => setYm({ y: yy, m: yy === tj.y ? Math.min(ym.m, tj.m) : ym.m })} className={`num rounded-lg px-2 py-1 text-[11px] ${yy === ym.y ? 'bg-brand/15 font-bold text-brand-light ring-1 ring-brand/50' : 'text-muted hover:bg-surface2'}`}>{faD(yy)}</button>
            ))}
            <button disabled={yPage + 6 > tj.y} onClick={() => setYPage(Math.min(tj.y - 5, yPage + 6))} aria-label="سال‌های بعد" className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink disabled:opacity-25"><svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL['chevron-left']} /></svg></button>
          </div>
        </div>
      ) : (<>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted">{['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((w) => <span key={w} className="py-1">{w}</span>)}</div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
        {days.map((g) => {
          const j = jp(g), wd = (g.getDay() + 1) % 7, closed = wd >= 5, future = g > TODAY, sel = key(j) === key(value), today = key(j) === key(tj)
          return (
            <button key={g.toISOString()} disabled={closed || future} onClick={() => { onPick(j); close() }} title={closed ? 'بازار تعطیل' : ''}
              className={`num h-8 rounded-lg text-xs transition-colors ${sel ? 'bg-brand font-bold text-white' : today ? 'ring-1 ring-brand/60 text-brand-light' : 'hover:bg-surface2'} disabled:cursor-not-allowed disabled:opacity-25`}>{faD(j.d)}</button>
          )
        })}
      </div>
      </>)}
      <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-[11px] text-muted">
        <span>پنجشنبه و جمعه بازار تعطیل است</span>
        <button onClick={() => { onPick(tj); close() }} className="font-bold text-brand-light">امروز</button>
      </div>
    </Wrap>
  )
}

/* ---------- lightweight SVG chart: one <path> per series, shared crosshair ---------- */
function useSize() {
  const ref = useRef(null), [sz, setSz] = useState({ w: 0, h: 0 })
  useEffect(() => { const ro = new ResizeObserver(([e]) => setSz({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) })); ro.observe(ref.current); return () => ro.disconnect() }, [])
  return [ref, sz]
}
const niceTicks = (max, n = 4) => { const raw = max / n, p = 10 ** Math.floor(Math.log10(raw || 1)), step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= raw); return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step) }
const PAD = { r: 44, b: 18, t: 6 }

const Chart = memo(function Chart({ data, series, type, fmt, hover, setHover }) {
  const [ref, { w, h }] = useSize()
  const iw = Math.max(0, w - PAD.r), ih = Math.max(0, h - PAD.b - PAD.t), n = data.length
  const geom = useMemo(() => {
    if (!iw || !ih) return null
    const max = Math.max(...data.flatMap((d) => series.map((s) => d[s.k]))) * 1.08
    const ticks = niceTicks(max), top = ticks.at(-1)
    const X = (i) => (i + .5) * (iw / n), Y = (v) => PAD.t + ih - (v / top) * ih
    let paths
    if (type === 'line') paths = series.map((s) => data.map((d, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(d[s.k]).toFixed(1)}`).join(''))
    else {
      const bw = (iw / n) * .8 / series.length
      paths = series.map((s, si) => data.map((d, i) => { const x = X(i) - (iw / n) * .4 + si * bw, y = Y(d[s.k]); return `M${x.toFixed(1)} ${(PAD.t + ih).toFixed(1)}V${y.toFixed(1)}h${Math.max(.6, bw - .2).toFixed(2)}V${(PAD.t + ih).toFixed(1)}Z` }).join(''))
    }
    const nt = Math.max(2, Math.floor(iw / 80)), xt = Array.from({ length: nt }, (_, k) => Math.round(k * (n - 1) / (nt - 1)))
    return { ticks, Y, X, paths, xt }
  }, [data, series, type, iw, ih, n])
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.floor((e.clientX - r.left) / (iw / n)); setHover(i >= 0 && i < n ? i : null) }
  const hi = hover != null && geom ? hover : null
  return (
    <div ref={ref} className="relative h-full w-full" dir="ltr">
      {geom && (
        <svg width={w} height={h} className="block select-none">
          {geom.ticks.map((t) => <g key={t}><line x1={0} x2={iw} y1={geom.Y(t)} y2={geom.Y(t)} stroke="rgb(var(--line))" strokeDasharray="3 4" /><text x={iw + 6} y={geom.Y(t) + 3} fontSize="10" fill="rgb(var(--muted))">{fmt(t)}</text></g>)}
          {geom.xt.map((i, k) => <text key={i} x={geom.X(i)} y={h - 4} fontSize="10" fill="rgb(var(--muted))" textAnchor={k === 0 ? 'start' : k === geom.xt.length - 1 ? 'end' : 'middle'}>{faD(data[i].t)}</text>)}
          {geom.paths.map((d, k) => type === 'line'
            ? <path key={k} d={d} fill="none" stroke={series[k].c} strokeWidth="1.8" strokeLinejoin="round" />
            : <path key={k} d={d} fill={series[k].c} fillOpacity=".85" />)}
          {hi != null && <line x1={geom.X(hi)} x2={geom.X(hi)} y1={PAD.t} y2={PAD.t + ih} stroke="rgb(var(--muted))" strokeDasharray="3 3" />}
          {hi != null && type === 'line' && series.map((s) => <circle key={s.k} cx={geom.X(hi)} cy={geom.Y(data[hi][s.k])} r="3.5" fill={s.c} stroke="rgb(var(--surface))" strokeWidth="1.5" />)}
          <rect width={iw} height={h} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
        </svg>
      )}
      {hi != null && (
        <HoverCard className="absolute top-1 z-10" style={geom.X(hi) > iw / 2 ? { right: w - geom.X(hi) + 10 } : { left: geom.X(hi) + 10 }}
          title={faD(data[hi].t)} rows={series.map((x) => [x.n, fmt(data[hi][x.k]), x.c])} />
      )}
    </div>
  )
})

function Panel({ title, series, i, ...chart }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05, duration: .3 }}
      className="flex min-h-0 flex-col rounded-2xl border border-line bg-surface2/20 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <b className="truncate text-sm">{title}</b>
        <span className="flex shrink-0 items-center gap-3 text-[11px] text-muted">{series.map((s) => <span key={s.k} className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: s.c }} />{s.n}</span>)}</span>
      </div>
      <div className="min-h-0 flex-1"><Chart series={series} {...chart} /></div>
    </motion.div>
  )
}
const S = {
  sd: [{ k: 'dem', n: 'تقاضا', c: UP }, { k: 'sup', n: 'عرضه', c: DN }],
  pn: [{ k: 'pos', n: 'مثبت', c: UP }, { k: 'neg', n: 'منفی', c: DN }],
  ex: [{ k: 'eb', n: 'خرید', c: UP }, { k: 'es', n: 'فروش', c: DN }],
  vl: [{ k: 'val', n: 'ارزش معاملات', c: BL }],
}
const fmtT = (v) => faD((v / 1e12).toFixed(v && v < 1e13 ? 1 : 0).replace(/\.0$/, '')) + ' T'

const lastSession = () => { const d = new Date(TODAY); do d.setDate(d.getDate() - 1); while ((d.getDay() + 1) % 7 >= 5); return jp(d) }

export default function MarketTrend() {
  // bronze gets end-of-day data: until today's session is over it sees the last finished day
  const { plan } = useSession(), [demo] = demoMarket.use(), [, tick] = useState(0)
  useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 30e3); return () => clearInterval(id) }, [demo])
  const eod = plan === 'bronze' && dayNotOver()
  const [picked, setPicked] = useState(() => jp(TODAY)), [cal, setCal] = useState(false)
  const date = useMemo(() => (eod && key(picked) === key(jp(TODAY)) ? lastSession() : picked), [picked, eod])
  const setDate = (j) => { if (eod && key(j) === key(jp(TODAY)) && needPlan('روند زنده بازار', 'نقره‌ای یا طلایی')) return false; setPicked(j); return true }
  const isToday = key(date) === key(jp(TODAY))
  const [hover, setHover] = useState(null)   // shared crosshair across all four charts
  const data = useMemo(() => session(date.y * 7 + date.m * 31 + date.d), [date])
  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden p-4">
      <div className="flex shrink-0 items-center justify-between text-xs">
        {isToday ? <MarketStatus /> : <span className="flex items-center gap-1.5 text-muted"><i className="h-2 w-2 rounded-full bg-muted" />سابقه<Sep /><span className="num" dir="ltr">{faD(key(date))}</span>{eod && <><Sep /><span>داده امروز بعد از پایان بازار نمایش داده می‌شود</span></>}</span>}
        <div className="relative flex items-center gap-2">
          {!isToday && <button onClick={() => setDate(jp(TODAY))} className="text-brand-light">{eod ? 'مشاهده روند زنده' : 'بازگشت به امروز'}</button>}
          <button onClick={() => setCal(!cal)} className={`btn !h-8 ${cal || !isToday ? 'btn-on' : ''}`}>
            <TimeCircle set="light" size={15} primaryColor="currentColor" />سابقه{!isToday && <span className="num">: {faD(key(date))}</span>}
          </button>
          <AnimatePresence>{cal && <DatePicker value={date} onPick={(j) => { setDate(j) && key(j) !== key(jp(TODAY)) && toast(`روند بازار ${faD(key(j))}`, 'info') }} close={() => setCal(false)} />}</AnimatePresence>
        </div>
      </div>
      <div key={key(date)} className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-3">
        <Panel i={0} title="ارزش عرضه و تقاضای ثبت‌شده در کل بازار" series={S.sd} type="line" fmt={fmtT} data={data} hover={hover} setHover={setHover} />
        <Panel i={1} title="تحرک قیمتی نمادها در جهت مثبت و منفی" series={S.pn} type="line" fmt={faD} data={data} hover={hover} setHover={setHover} />
        <Panel i={2} title="هیجان خرید و فروش" series={S.ex} type="bar" fmt={faD} data={data} hover={hover} setHover={setHover} />
        <Panel i={3} title="ارزش لحظه‌ای معاملات کل بازار" series={S.vl} type="bar" fmt={fmtT} data={data} hover={hover} setHover={setHover} />
      </div>
    </div>
  )
}
