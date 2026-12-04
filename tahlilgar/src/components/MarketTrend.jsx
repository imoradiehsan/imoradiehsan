import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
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
  const [day, setDay] = useState(0)
  const data = useMemo(() => session(11 + day * 7), [day])
  const days = ['۱۴۰۵/۰۹/۱۱', '۱۴۰۵/۰۹/۱۰', '۱۴۰۵/۰۹/۰۹', '۱۴۰۵/۰۹/۰۸']
  const g = <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" />
  const x = <XAxis dataKey="t" minTickGap={46} tickFormatter={faD} {...axis} />
  const NAMES = { dem: 'تقاضا', sup: 'عرضه', pos: 'مثبت', neg: 'منفی', eb: 'هیجان خرید', es: 'هیجان فروش', val: 'ارزش' }
  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden p-4">
      <div className="flex shrink-0 items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-muted"><i className="h-2 w-2 rounded-full bg-down" />بازار بسته · <span className="num" dir="ltr">{days[day]} - ۱۲:۳۰:۱۸</span></span>
        <div className="flex items-center gap-1">
          <span className="ml-1 flex items-center gap-1 text-muted">{<TimeCircle set="light" size={15} primaryColor="currentColor" />}سابقه</span>
          <div className="seg !h-8">{days.map((d, i) => (
            <button key={d} onClick={() => { setDay(i); i && toast(`روند بازار ${d}`, 'info') }} className="seg-item !px-2.5">
              {day === i && <motion.span layoutId="mt-day" className="absolute inset-0 rounded-[10px] bg-brand/15 ring-1 ring-brand/50" />}
              <span className={`num relative ${day === i ? 'font-bold text-brand-light' : ''}`}>{i ? d.slice(5) : 'امروز'}</span>
            </button>
          ))}</div>
        </div>
      </div>
      <div key={day} className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-3">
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
