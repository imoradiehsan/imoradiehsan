import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import { fa, SYMBOLS } from '../data/market'
import { series, INDEX, INDUSTRIES } from './Indices'
import { toast } from './Toast'

const big = (n) => (Math.abs(n) >= 1e12 ? fa(n / 1e12, 1) + ' همت' : Math.abs(n) >= 1e9 ? fa(n / 1e9, 0) + ' میلیارد' : fa(n / 1e6, 1) + ' م')
const KEYS = ['bourse', 'fara', 'eq']
const faDigits = (t) => String(t).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
const RANGES = [['d', 'امروز'], ['w', 'هفته'], ['m', 'ماه']]

// longer ranges are synthesised from the same seed so the dashboard has something to show
function rangeSeries(k, r) {
  const x = INDEX[k]
  if (r === 'd') return series(x.base, x.gap, x.seed)
  const n = r === 'w' ? 5 * 8 : 22 * 4
  let v = x.base * (r === 'w' ? .975 : .93), s = x.seed * 31
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  return Array.from({ length: n }, (_, i) => { v += (rnd() - .44) * x.base * .004; return { t: fa(i + 1), v: Math.round(v) } }).concat([{ t: 'امروز', v: series(x.base, x.gap, x.seed).at(-1).v }])
}
const stat = (k) => { const d = series(INDEX[k].base, INDEX[k].gap, INDEX[k].seed); const last = d.at(-1).v, chg = last - d[0].v; return { d, last, chg, pct: chg / d[0].v * 100 } }

function Spark({ d, up }) {
  const vs = d.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs)
  const pts = d.map((p, i) => `${(i / (d.length - 1)) * 100},${28 - ((p.v - lo) / (hi - lo || 1)) * 26}`).join(' ')
  return <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-8 w-full"><polyline points={pts} fill="none" stroke={up ? 'rgb(var(--up))' : 'rgb(var(--down))'} strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>
}

export default function MarketTrend({ setSym }) {
  const [sel, setSel] = useState('bourse'), [range, setRange] = useState('d'), [flow, setFlow] = useState('in')
  const stats = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, stat(k)])), [])
  const data = useMemo(() => rangeSeries(sel, range), [sel, range])
  const x = INDEX[sel.eq ? 'bourse' : sel] || INDEX.bourse, base = INDEX[sel].eq ? INDEX.bourse : INDEX[sel]
  const up = data.at(-1).v >= data[0].v, col = up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  const vs = data.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * .1
  const breadth = base.pos / (base.pos + base.neg) * 100
  const inds = useMemo(() => [...INDUSTRIES].sort((a, b) => (flow === 'in' ? b[1] - a[1] : a[1] - b[1])).slice(0, 8), [flow])
  const maxFlow = Math.max(...INDUSTRIES.map((i) => Math.abs(i[1])))
  const netIn = INDUSTRIES.reduce((a, i) => a + i[1], 0)
  const openInd = (name) => { const s = SYMBOLS.find((y) => name.includes(y.ind) || y.ind.includes(name.split('،')[0].split(' ')[0])); s ? setSym(s) : toast('نمادی از این صنعت در فهرست نمونه نیست', 'info') }

  return (
    <div className="grid h-full grid-rows-[auto_1fr] gap-3 overflow-hidden p-4">
      {/* index cards = chart selector */}
      <div className="grid grid-cols-3 gap-3">
        {KEYS.map((k, i) => {
          const s = stats[k], on = sel === k, u = s.chg >= 0
          return (
            <motion.button key={k} onClick={() => setSel(k)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }}
              className={`relative overflow-hidden rounded-2xl border p-3 text-right transition-colors ${on ? 'border-brand/60 bg-brand/10' : 'border-line bg-surface2/25 hover:border-brand/30'}`}>
              {on && <motion.span layoutId="mt-card" className="absolute inset-x-0 top-0 h-0.5 bg-brand-light" />}
              <div className="flex items-start justify-between gap-2">
                <div><div className="text-xs text-muted">{INDEX[k].name}</div><div className="num mt-1 text-xl font-black">{fa(s.last)}</div></div>
                <span className={`num rounded-lg px-1.5 py-0.5 text-xs font-bold ${u ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`} dir="ltr">{u ? '+' : '−'}{fa(Math.abs(s.pct), 2)}٪</span>
              </div>
              <div className="mt-1"><Spark d={s.d} up={u} /></div>
            </motion.button>
          )
        })}
      </div>

      <div className="grid min-h-0 grid-cols-[1fr_340px] gap-3">
        {/* main chart */}
        <div className="flex min-h-0 flex-col rounded-2xl border border-line bg-surface2/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <b>{INDEX[sel].name}</b>
              <span className={`num text-sm font-bold ${up ? 'text-up' : 'text-down'}`} dir="ltr">{up ? '▲' : '▼'} {fa(Math.abs(data.at(-1).v - data[0].v))}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-[11px] text-muted"><i className="h-2 w-2 rounded-full bg-down" />بازار بسته · ۱۷:۵۹</span>
              <div className="seg !h-8">{RANGES.map(([k, t]) => (
                <button key={k} onClick={() => setRange(k)} className="seg-item !px-3">
                  {range === k && <motion.span layoutId="mt-range" className="absolute inset-0 rounded-[10px] bg-brand/15 ring-1 ring-brand/50" />}
                  <span className={`relative ${range === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
                </button>
              ))}</div>
            </div>
          </div>
          <div className="min-h-0 flex-1 pt-3" dir="ltr">
            <AnimatePresence mode="wait">
              <motion.div key={sel + range} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} className="h-full">
                <ResponsiveContainer>
                  <AreaChart data={data} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
                    <defs><linearGradient id="mt-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={col} stopOpacity=".35" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
                    <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" vertical={false} />
                    <XAxis dataKey="t" minTickGap={40} padding={{ left: 12 }} tick={{ fill: 'rgb(var(--muted))', fontSize: 10 }} tickFormatter={faDigits} tickLine={false} axisLine={false} />
                    <YAxis orientation="right" domain={[lo - pad, hi + pad]} width={74} tick={{ fill: 'rgb(var(--muted))', fontSize: 10 }} tickFormatter={(v) => fa(Math.round(v))} tickLine={false} axisLine={false} />
                    <ReferenceLine y={data[0].v} stroke="rgb(var(--muted))" strokeDasharray="4 4" strokeOpacity=".5" />
                    <Tooltip cursor={{ stroke: 'rgb(var(--muted))', strokeDasharray: '3 3' }} contentStyle={{ background: 'rgb(var(--surface2))', border: '1px solid rgb(var(--line))', borderRadius: 12, fontSize: 12 }} formatter={(v) => [fa(v), 'شاخص']} labelFormatter={faDigits} />
                    <Area type="monotone" dataKey="v" stroke={col} strokeWidth={2} fill="url(#mt-g)" dot={false} activeDot={{ r: 4 }} animationDuration={700} />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            </AnimatePresence>
          </div>
          {/* breadth + activity strip */}
          <div className="mt-3 grid grid-cols-4 gap-3 border-t border-line pt-3 text-xs">
            <div className="col-span-2">
              <div className="mb-1.5 flex justify-between"><span className="text-up">مثبت <b className="num">{fa(base.pos)}</b></span><span className="text-muted">عرض بازار</span><span className="text-down">منفی <b className="num">{fa(base.neg)}</b></span></div>
              <div className="flex h-2 overflow-hidden rounded-full bg-down/70"><motion.div initial={{ width: 0 }} animate={{ width: `${breadth}%` }} transition={{ duration: .8 }} className="h-full bg-up" /></div>
              <div className="mt-1.5 flex justify-between text-[11px] text-muted"><span>صف خرید <b className="num text-up">{fa(base.qb)}</b></span><span>صف فروش <b className="num text-down">{fa(base.qs)}</b></span></div>
            </div>
            <div><div className="text-muted">ارزش معاملات</div><b className="num mt-1 block text-sm">{big(base.val)}</b><div className="mt-0.5 text-[11px] text-muted">با صندوق‌ها {big(base.all)}</div></div>
            <div><div className="text-muted">تعداد معاملات</div><b className="num mt-1 block text-sm">{fa(base.n)}</b><div className="mt-0.5 text-[11px] text-muted">حجم {big(base.vol)}</div></div>
          </div>
        </div>

        {/* industries money flow */}
        <div className="flex min-h-0 flex-col rounded-2xl border border-line bg-surface2/20 p-4">
          <div className="flex items-center justify-between">
            <b className="text-sm">جریان پول حقیقی صنایع</b>
            <div className="seg !h-7">{[['in', 'ورود'], ['out', 'خروج']].map(([k, t]) => (
              <button key={k} onClick={() => setFlow(k)} className="seg-item !px-2.5">
                {flow === k && <motion.span layoutId="mt-flow" className={`absolute inset-0 rounded-[10px] ring-1 ${k === 'in' ? 'bg-up/15 ring-up/50' : 'bg-down/15 ring-down/50'}`} />}
                <span className={`relative ${flow === k ? (k === 'in' ? 'font-bold text-up' : 'font-bold text-down') : ''}`}>{t}</span>
              </button>
            ))}</div>
          </div>
          <div className="mt-1 text-[11px] text-muted">برآیند کل بازار: <b className={`num ${netIn >= 0 ? 'text-up' : 'text-down'}`}>{netIn >= 0 ? 'ورود' : 'خروج'} {big(Math.abs(netIn))}</b></div>
          <div className="mt-3 flex min-h-0 flex-1 flex-col justify-between gap-1">
            <AnimatePresence mode="popLayout" initial={false}>
              {inds.map(([name, v], i) => (
                <motion.button key={name} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * .03 }}
                  onClick={() => openInd(name)} className="group rounded-lg px-1.5 py-1 text-right hover:bg-surface2">
                  <div className="flex items-center justify-between text-xs"><span className="truncate group-hover:text-brand-light">{name}</span><b className={`num shrink-0 ${v >= 0 ? 'text-up' : 'text-down'}`}>{big(Math.abs(v))}</b></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface2"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.abs(v) / maxFlow * 100}%` }} transition={{ duration: .6, delay: i * .03 }} className={`mr-0 ml-auto h-full rounded-full ${v >= 0 ? 'bg-up' : 'bg-down'}`} /></div>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
