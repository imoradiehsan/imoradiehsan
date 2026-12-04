import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import { fa, SYMBOLS } from '../data/market'
import { series, INDEX, INDUSTRIES } from './Indices'
import { toast } from './Toast'
import { Modal } from './SitePanel'
import { RAW } from './MarketMap'
import CloseIcon from './CloseIcon'
import Opinions from './Social'
import TVChart from './TVChart'
import MarketTrend from './MarketTrend'

const big = (n) => (Math.abs(n) >= 1e12 ? fa(n / 1e12, 1) + ' همت' : Math.abs(n) >= 1e9 ? fa(n / 1e9, 0) + ' میلیارد' : fa(n / 1e6, 1) + ' م')
const KEYS = ['bourse', 'fara', 'eq']
// symbols of an industry for the drawer (sample data, deterministic per industry)
// sample symbols per industry (RAW from the market map, plus lists for industries it doesn't cover)
const EXTRA = {
  'برق': ['بمپنا', 'بفجر', 'بکهنوج', 'بزاگرس', 'بجهرم'], 'زراعت': ['زماهان', 'زکشت', 'زقیام', 'زشریف', 'زملارد'],
  'لاستیک': ['پکرمان', 'پاسا', 'پتایر', 'پکویر', 'پدرخش'], 'ماشین': ['تکنو', 'خعمرا', 'تپمپی', 'فنوال', 'لکما'],
  'انبوه': ['ثشاهد', 'ثباغ', 'ثاخت', 'ثمسکن', 'وساخت'], 'کاشی': ['کساوه', 'کحافظ', 'کپارس', 'کلوند', 'کسعدی', 'کترام', 'کپرسپولیس', 'کصدف', 'کارام', 'کهرام'],
  'سایر واسطه': ['وکغدیر', 'ولساپا', 'ولصنم', 'ونیکی'], 'شیمیایی': ['فارس', 'پارسان', 'تاپیکو', 'نوری', 'شپدیس', 'پارس', 'جم', 'پاکشو', 'شیراز', 'بوعلی', 'جم پیلن', 'خراسان', 'شیران', 'شخارک', 'شاراک', 'کرماشا', 'قرن', 'پترول', 'شاملا', 'شفن'],
}
function industrySymbols(name) {
  const words = name.split(/[،\s]+/).filter((w) => w.length > 2)
  const ek = Object.keys(EXTRA).find((k) => name.includes(k))
  const rk = Object.keys(RAW).find((k) => words.some((w) => k.includes(w.replace(/ها$/, '')) || w.includes(k.split(/[‌\s]/)[0])))
  const codes = ek ? EXTRA[ek] : rk ? [...new Set(RAW[rk])] : words[0] ? [words[0].slice(0, 3) + 'ا', words[0].slice(0, 3) + 'ن', words[0].slice(0, 2) + 'س'] : []
  let r = name.length * 97; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  return codes.map((s, i) => {
    const real = SYMBOLS.find((y) => y.s === s), last = real ? real.p : Math.round(2000 + R() * 90000), lc = real ? real.c : +((R() - .25) * 6).toFixed(2)
    const close = Math.round(last * (1 - R() * .015)), cc = +(lc - R() * .8).toFixed(2)
    return { s, real, last, lc, close, cc, key: i < 3 || R() > .6 }
  })
}
const MODES = { list: 'نمادهای', comments: 'نظرات شاخص', trend: 'روند شاخص', tech: 'شاخص' }
function IndustryDrawer({ view, close, pick }) {
  const name = view?.name, mode = view?.mode || 'list'
  const rows = useMemo(() => (name ? industrySymbols(name) : []), [name])
  const pseudo = useMemo(() => name && { s: name, n: 'شاخص ' + name, p: 400000 + (name.length * 37919) % 500000, c: 1.2 }, [name])
  const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  const pc = (v) => <span className={`num text-[11px] ${v >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">({v >= 0 ? '' : '−'}{fa(Math.abs(v), 2)}٪)</span>
  return (
    <AnimatePresence>{name && <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" />
      <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        data-overlay className={`fixed inset-y-0 left-0 z-50 flex w-full flex-col border-r border-line bg-surface shadow-2xl ${mode === 'trend' || mode === 'tech' ? 'max-w-5xl' : 'max-w-lg'}`}>
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4"><b className="truncate">{MODES[mode]} {name}</b>
          <button onClick={close} aria-label="بستن" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2"><CloseIcon /></button></div>
        {mode === 'comments' ? <div className="scroll-y min-h-0 flex-1"><Opinions key={name} sym={pseudo} /></div>
        : mode === 'trend' ? <div className="min-h-0 flex-1"><MarketTrend key={name} /></div>
        : mode === 'tech' ? <div className="min-h-0 flex-1" data-chart><TVChart key={name} sym={pseudo} dark={dark} technical /></div>
        : <>
        <div className="grid shrink-0 grid-cols-[1fr_110px_110px_64px] gap-2 border-b border-line bg-surface2 px-4 py-2 text-[11px] text-muted">
          <span>نماد</span><span className="text-center">آخرین قیمت</span><span className="text-center">قیمت پایانی</span><span className="text-center leading-4">تاثیرگذار در شاخص</span>
        </div>
        <div className="scroll-y min-h-0 flex-1">
          {rows.map((x, i) => (
            <motion.button key={x.s} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * .02 }}
              onClick={() => (x.real ? pick(x.real) : toast(`صفحه نماد ${x.s} در داده نمونه نیست`, 'info'))}
              className="grid w-full grid-cols-[1fr_110px_110px_64px] items-center gap-2 border-b border-line/60 px-4 py-2.5 text-right text-sm transition-colors hover:bg-surface2/50">
              <span className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-sm ${x.lc >= 0 ? 'bg-up' : 'bg-down'}`} /><b>{x.s}</b></span>
              <span className="num text-center"><b className="block text-xs">{fa(x.last)}</b>{pc(x.lc)}</span>
              <span className="num text-center"><b className="block text-xs">{fa(x.close)}</b>{pc(x.cc)}</span>
              <span className="text-center text-brand-light">{x.key ? '★' : ''}</span>
            </motion.button>
          ))}
        </div>
        </>}
      </motion.aside>
    </>}</AnimatePresence>
  )
}
// equal-weight index: each sampled point carries a demand-trend class (strong buy → strong sell)
const DEMAND = [['#22C55E', 'تقاضای بسیار زیاد خرید'], ['#1F7A4C', 'تقاضای نسبتاً زیاد خرید'], ['#F5B800', 'بدون تغییر روند'], ['#7A2E46', 'تقاضای نسبتاً زیاد فروش'], ['#EF3E4A', 'تقاضای بسیار زیاد فروش']]
const demandOf = (d, i) => { if (!i) return 2; const prev = d[Math.max(0, i - 2)].v, ch = (d[i].v - prev) / prev * 1000; return ch > 1.6 ? 0 : ch > .5 ? 1 : ch < -1.6 ? 4 : ch < -.5 ? 3 : 2 }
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

export default function IndicesDash({ setSym }) {
  const [sel, setSel] = useState('bourse'), [range, setRange] = useState('d'), [flow, setFlow] = useState('in'), [help, setHelp] = useState(false), [ind, setInd] = useState(null)
  const stats = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, stat(k)])), [])
  const data = useMemo(() => rangeSeries(sel, range), [sel, range])
  const x = INDEX[sel.eq ? 'bourse' : sel] || INDEX.bourse, base = INDEX[sel].eq ? INDEX.bourse : INDEX[sel]
  const up = data.at(-1).v >= data[0].v, col = up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  const vs = data.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * .1
  const breadth = base.pos / (base.pos + base.neg) * 100
  const inds = useMemo(() => [...INDUSTRIES].sort((a, b) => (flow === 'in' ? b[1] - a[1] : a[1] - b[1])).slice(0, 8), [flow])
  const maxFlow = Math.max(...INDUSTRIES.map((i) => Math.abs(i[1])))
  const netIn = INDUSTRIES.reduce((a, i) => a + i[1], 0)
  const openInd = (name, mode = 'list') => setInd({ name, mode })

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
              {sel === 'eq' && <button onClick={() => setHelp(true)} className="flex items-center gap-1.5 rounded-lg bg-amber-400/10 px-2 py-0.5 text-[11px] text-amber-400 hover:bg-amber-400/20">
                در ۵ دقیقه اخیر تغییری در روند عرضه و تقاضا مشاهده نشده
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 17h.01" /></svg>
              </button>}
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
                    <Area type="monotone" dataKey="v" stroke={col} strokeWidth={2} fill="url(#mt-g)" dot={sel === 'eq' && range === 'd' ? ({ cx, cy, index }) => { const c = demandOf(data, index); return c == null ? <g key={index} /> : <circle key={index} cx={cx} cy={cy} r={3} fill={DEMAND[c][0]} stroke="rgb(var(--surface))" strokeWidth={1} /> } : false} activeDot={{ r: 4 }} animationDuration={700} />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            </AnimatePresence>
          </div>
          {/* breadth + activity strip (per selected index; equal-weight has no breadth of its own) */}
          <div className="mt-3 flex items-stretch gap-4 border-t border-line pt-3 text-xs">
            {!INDEX[sel].eq ? <>
              <div className="min-w-0 flex-[2]">
                <div className="mb-1.5 flex justify-between"><span className="text-up">نمادهای مثبت <b className="num">{fa(base.pos)}</b></span><span className="text-down">نمادهای منفی <b className="num">{fa(base.neg)}</b></span></div>
                <div className="flex h-2 overflow-hidden rounded-full bg-down/70"><motion.div key={sel} initial={{ width: 0 }} animate={{ width: `${breadth}%` }} transition={{ duration: .8 }} className="h-full bg-up" /></div>
                <div className="mt-1.5 flex justify-between text-[11px] text-muted"><span>صف خرید <b className="num text-up">{fa(base.qb)}</b></span><span>صف فروش <b className="num text-down">{fa(base.qs)}</b></span></div>
              </div>
              <div className="flex-1"><div className="text-muted">تعداد معاملات</div><b className="num mt-1 block text-sm">{fa(base.n)}</b><div className="mt-0.5 text-[11px] text-muted">حجم {big(base.vol)}</div></div>
              <div className="flex-1"><div className="text-muted">ارزش معاملات</div><b className="num mt-1 block text-sm">{big(base.val)}</b><div className="mt-0.5 text-[11px] text-muted">فقط صندوق‌ها {big(base.fund)}</div></div>
              <div className="flex-1"><div className="text-muted">سهام + صندوق</div><b className="num mt-1 block text-sm">{big(base.all)}</b></div>
            </> : (
              <div className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted">
                {DEMAND.map(([c, t]) => <span key={t} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{t}</span>)}
              </div>
            )}
            <div className="flex shrink-0 flex-col justify-center gap-1.5">
              <button onClick={() => toast(`نظرات ${INDEX[sel].name} به‌زودی`, 'info')} className="btn !h-7 justify-center">نظرات</button>
              <button onClick={() => toast(`تحلیل تکنیکال ${INDEX[sel].name} به‌زودی`, 'info')} className="btn !h-7 justify-center">تکنیکال</button>
            </div>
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
                <motion.div key={name} layout role="button" tabIndex={0} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * .03 }}
                  onClick={() => openInd(name)} onKeyDown={(e) => e.key === 'Enter' && openInd(name)} className="group cursor-pointer rounded-lg px-1.5 py-1 text-right hover:bg-surface2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate group-hover:text-brand-light">{name}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="flex items-center opacity-60 transition-opacity group-hover:opacity-100">
                        {[['comments', 'نظرات', <path key="c" d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />], ['trend', 'روند شاخص', <path key="t" d="M3 17l6-6 4 4 8-8M15 7h6v6" />], ['tech', 'نمودار تکنیکال', <path key="k" d="M6 4v16M6 8h-2v6h2M12 4v16M12 6h-2v8h2M18 4v16M18 10h-2v6h2" />]].map(([m, t, d]) => (
                          <button key={m} title={t} onClick={(e) => { e.stopPropagation(); openInd(name, m) }} className="grid h-6 w-6 place-items-center rounded-md text-muted hover:bg-brand/15 hover:text-brand-light">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
                          </button>
                        ))}
                      </span>
                      <b className={`num ${v >= 0 ? 'text-up' : 'text-down'}`}>{big(Math.abs(v))}</b>
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface2"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.abs(v) / maxFlow * 100}%` }} transition={{ duration: .6, delay: i * .03 }} className={`mr-0 ml-auto h-full rounded-full ${v >= 0 ? 'bg-up' : 'bg-down'}`} /></div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <Modal open={help} onClose={() => setHelp(false)} title="نمایش روند تقاضای خرید و فروش"
        actions={<button onClick={() => setHelp(false)} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white">فهمیدم</button>}>
        <p className="mb-4 text-sm leading-7 text-muted">در نمودار شاخص کل هم‌وزن می‌توانید تغییر روند تقاضای خرید و فروش را هم ببینید. این روند با دایره‌های رنگی روی نمودار رسم می‌شود:</p>
        <div className="space-y-2.5">{DEMAND.map(([c, t]) => <div key={t} className="flex items-center gap-3 text-sm"><i className="h-4 w-4 rounded-full ring-2 ring-surface" style={{ background: c }} />{t}</div>)}</div>
      </Modal>
      <IndustryDrawer view={ind} close={() => setInd(null)} pick={(x) => { setInd(null); setSym(x) }} />
    </div>
  )
}
