import Swap from './Swap'
import Segment from './Segment'
import GL from './glyphs'
import { ChartTip } from './Tooltip'
import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import { fa, digits, SYMBOLS } from '../data/market'
import { fv, short, tipDay, tipTime } from '../data/display'
import { TODAY, jp } from './MarketTrend'
import { series, INDEX, INDUSTRIES } from './Indices'
import { toast } from './Toast'
import { needPlan } from '../data/session'
import { Modal } from './SitePanel'
import { Ico } from './Industry'
import Opinions from './Social'
import TVChart from './TVChart'
import { MarketStatus, dayNotOver } from './Home'

const KEYS = ['bourse', 'fara', 'eq']
// equal-weight index: each sampled point carries a demand-trend class (strong buy → strong sell)
const DEMAND_T = ['تقاضای بسیار زیاد خرید', 'تقاضای نسبتاً زیاد خرید', 'بدون تغییر روند', 'تقاضای نسبتاً زیاد فروش', 'تقاضای بسیار زیاد فروش']
const DEMAND_C = ['rgb(var(--up))', 'rgb(var(--up) / .5)', 'rgb(var(--muted))', 'rgb(var(--down) / .5)', 'rgb(var(--down))']
const DEMAND = DEMAND_T.map((t, i) => [DEMAND_C[i], t])
const demandOf = (d, i) => { if (!i) return 2; const prev = d[Math.max(0, i - 2)].v, ch = (d[i].v - prev) / prev * 1000; return ch > 1.6 ? 0 : ch > .5 ? 1 : ch < -1.6 ? 4 : ch < -.5 ? 3 : 2 }
const faDigits = digits
const RANGES = [['d', 'امروز'], ['w', 'هفته'], ['m', 'ماه']]

// longer ranges are synthesised from the same seed so the dashboard has something to show
// when point i of n was traded: `per` points a day between 09:00 and 12:30 on trading days (Sat–Wed), the last one today
const TRADED = (() => { const out = [], g = new Date(TODAY); while (out.length < 22) { if (g.getDay() !== 4 && g.getDay() !== 5) out.push(new Date(g)); g.setDate(g.getDate() - 1) } return out })()
const stamp = (i, n, per) => {
  const day = TRADED[Math.floor((n - 1 - i) / per)], m = 540 + Math.round((i % per) * 210 / (per - 1) / 5) * 5, j = jp(day), two = (x) => String(x).padStart(2, '0')
  return { t: `${two(j.m)}/${two(j.d)} ${two(Math.floor(m / 60))}:${two(m % 60)}`, day }
}
function rangeSeries(k, r) {
  const x = INDEX[k]
  if (r === 'd') return series(x.base, x.gap, x.seed)
  const n = r === 'w' ? 5 * 8 : 22 * 4
  let v = x.base * (r === 'w' ? .975 : .93), s = x.seed * 31
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const vs = Array.from({ length: n }, () => (v += (rnd() - .44) * x.base * .004)), gap = series(x.base, x.gap, x.seed).at(-1).v - vs[n - 1]
  return vs.map((q, i) => ({ ...stamp(i, n, r === 'w' ? 8 : 4), v: Math.round(q + gap * i / (n - 1)) }))   // ends exactly at today's value
}
const stat = (k) => { const d = series(INDEX[k].base, INDEX[k].gap, INDEX[k].seed); const last = d.at(-1).v, chg = last - d[0].v; return { d, last, chg, pct: chg / d[0].v * 100 } }

function Spark({ d, up, className = 'h-8 w-full' }) {
  const vs = d.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs)
  const pts = d.map((p, i) => `${(i / (d.length - 1)) * 100},${28 - ((p.v - lo) / (hi - lo || 1)) * 26}`).join(' ')
  const c = up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  return <svg viewBox="0 0 100 30" preserveAspectRatio="none" className={className}><polygon points={`0,30 ${pts} 100,30`} fill={c} fillOpacity=".12" /><polyline points={pts} fill="none" stroke={c} strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>
}

export default function IndicesDash({ setSym, openIndustry }) {
  const [cm, setCm] = useState(false), [tech, setTech] = useState(false)
  const [sel, setSel] = useState('bourse'), [range, setRange] = useState('d'), [flow, setFlow] = useState('in'), [help, setHelp] = useState(false)
  const stats = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, stat(k)])), [])
  const data = useMemo(() => rangeSeries(sel, range), [sel, range])
  const isEq = !!INDEX[sel].eq, base = isEq ? INDEX.bourse : INDEX[sel]
  const first = data[0].v, last = data.at(-1).v, up = last >= first, col = up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  const vs = data.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * .1
  const breadth = base.pos / (base.pos + base.neg) * 100
  const inds = useMemo(() => [...INDUSTRIES].sort((a, b) => (flow === 'in' ? b[1] - a[1] : a[1] - b[1])).slice(0, 5), [flow])
  const maxFlow = Math.max(...INDUSTRIES.map((i) => Math.abs(i[1])))
  const netIn = INDUSTRIES.reduce((a, i) => a + i[1], 0)
  const openInd = (name, mode = 'list') => openIndustry(name, mode)
  const Card = ({ title, aside, className = '', children }) => (
    <section className={`flex min-h-0 flex-col rounded-2xl border border-line bg-surface2/20 p-4 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2"><b className="text-sm">{title}</b>{aside}</div>
      {children}
    </section>
  )
  const Row = ({ k, v, cls = '' }) => <div className="flex items-center justify-between py-1 text-xs"><span className="text-muted">{k}</span><b className={`num ${cls}`}>{v}</b></div>

  return (
    <div className="scroll-y h-full overflow-x-hidden p-4">
    {/* top: three index cards stacked on the start side, the main chart filling the rest */}
    <div className="grid grid-cols-[minmax(220px,280px)_minmax(0,1fr)] gap-3">
      <div className="grid min-h-0 grid-rows-3 gap-3">
        {KEYS.map((k, i) => {
          const s = stats[k], on = sel === k, u = s.chg >= 0
          return (
            <motion.button key={k} onClick={() => setSel(k)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }}
              className={`relative flex min-h-0 flex-col overflow-hidden rounded-2xl border p-4 text-right transition-colors ${on ? 'border-brand/60 bg-brand/10' : 'border-line bg-surface2/25 dark:bg-card hover:border-brand/30'}`}>
              {on && <motion.span layoutId="mt-card" className="absolute inset-y-0 right-0 w-1 bg-brand-light" />}
              <span className="truncate text-sm text-muted">{INDEX[k].name}</span>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="num text-xl font-black">{fa(s.last)}</span>
                <span className={`num shrink-0 text-sm font-bold ${u ? 'text-up' : 'text-down'}`} dir="ltr">{u ? '+' : '−'}{fa(Math.abs(s.pct), 2)}٪</span>
              </div>
              <div className="relative -mx-4 -mb-4 mt-2 min-h-[36px] flex-1"><Spark d={s.d} up={u} className="absolute inset-0 h-full w-full" /></div>
            </motion.button>
          )
        })}
      </div>

      {/* row 2 · main chart */}
      <section className="flex min-h-0 min-w-0 flex-col rounded-2xl border border-line bg-surface2/20 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2"><b>{INDEX[sel].name}</b><MarketStatus /></div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="num text-2xl font-black">{fa(last)}</span>
              <span className={`num text-sm font-bold ${up ? 'text-up' : 'text-down'}`} dir="ltr">{up ? '▲ +' : '▼ −'}{fa(Math.abs(last - first))} ({fa(Math.abs((last - first) / first * 100), 2)}٪)</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Segment value={range} onChange={(k) => setRange(k)} items={RANGES} />
            <button onClick={() => setCm(true)} className="btn !h-8"><Ico k="comments" s={15} />نظرات</button>
            <button onClick={() => setTech(true)} className="btn !h-8"><Ico k="tech" s={15} />تکنیکال</button>
          </div>
        </div>
        <div className="flex h-[300px] flex-col">
        {isEq && (
          <button onClick={() => { if (!needPlan('روند عرضه و تقاضا', dayNotOver() ? 'نقره‌ای یا طلایی' : 'برنزی، نقره‌ای یا طلایی')) setHelp(true) }} className="mt-3 flex shrink-0 items-center gap-2 self-start rounded-xl bg-amber-400/10 px-3 py-1.5 text-xs text-amber-400 hover:bg-amber-400/15">
            در ۵ دقیقه اخیر تغییری در روند عرضه و تقاضا مشاهده نشده
            <svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL.help} /></svg>
          </button>
        )}
        <div className="min-h-0 flex-1 pt-3" dir="ltr">
          <Swap>
            <motion.div key={sel + range} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .2 }} className="h-full">
              <ResponsiveContainer>
                <AreaChart data={data} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
                  <defs><linearGradient id="mt-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={col} stopOpacity=".35" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
                  <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="t" ticks={data[0].day ? data.filter((d, i) => d.day !== data[i - 1]?.day).map((d) => d.t) : undefined} minTickGap={range === 'm' ? 24 : 40} padding={{ left: 12 }} tick={{ fill: 'rgb(var(--muted))', fontSize: 12 }} tickFormatter={(t) => faDigits(t.split(' ')[0])} tickLine={false} axisLine={false} />
                  <YAxis orientation="right" domain={[lo - pad, hi + pad]} width={84} tick={{ fill: 'rgb(var(--muted))', fontSize: 12 }} tickFormatter={(v) => fa(Math.round(v))} tickLine={false} axisLine={false} />
                  <ReferenceLine y={first} stroke="rgb(var(--muted))" strokeDasharray="4 4" strokeOpacity=".5" />
                  <Tooltip cursor={{ stroke: 'rgb(var(--muted))', strokeDasharray: '3 3' }} content={<ChartTip title={(d) => (d.day ? `${tipDay(d.day)}، ${tipTime(d.t.slice(-5))}` : tipTime(d.t))} rows={(d) => [[INDEX[sel].name, fa(d.v), col]]} />} />
                  <Area type="monotone" dataKey="v" stroke={col} strokeWidth={2} fill="url(#mt-g)" activeDot={{ r: 4 }} animationDuration={700}
                    dot={isEq && range === 'd' ? ({ cx, cy, index }) => { const c = demandOf(data, index); return <circle key={index} cx={cx} cy={cy} r={3} fill={DEMAND[c][0]} stroke="rgb(var(--surface))" strokeWidth={1} /> } : false} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </Swap>
        </div>
        {isEq && range === 'd' && (
          <div className="mt-2 flex shrink-0 flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-muted">{DEMAND.map(([c, t]) => <span key={t} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{t}</span>)}</div>
        )}
        </div>
        {/* key market stats under the chart */}
        <div className="-mx-4 -mb-4 mt-3 grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-px overflow-hidden rounded-b-2xl border-t border-line bg-surface">
          {[['ارزش معاملات', short(base.val)], ['تعداد معاملات', fa(base.n)], ['حجم معاملات', fv(base.vol)]].map(([k, v]) => (
            <div key={k} className="bg-surface px-3 py-2.5 shadow-[0_0_0_1px_rgb(var(--line))]"><span className="block truncate text-xs text-muted">{k}</span><b className="num mt-1 block whitespace-nowrap text-base">{v}</b></div>
          ))}
          {[['مثبت / منفی', base.pos, base.neg], ['صف خرید / صف فروش', base.qb, base.qs]].map(([k, a, b]) => (
            <div key={k} className="bg-surface px-3 py-2.5 shadow-[0_0_0_1px_rgb(var(--line))]"><span className="block truncate text-xs text-muted">{k}</span>
              <div className="mt-1 flex items-center gap-2"><b className="num whitespace-nowrap text-base"><span className="text-up">{fa(a)}</span> <span className="text-muted">/</span> <span className="text-down">{fa(b)}</span></b>
                <span className="flex h-1 min-w-6 flex-1 overflow-hidden rounded-full bg-down" dir="ltr"><i className="h-full bg-up" style={{ width: `${a / (a + b) * 100}%` }} /></span></div>
            </div>
          ))}
        </div>
      </section>

    </div>

      {/* below: market summary and industries money flow side by side */}
      <div className="mt-3">

        <Card title="جریان پول حقیقی صنایع" aside={
          <Segment value={flow} onChange={(k) => setFlow(k)} items={[['in', 'ورود'], ['out', 'خروج']]} />}>
          <div className="-mt-1 mb-2 text-[11px] text-muted">برآیند: <b className={`num ${netIn >= 0 ? 'text-up' : 'text-down'}`}>{netIn >= 0 ? 'ورود' : 'خروج'} {short(Math.abs(netIn))}</b></div>
          <div className="min-h-0 flex-1 space-y-1 overflow-hidden">
            {inds.map(([name, v], i) => (
              <motion.button key={name} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .03 }} onClick={() => openInd(name)}
                className="block w-full rounded-lg px-1.5 py-1 text-right hover:bg-surface2">
                <div className="flex items-center justify-between gap-2 text-xs"><span className="truncate">{name}</span><b className={`num shrink-0 ${v >= 0 ? 'text-up' : 'text-down'}`}>{short(Math.abs(v))}</b></div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface2"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.abs(v) / maxFlow * 100}%` }} transition={{ duration: .6, delay: i * .03 }} className={`ml-auto h-full rounded-full ${v >= 0 ? 'bg-up' : 'bg-down'}`} /></div>
              </motion.button>
            ))}
          </div>
          <button onClick={() => openInd(inds[0][0])} className="mt-2 flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2 text-xs text-brand-light transition-colors hover:border-brand/50 hover:bg-brand/5">
            مشاهده همه صنایع <Ico k="list" s={13} />
          </button>
        </Card>
      </div>

      <Modal side bare visible open={cm} onClose={() => setCm(false)} title={`نظرات ${INDEX[sel].name}`}>
        <div className="scroll-y relative min-h-0 flex-1">{cm && <Opinions sym={{ s: INDEX[sel].name, n: INDEX[sel].name, p: 3000000, c: 0.8 }} />}</div>
      </Modal>
      <Modal side bare visible open={tech} onClose={() => setTech(false)} title={`تکنیکال ${INDEX[sel].name}`}>
        <div className="min-h-0 flex-1 p-4" data-chart><div className="h-full overflow-hidden rounded-2xl border border-line">{tech && <TVChart sym={{ s: INDEX[sel].name, n: INDEX[sel].name, p: 3000000, c: 0.8 }} dark={document.documentElement.classList.contains('dark')} technical />}</div></div>
      </Modal>
      <Modal side open={help} onClose={() => setHelp(false)} title="نمایش روند تقاضای خرید و فروش"
        actions={<button onClick={() => setHelp(false)} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white">فهمیدم</button>}>
        <p className="mb-4 text-sm leading-7 text-muted">در نمودار شاخص کل هم‌وزن می‌توانید تغییر روند تقاضای خرید و فروش را هم ببینید. این روند با دایره‌های رنگی روی نمودار رسم می‌شود:</p>
        <div className="space-y-2.5">{DEMAND.map(([c, t]) => <div key={t} className="flex items-center gap-3 text-sm"><i className="h-4 w-4 rounded-full ring-2 ring-surface" style={{ background: c }} />{t}</div>)}</div>
      </Modal>
    </div>
  )
}
