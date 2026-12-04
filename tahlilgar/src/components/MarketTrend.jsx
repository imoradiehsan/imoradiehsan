import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { TimeCircle } from 'react-iconly'
import { fa } from '../data/market'
import { toast } from './Toast'

const faD = (t) => String(t).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
const T = (v) => faD((v / 1e12).toFixed(v >= 1e13 ? 0 : 1)) + ' T'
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
const PF = new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric' })
const jp = (d) => { const o = Object.fromEntries(PF.formatToParts(d).map((p) => [p.type, +p.value])); return { y: o.year, m: o.month, d: o.day } }
const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
const TODAY = new Date(2026, 11, 2)   // = ۱۴۰۵/۰۹/۱۱ in the sample data
function monthDays(y, m) {
  // walk from a date inside the month back to day 1, then forward until the month changes
  let g = new Date(TODAY); const t = jp(g); g.setDate(g.getDate() + ((y - t.y) * 12 + (m - t.m)) * 30.4 | 0)
  while (jp(g).m !== m) g.setDate(g.getDate() + (jp(g).m < m || jp(g).y < y ? 1 : -1))
  while (jp(g).d !== 1) g.setDate(g.getDate() - 1)
  const out = []; const c = new Date(g)
  while (jp(c).m === m) { out.push(new Date(c)); c.setDate(c.getDate() + 1) }
  return out
}
const key = (j) => `${j.y}/${String(j.m).padStart(2, '0')}/${String(j.d).padStart(2, '0')}`
function DatePicker({ value, onPick, close }) {
  const tj = jp(TODAY)
  const [ym, setYm] = useState({ y: value.y, m: value.m })
  const days = monthDays(ym.y, ym.m), lead = (days[0].getDay() + 1) % 7   // Saturday-first week
  const shift = (n) => setYm(({ y, m }) => { const t = m + n; return t < 1 ? { y: y - 1, m: 12 } : t > 12 ? { y: y + 1, m: 1 } : { y, m: t } })
  const atEnd = ym.y === tj.y && ym.m === tj.m
  return (
    <motion.div initial={{ opacity: 0, y: -6, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: .98 }} transition={{ duration: .15 }}
      className="absolute left-0 top-10 z-30 w-72 rounded-2xl border border-line bg-surface p-3 shadow-2xl">
      <div className="mb-2 flex items-center justify-between">
        <button onClick={() => shift(-1)} aria-label="ماه قبل" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="m9 6 6 6-6 6" /></svg></button>
        <b className="text-sm">{MONTHS[ym.m - 1]} <span className="num">{faD(ym.y)}</span></b>
        <button disabled={atEnd} onClick={() => shift(1)} aria-label="ماه بعد" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink disabled:opacity-30"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="m15 6-6 6 6 6" /></svg></button>
      </div>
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
      <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-[11px] text-muted">
        <span>پنجشنبه و جمعه بازار تعطیل است</span>
        <button onClick={() => { onPick(tj); close() }} className="font-bold text-brand-light">امروز</button>
      </div>
    </motion.div>
  )
}

const axis = { tick: { fill: 'rgb(var(--muted))', fontSize: 10 }, tickLine: false, axisLine: false }
function Panel({ title, legend, children, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06, duration: .35 }}
      className="flex min-h-0 flex-col rounded-2xl border border-line bg-surface2/20 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <b className="truncate text-sm">{title}</b>
        <span className="flex shrink-0 items-center gap-3 text-[11px] text-muted">{legend.map(([c, t]) => <span key={t} className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: c }} />{t}</span>)}</span>
      </div>
      <div className="min-h-0 flex-1" dir="ltr"><ResponsiveContainer>{children}</ResponsiveContainer></div>
    </motion.div>
  )
}
const tip = (fmt) => <Tooltip cursor={{ stroke: 'rgb(var(--muted))', strokeDasharray: '3 3', fill: 'rgb(var(--surface2))', fillOpacity: .4 }}
  contentStyle={{ background: 'rgb(var(--surface2))', border: '1px solid rgb(var(--line))', borderRadius: 12, fontSize: 12, direction: 'rtl' }} labelFormatter={faD} formatter={fmt} />

export default function MarketTrend() {
  const [date, setDate] = useState(() => jp(TODAY)), [cal, setCal] = useState(false)
  const isToday = key(date) === key(jp(TODAY))
  const data = useMemo(() => session(date.y * 7 + date.m * 31 + date.d), [date])
  const g = <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" />
  const x = <XAxis dataKey="t" minTickGap={46} tickFormatter={faD} {...axis} />
  const NAMES = { dem: 'تقاضا', sup: 'عرضه', pos: 'مثبت', neg: 'منفی', eb: 'هیجان خرید', es: 'هیجان فروش', val: 'ارزش' }
  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden p-4">
      <div className="flex shrink-0 items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-muted"><i className="h-2 w-2 rounded-full bg-down" />{isToday ? 'بازار بسته' : 'سابقه'} · <span className="num" dir="ltr">{faD(key(date))} - {isToday ? "۱۲:۳۰:۱۸" : "۱۲:۳۰:۰۰"}</span></span>
        <div className="relative flex items-center gap-2">
          {!isToday && <button onClick={() => setDate(jp(TODAY))} className="text-brand-light">بازگشت به امروز</button>}
          <button onClick={() => setCal(!cal)} className={`btn !h-8 ${cal || !isToday ? 'btn-on' : ''}`}>
            <TimeCircle set="light" size={15} primaryColor="currentColor" />سابقه{!isToday && <span className="num">: {faD(key(date))}</span>}
          </button>
          <AnimatePresence>{cal && <DatePicker value={date} onPick={(j) => { setDate(j); key(j) !== key(jp(TODAY)) && toast(`روند بازار ${faD(key(j))}`, 'info') }} close={() => setCal(false)} />}</AnimatePresence>
        </div>
      </div>
      <div key={key(date)} className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-3">
        <Panel i={0} title="ارزش عرضه و تقاضای ثبت‌شده در کل بازار" legend={[[UP, 'تقاضا'], [DN, 'عرضه']]}>
          <ComposedChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>{g}{x}
            <YAxis orientation="right" width={46} tickFormatter={T} {...axis} />{tip((v, n) => [T(v), NAMES[n]])}
            <Line dataKey="dem" stroke={UP} dot={false} strokeWidth={1.8} animationDuration={700} />
            <Line dataKey="sup" stroke={DN} dot={false} strokeWidth={1.8} animationDuration={700} />
          </ComposedChart>
        </Panel>
        <Panel i={1} title="تحرک قیمتی نمادها در جهت مثبت و منفی" legend={[[UP, 'مثبت'], [DN, 'منفی']]}>
          <ComposedChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>{g}{x}
            <YAxis orientation="right" width={36} tickFormatter={faD} {...axis} />{tip((v, n) => [faD(v), NAMES[n]])}
            <Line dataKey="pos" stroke={UP} dot={false} strokeWidth={1.8} animationDuration={700} />
            <Line dataKey="neg" stroke={DN} dot={false} strokeWidth={1.8} animationDuration={700} />
          </ComposedChart>
        </Panel>
        <Panel i={2} title="هیجان خرید و فروش" legend={[[UP, 'خرید'], [DN, 'فروش']]}>
          <ComposedChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }} barGap={0} barCategoryGap="20%">{g}{x}
            <YAxis orientation="right" width={30} tickFormatter={faD} {...axis} />{tip((v, n) => [faD(v), NAMES[n]])}
            <Bar dataKey="eb" fill={UP} fillOpacity={.85} animationDuration={700} />
            <Bar dataKey="es" fill={DN} fillOpacity={.85} animationDuration={700} />
          </ComposedChart>
        </Panel>
        <Panel i={3} title="ارزش لحظه‌ای معاملات کل بازار" legend={[[BL, 'ارزش معاملات']]}>
          <ComposedChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }} barCategoryGap="15%">{g}{x}
            <YAxis orientation="right" width={40} tickFormatter={(v) => faD(Math.round(v / 1e12)) + ' T'} {...axis} />{tip((v) => [T(v), 'ارزش'])}
            <Bar dataKey="val" fill={BL} animationDuration={700} />
          </ComposedChart>
        </Panel>
      </div>
    </div>
  )
}
