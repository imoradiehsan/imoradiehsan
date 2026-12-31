import { ChartTip } from './Tooltip'
import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import { Chat, Graph, Activity, InfoCircle } from 'react-iconly'
import { fa, SYMBOLS } from '../data/market'
import { toast } from './Toast'
import { MarketStatus } from './Home'
import { Modal } from './SitePanel'
import Opinions from './Social'
import TVChart from './TVChart'

// one drawer for index/industry comments and technical chart
function IndexSheet({ v, close }) {
  const dark = document.documentElement.classList.contains('dark')
  return (
    <Modal side open={!!v} onClose={close} title={v ? (v.kind === 'tech' ? 'تکنیکال ' : 'نظرات ') + v.name : ''}>
      {v && (v.kind === 'tech'
        ? <div className="h-[70vh]"><TVChart sym={{ s: v.name, n: v.name, p: v.p || 1000 }} dark={dark} technical /></div>
        : <Opinions key={v.name} sym={{ s: v.name, n: v.name, p: v.p || 1000, c: 0 }} />)}
    </Modal>
  )
}

const ic = (I, s = 18) => <I set="light" size={s} primaryColor="currentColor" />
const big = (n) => (Math.abs(n) >= 1e12 ? fa(n / 1e12, 1) + ' T' : Math.abs(n) >= 1e9 ? fa(n / 1e9, 1) + ' B' : fa(n / 1e6, 1) + ' M')

// deterministic intraday series: opening gap then a gentle drift (08:30 → 12:30)
export function series(base, gap, seed) {
  let v = base, r = seed
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  return Array.from({ length: 49 }, (_, i) => {
    const m = 8 * 60 + 30 + i * 5
    if (i === 1) v = base * (1 + gap)
    else if (i > 1) v += (rnd() - .5) * base * .0012 - (i < 14 ? base * .0002 : -base * .00005)
    return { t: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, v: Math.round(v) }
  })
}
export const INDEX = {
  bourse: { t: 'بورس', name: 'شاخص کل بورس', base: 8591499, gap: .0114, seed: 7, pos: 394, neg: 93, qb: 232, qs: 25, n: 941886, vol: 53.61e9, val: 268199e9, fund: 395682e9, all: 663881e9 },
  fara: { t: 'فرابورس', name: 'شاخص کل فرابورس', base: 118240, gap: .0081, seed: 13, pos: 211, neg: 74, qb: 96, qs: 18, n: 412310, vol: 21.4e9, val: 96410e9, fund: 120330e9, all: 216740e9 },
  eq: { t: 'هم‌وزن', name: 'شاخص کل هم‌وزن', base: 2580955, gap: .0142, seed: 21, eq: true },
}
export const INDUSTRIES = [
  ['محصولات شیمیایی', 5.8e12], ['فلزات اساسی', 8.9e12], ['بانکها و موسسات اعتباری', -999.7e9], ['فرآورده های نفتی، کک و سوخت هسته ای', 1.2e12],
  ['خودرو و ساخت قطعات', -581.6e9], ['سرمایه گذاریها', 1.1e12], ['استخراج کانه های فلزی', 2.7e12], ['سیمان، آهک و گچ', -946.4e9],
  ['انبوه سازی، املاک و مستغلات', 1.3e12], ['مواد و محصولات دارویی', -3.5e12], ['زراعت و خدمات وابسته', 311.8e9], ['لاستیک و پلاستیک', 168.6e9],
  ['ماشین آلات و تجهیزات', 552.9e9], ['قند و شکر', 286.9e9], ['عرضه برق، گاز، بخار و آب گرم', 1.6e12], ['بیمه و صندوق بازنشستگی', -134.9e9],
  ['کاشی و سرامیک', -197e9], ['حمل و نقل، انبارداری و ارتباطات', 57.6e9], ['رایانه و فعالیتهای وابسته به آن', 944e9], ['سایر واسطه‌گری‌های مالی', 698.7e9],
]

function IndexChart({ data, up, eq }) {
  const col = up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  const vs = data.map((d) => d.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * .08
  return (
    <div className="h-56" dir="ltr">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
          <defs><linearGradient id="ix-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={col} stopOpacity=".35" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
          <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="t" interval={9} padding={{ left: 14 }} tick={{ fill: 'rgb(var(--muted))', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis orientation="right" domain={[lo - pad, hi + pad]} width={74} tick={{ fill: 'rgb(var(--muted))', fontSize: 10 }} tickFormatter={(v) => fa(Math.round(v))} tickLine={false} axisLine={false} />
          <ReferenceLine y={data[0].v} stroke="rgb(var(--muted))" strokeDasharray="4 4" strokeOpacity=".5" />
          <Tooltip cursor={{ stroke: 'rgb(var(--muted))', strokeDasharray: '3 3' }} content={<ChartTip title={(d, l) => fa(l)} rows={(d) => [['شاخص', fa(d.v), col]]} />} />
          <Area type="monotone" dataKey="v" stroke={col} strokeWidth={2} fill="url(#ix-g)" dot={eq ? { r: 2, fill: '#F5B800', stroke: 'none' } : false} activeDot={{ r: 4 }} isAnimationActive animationDuration={900} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function Overview({ k }) {
  const x = INDEX[k]
  const data = useMemo(() => series(x.base, x.gap, x.seed), [k])
  const last = data.at(-1).v, chg = last - data[0].v, pct = chg / data[0].v * 100, up = chg >= 0
  const [sheet, setSheet] = useState(null)
  const row = (label, v, cls = '') => <div className="flex items-center justify-between py-1"><span className="text-muted">{label}</span><b className={`num ${cls}`}>{v}</b></div>
  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center justify-between text-xs text-muted">
        <MarketStatus />
        <span className="num" dir="ltr">۱۴۰۵/۰۹/۰۴ · ۱۷:۵۹</span>
      </div>
      <div className="text-center">
        <div className="text-xs text-muted">{x.name}</div>
        <div className="num mt-1 text-3xl font-black">{fa(last)}</div>
        <div className={`num mt-1 inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-sm font-bold ${up ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`} dir="ltr">{up ? '▲' : '▼'} {fa(Math.abs(chg))} ({fa(Math.abs(pct), 2)}٪)</div>
      </div>
      {x.eq ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-400">
          {ic(InfoCircle, 16)}در ۵ دقیقه اخیر تغییری در روند عرضه و تقاضا مشاهده نشده
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-line bg-surface2/30 px-3 py-2">{row('نمادهای مثبت', fa(x.pos), 'text-up')}{row('نمادهای منفی', fa(x.neg), 'text-down')}</div>
            <div className="rounded-xl border border-line bg-surface2/30 px-3 py-2">{row('صف خرید', fa(x.qb), 'text-up')}{row('صف فروش', fa(x.qs), 'text-down')}</div>
          </div>
          <div className="rounded-xl border border-line bg-surface2/30 px-3 py-2 text-xs">
            {row('تعداد معاملات', fa(x.n))}{row('حجم معاملات', big(x.vol))}{row('ارزش معاملات', big(x.val))}
            <div className="my-1 border-t border-line" />
            {row('ارزش معاملات صندوق‌ها', big(x.fund))}{row('ارزش سهام + صندوق', big(x.all))}
          </div>
        </>
      )}
      <div className="rounded-2xl border border-line bg-surface2/20 p-2"><IndexChart data={data} up={up} eq={x.eq} /></div>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => setSheet({ kind: 'op', name: x.name, p: Math.round(last) })} className="btn !h-10 justify-center">{ic(Chat, 16)}نظرات</button>
        <button onClick={() => setSheet({ kind: 'tech', name: x.name, p: Math.round(last) })} className="btn !h-10 justify-center">{ic(Activity, 16)}تکنیکال</button>
      </div>
      <IndexSheet v={sheet} close={() => setSheet(null)} />
    </div>
  )
}

function Industries({ setSym }) {
  const [sheet, setSheet] = useState(null)
  const [sort, setSort] = useState('in')
  const list = useMemo(() => [...INDUSTRIES].sort((a, b) => (sort === 'in' ? b[1] - a[1] : a[1] - b[1])), [sort])
  const open = (name) => {
    const x = SYMBOLS.find((s) => name.includes(s.ind) || s.ind.includes(name.split('،')[0].split(' ')[0]))
    if (x) setSym(x); else toast('نمادی از این صنعت در فهرست نمونه نیست', 'info')
  }
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between px-1 text-xs text-muted">
        <span>{fa(list.length)} صنعت</span>
        <div className="seg !h-7 shrink-0">{[['in', 'ورود'], ['out', 'خروج']].map(([k, t]) => (
          <button key={k} onClick={() => setSort(k)} className="seg-item !px-2.5 whitespace-nowrap">
            {sort === k && <motion.span layoutId="ind-sort" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${sort === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>
        ))}</div>
      </div>
      <div className="space-y-2">
        {list.map(([name, flow], i) => {
          const inflow = flow >= 0
          return (
            <motion.div key={name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * .025 }}
              onClick={() => open(name)} className="group flex cursor-pointer items-center gap-2 rounded-2xl border border-line bg-surface2/25 dark:bg-card p-3 transition-colors hover:border-brand/40">
              <div className="min-w-0 flex-1">
                <b className="block truncate text-sm">{name}</b>
                <span className="text-[11px] text-muted">{inflow ? 'ورود' : 'خروج'} پول حقیقی: <b className={`num ${inflow ? 'text-up' : 'text-down'}`} dir="ltr">{big(Math.abs(flow))}</b></span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); setSheet({ kind: 'op', name: 'صنعت ' + name }) }} title="نظرات" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{ic(Chat, 16)}</button>
              <button onClick={(e) => { e.stopPropagation(); open(name) }} title="نمودار" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{ic(Graph, 16)}</button>
            </motion.div>
          )
        })}
      </div>
      <IndexSheet v={sheet} close={() => setSheet(null)} />
    </div>
  )
}

export default function Indices({ setSym }) {
  const [tab, setTab] = useState('bourse')
  const TABS = [['bourse', 'بورس'], ['fara', 'فرابورس'], ['eq', 'هم‌وزن'], ['ind', 'صنایع']]
  return (
    <div className="flex h-full flex-col">
      <div className="grid shrink-0 grid-cols-4 border-b border-line">
        {TABS.map(([k, t]) => (
          <button key={k} onClick={() => setTab(k)} className={`relative py-2.5 text-sm ${tab === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>
            {t}{tab === k && <motion.span layoutId="ix-tab" className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-brand-light" />}
          </button>
        ))}
      </div>
      <div className="scroll-y min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, transition: { duration: .06 } }} transition={{ duration: .18 }}>
            {tab === 'ind' ? <Industries setSym={setSym} /> : <Overview k={tab} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
