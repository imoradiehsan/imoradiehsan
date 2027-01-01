import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, Setting } from 'react-iconly'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip } from 'recharts'
import { fa } from '../data/market'
import { useSession } from '../data/session'
import { Dropdown, Modal } from './SitePanel'
import { useSort, SortHead } from './sort'
import { toast } from './Toast'
import { squarify } from './MarketMap'
import { ChartTip } from './Tooltip'
import Opinions from './Social'
import { ARTICLES, ArticleBody } from './Learn'

/* ---------- shared selection: right panel picks, left panel shows ---------- */
let st = { sec: 'map', strat: 0, art: 0 }; const subs = new Set()
export const setOpt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useOpt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)

/* ---------- option subscription (separate from the main plans) ---------- */
const subKey = 'optUntil'; const planSubs = new Set()
const readUntil = () => +(localStorage.getItem(subKey) || 0)
const usePlan = () => {
  const until = useSyncExternalStore((f) => (planSubs.add(f), () => planSubs.delete(f)), readUntil)
  return { active: until > Date.now(), until, trialUsed: !!localStorage.getItem('optTrial') }
}
const startTrial = () => {
  localStorage.setItem(subKey, String(Date.now() + 5 * 864e5)); localStorage.setItem('optTrial', '1')
  planSubs.forEach((f) => f()); toast('اشتراک رایگان آپشن فعال شد')
}
const jDate = (t) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(t)
const buy = () => window.dispatchEvent(new CustomEvent('open-feature', { detail: 'sub' }))

/* ---------- sample data ---------- */
const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
const hash = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7)
export const UNDER = [
  ['اتکاسا', 'تکاس', 9240], ['اخابر', 'خابر', 2653], ['اطلس', 'اطلس', 271700], ['امتیاز', 'متاز', 18340], ['اهرم', 'هرم', 138850],
  ['بساما', 'بساما', 14200], ['تابان', 'تابا', 11820], ['تاپیکو', 'تاپی', 15260], ['تاصیکو', 'تاص', 44370], ['توان', 'توان', 20750],
  ['جوانه کوچک', 'جوان', 10460], ['خبهمن', 'خبهم', 1876], ['خساپا', 'خسپا', 893], ['خودرو', 'خود', 1164], ['دارونو', 'دارو', 12680],
  ['دزاگرس', 'زاگ', 9870], ['دوایکس', 'دوای', 13410], ['ذوب', 'ذوب', 905], ['سامان', 'سامان', 18310], ['شپنا', 'شنا', 17760],
  ['شستا', 'شستا', 1342], ['طعام', 'طعام', 11050], ['فرابورس', 'فراب', 24380], ['فزر', 'فزر', 356700], ['فملی', 'ملی', 9120],
  ['فنقره', 'فنقره', 38220], ['فولاد', 'فلا', 6390], ['فیروزه', 'فیرو', 20150], ['کاریس', 'کاری', 24960], ['موج', 'موج', 175600],
  ['وبصادر', 'صادر', 1052], ['وبملت', 'ملت', 2124], ['وتجارت', 'جار', 1398], ['هم تراز', 'تراز', 21640],
]
const EXP = [[12, '۱۴۰۵/۱۰/۲۳'], [40, '۱۴۰۵/۱۱/۲۱'], [75, '۱۴۰۵/۱۲/۲۶']]
const stepOf = (p) => { const e = 10 ** Math.floor(Math.log10(p)); const r = p / e; return (r < 2 ? .1 : r < 5 ? .2 : .5) * e }

// every contract of one underlying, expiry and side
function contracts(u, ei, side) {
  const [name, code, P] = UNDER.find((x) => x[0] === u) || UNDER[19]
  const [days, date] = EXP[ei], r = rnd(hash(u + ei + side)), step = stepOf(P)
  const k0 = Math.round((P * .45) / step) * step, out = []
  for (let i = 0; i < 16; i++) {
    const K = k0 + i * step; if (K > P * 1.6) break
    const intr = side === 'c' ? Math.max(P - K, 0) : Math.max(K - P, 0)
    const tv = P * (.012 + .0006 * days) * Math.exp(-(((K - P) / P) ** 2) * 6) + P * .003
    const prem = Math.max(1, Math.round(intr + tv * (.8 + r() * .4)))
    const be = side === 'c' ? K + prem : K - prem
    const ch = () => (r() - .3) * 24
    out.push({
      sym: `${side === 'c' ? 'ض' : 'ط'}${code}${1000 + ei * 100 + 300 + i}`, name, code, P, K, days, date, side, prem,
      itm: intr > 0, be, beP: (be / P - 1) * 100, lev: Math.max(1, Math.round(P / prem)),
      vol: Math.round(r() ** 3 * 120000), last: Math.round(prem * (1 + (r() - .5) * .06)), lastP: ch(), close: prem, closeP: ch(),
      oi: Math.round(30000 + r() * 500000), bidV: Math.round(r() ** 2 * 200), bid: Math.round(prem * (.97 + r() * .02)), bidP: ch(),
      ask: Math.round(prem * (1.01 + r() * .03)), askP: ch(), askV: Math.round(r() ** 2 * 200), kP: (K / P - 1) * 100,
    })
  }
  return out
}
const ALL = (() => { const a = []; UNDER.forEach(([u]) => EXP.forEach((_, ei) => a.push(...contracts(u, ei, 'c'), ...contracts(u, ei, 'p')))); return a })()

/* ---------- small building blocks ---------- */
const card = 'rounded-2xl border border-line bg-surface2/25 dark:bg-card'
const Pct = ({ v, d = 2 }) => <span className={`num block text-[11px] ${v >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{v >= 0 ? '' : '-'}{fa(Math.abs(v), d)}٪</span>
const Cell = ({ v, p, d }) => <><span className="num block">{fa(v)}</span>{p !== undefined && <Pct v={p} d={d} />}</>
const I = (d, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
const ICO = {
  map: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  chain: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  forall: 'M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7 14.5 10.5 10M17 14.5 13.5 10M8.5 18.5h7',
  chat: 'M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5zM8.5 8.5h7M8.5 11.5h4',
  learn: 'M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5v13c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5zM12 6v13',
}
export const SECS = [
  ['map', 'نقشه بازار آپشن', 'نقشه بازار تمامی نمادهای آپشن', 'bg-up/15 text-up', true],
  ['chain', 'زنجیره آپشن', 'زنجیره آپشن‌های یک نماد', 'bg-down/15 text-down', true],
  ['forall', 'آپشن برای همه', 'به سادگی و هوشمند آپشن معامله کنید', 'bg-violet-400/15 text-violet-400'],
  ['chat', 'گفتگوی آپشن', 'تبادل نظرات کاربران درباره بازار آپشن', 'bg-amber-400/15 text-amber-400'],
  ['learn', 'آموزش آپشن', 'آموزش استراتژی‌های بخش آپشن برای همه', 'bg-sky-400/15 text-sky-400'],
]
const SI = {
  married: 'M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v7a2 2 0 0 1-4 0',
  longput: 'M3 5l5 5 4-3 8 8M15 15h5v-5',
  longcall: 'M3 19l5-5 4 3 8-8M15 9h5v5',
  last: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  covered: 'M5 7l6 10M11 7 5 17M14 17c0-2.5 6-3 6-6a2.5 2.5 0 0 0-5-.5M14 17h6',
  straddle: 'M3 17h18M7 17l5-8 5 8M12 9V5',
}
export const STRATS = [
  { k: 'married', t: 'بیمه سهام', en: 'Married Put', c: 'bg-brand/15 text-brand-light', side: 'p' },
  { k: 'longput', t: 'کسب سود در بازار نزولی', en: 'Long Put', c: 'bg-down/15 text-down', side: 'p' },
  { k: 'longcall', t: 'خرید نسیه سهام', en: 'Long Call', c: 'bg-up/15 text-up', side: 'c' },
  { k: 'last', t: 'کسب سود لحظه آخری', en: '', c: 'bg-amber-400/15 text-amber-400', side: 'c' },
  { k: 'covered', t: 'سود مضاعف از سهامداری', en: 'Covered Call', c: 'bg-cyan-400/15 text-cyan-400', side: 'c' },
  { k: 'straddle', t: 'کسب سود اهرمی در بازار پر نوسان', en: 'Long Straddle & Strangle', c: 'bg-violet-400/15 text-violet-400' },
]
const OPT_ARTS = ARTICLES.filter((a) => a.cat === 'option').slice().reverse()

function Row({ on, onClick, ico, tile, t, d, locked }) {
  return (
    <button onClick={onClick} className={`${card} flex w-full items-center gap-3 p-3 text-right transition-colors ${on ? '!border-brand/60 !bg-brand/10' : 'hover:border-brand/40'}`}>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tile}`}>{ico}</span>
      <span className="min-w-0 flex-1"><b className="block truncate text-sm">{t}</b>{d && <span className="mt-0.5 block truncate text-[11px] text-muted">{d}</span>}</span>
      {locked && <span title="نیازمند اشتراک آپشن" className="rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">اشتراک</span>}
      <ChevronLeft set="light" size={16} primaryColor="currentColor" />
    </button>
  )
}

/* ---------- right panel ---------- */
export function OptionSide({ push }) {
  const o = useOpt(), plan = usePlan(), s = useSession()
  const pick = (k, t) => {
    setOpt({ sec: k })
    if (k === 'forall') push({ k: 'optList', c: 'forall', title: t })
    if (k === 'learn') push({ k: 'optList', c: 'learn', title: t })
  }
  const left = Math.max(0, Math.ceil((plan.until - Date.now()) / 864e5))
  return (
    <div className="scroll-y h-full space-y-2 p-3">
      {s.guest ? null : plan.active ? (
        <div className="flex items-center gap-2 rounded-2xl border border-up/40 bg-up/10 p-3 text-xs">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-up/20 text-up">{I('M5 12.5l4.5 4.5L19 7', 18)}</span>
          <span className="min-w-0 flex-1 leading-6">اشتراک مخصوص آپشن فعال تا <b className="num">{jDate(plan.until)}</b> <span className="num text-muted">({fa(left)} روز)</span></span>
        </div>
      ) : (
        <div className="rounded-2xl border border-brand/40 bg-brand/10 p-3">
          <p className="text-xs leading-6">برای استفاده کامل از قابلیت‌های آپشن نیاز به تهیه <b>اشتراک مخصوص آپشن</b> است.</p>
          <div className="mt-2.5 flex gap-2">
            <button onClick={buy} className="h-9 flex-1 rounded-xl bg-brand text-xs font-bold text-white hover:bg-brand-dark">خرید اشتراک آپشن</button>
            {!plan.trialUsed && <button onClick={startTrial} className="h-9 flex-1 rounded-xl border border-up/50 bg-up/10 text-xs font-bold text-up hover:bg-up/20">اشتراک رایگان ۵ روزه</button>}
          </div>
        </div>
      )}
      {SECS.map(([k, t, d, tile, gated]) => <Row key={k} on={o.sec === k} onClick={() => pick(k, t)} ico={I(ICO[k])} tile={tile} t={t} d={d} locked={gated && !plan.active} />)}
    </div>
  )
}

// nested right-panel lists: strategies or lessons
export function OptionList({ c }) {
  const o = useOpt()
  useEffect(() => { setOpt({ sec: c }) }, [c])
  if (c === 'learn') return (
    <div className="scroll-y h-full space-y-2 p-3">{OPT_ARTS.map((a, i) => (
      <button key={a.id} onClick={() => setOpt({ art: i })} className={`${card} block w-full p-3 text-right transition-colors ${o.art === i ? '!border-brand/60 !bg-brand/10' : 'hover:border-brand/40'}`}>
        <b className="block text-sm leading-6">{a.t}</b><p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted">{a.x}</p><span className="num mt-1.5 block text-[10px] text-muted">{a.d}</span>
      </button>))}</div>
  )
  return (
    <div className="scroll-y h-full space-y-2 p-3">{STRATS.map((x, i) => (
      <Row key={x.k} on={o.strat === i} onClick={() => setOpt({ strat: i })} ico={I(SI[x.k], 22)} tile={x.c} t={x.t} d={x.en && `(استراتژی ${x.en})`} />))}</div>
  )
}

/* ---------- left panel ---------- */
function OptGate() {
  const plan = usePlan()
  return (
    <div className="grid h-full min-h-[360px] place-items-center p-6 text-center">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-sm">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-amber-400/15 text-amber-400">{I('M12 4 2.5 20h19zM12 10v4.5M12 17.5h.01', 30)}</span>
        <h3 className="mt-4 text-lg font-extrabold">مخصوص اشتراک آپشن</h3>
        <p className="mt-2 text-sm leading-7 text-muted">برای مشاهده این بخش نیاز به تهیه اشتراک مخصوص آپشن است.</p>
        <button onClick={buy} className="mt-5 h-11 w-full rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">خرید اشتراک آپشن</button>
        {!plan.trialUsed && <button onClick={startTrial} className="mt-2 h-11 w-full rounded-xl border border-up/50 text-sm font-bold text-up hover:bg-up/10">فعال‌سازی اشتراک رایگان ۵ روزه</button>}
      </motion.div>
    </div>
  )
}

export function OptionView() {
  const o = useOpt(), plan = usePlan()
  const gated = SECS.find((x) => x[0] === o.sec)?.[4] && !plan.active
  return (
    <motion.div key={o.sec + (o.sec === 'forall' ? o.strat : o.sec === 'learn' ? o.art : '')} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .16 }} className="flex h-full min-h-0 flex-col">
      {gated ? <OptGate />
        : o.sec === 'map' ? <OptMap />
        : o.sec === 'chain' ? <Chain />
        : o.sec === 'forall' ? <Wizard s={STRATS[o.strat]} />
        : o.sec === 'chat' ? <div className="scroll-y min-h-0 flex-1"><Opinions sym={{ s: 'آپشن', n: 'بازار آپشن', p: 0, c: 0 }} /></div>
        : <div className="scroll-y min-h-0 flex-1"><div className="px-6 pb-10 pt-2"><ArticleBody a={OPT_ARTS[o.art]} /></div></div>}
    </motion.div>
  )
}

/* ----- option market map ----- */
const GROUPS = [['صندوق سرمایه‌گذاری قابل معامله', ['اهرم', 'موج', 'اطلس', 'توان', 'فیروزه']], ['خودرو و ساخت قطعات', ['خودرو', 'خساپا']], ['بانک‌ها و موسسات اعتباری', ['وبملت', 'وتجارت', 'وبصادر']],
  ['فلزات اساسی', ['فملی', 'فولاد', 'ذوب', 'فزر', 'فنقره']], ['فراورده‌های نفتی', ['شپنا']], ['شرکت‌های چندرشته‌ای صنعتی', ['شستا']], ['سایر', ['سامان', 'امتیاز', 'اخابر', 'خبهمن', 'بساما', 'دارونو', 'طعام']]]
const tone = (c) => c >= 8 ? '#15A04A' : c >= 3 ? '#1E7F45' : c > -.5 && c < .5 ? '#3A4150' : c > -3 ? '#8B2C38' : c > -8 ? '#B0283A' : '#D0213B'
function OptMap() {
  const ref = useRef(null), [sz, setSz] = useState({ w: 0, h: 0 }), [side, setSide] = useState('all')
  useEffect(() => { const ro = new ResizeObserver(([e]) => setSz({ w: e.contentRect.width, h: e.contentRect.height })); ro.observe(ref.current); return () => ro.disconnect() }, [])
  const layout = useMemo(() => {
    if (!sz.w) return []
    const gs = GROUPS.map(([t, us]) => ({ t, items: ALL.filter((c) => us.includes(c.name) && (side === 'all' || c.side === side) && c.vol > 800).map((c) => ({ ...c, v: c.vol * c.last + 1 })) })).filter((g) => g.items.length)
    return squarify(gs.map((g) => ({ ...g, v: g.items.reduce((a, b) => a + b.v, 0) })), 0, 0, sz.w, sz.h).map((g) => ({ ...g, cells: squarify(g.items, g.x + 1, g.y + 20, Math.max(0, g.w - 2), Math.max(0, g.h - 21)) }))
  }, [sz, side])
  return (
    <div className="flex min-h-0 flex-1 flex-col px-5 pb-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="seg">{[['all', 'همه'], ['c', 'اختیار خرید'], ['p', 'اختیار فروش']].map(([k, t]) => <button key={k} onClick={() => setSide(k)} className="seg-item">{side === k && <motion.span layoutId="om-side" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}<span className={`relative ${side === k ? 'font-bold text-brand-light' : ''}`}>{t}</span></button>)}</div>
        <span className="text-[11px] text-muted">اندازه: ارزش معاملات · رنگ: درصد تغییر آخرین قیمت</span>
      </div>
      <div ref={ref} className="relative min-h-[420px] flex-1 overflow-hidden rounded-2xl bg-black/80">
        {layout.map((g) => (
          <div key={g.t}>
            <div className="absolute truncate border border-black/70 bg-[#2a2f3a] px-2 text-center text-[11px] leading-5 text-white/90" style={{ left: g.x, top: g.y, width: g.w, height: 20 }}>{g.t}</div>
            {g.cells.map((c) => {
              const big = c.w > 64 && c.h > 34
              return (
                <div key={c.sym} title={`${c.sym} · ${fa(c.last)} (${fa(c.lastP, 2)}٪)`} className="absolute grid place-items-center overflow-hidden border border-black/70 text-center text-white transition-[filter] hover:brightness-125" style={{ left: c.x, top: c.y, width: c.w, height: c.h, background: tone(c.lastP) }}>
                  {big && <span className="leading-tight"><b className="block text-[12px]">{c.sym}</b><span className="num text-[11px]" dir="ltr">{c.lastP >= 0 ? '+' : '-'}{fa(Math.abs(c.lastP), 2)}٪</span></span>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ----- option chain ----- */
const SIDE_OPTS = [['c', 'قرارداد خرید'], ['p', 'قرارداد فروش'], ['both', 'خرید و فروش']]
function VolBar({ v, max, kind }) {
  const w = Math.max(4, Math.round((v / max) * 56))
  return <span className="inline-flex items-center gap-1.5"><span className={`num grid h-6 place-items-center rounded-full text-[11px] ${kind === 'bid' ? 'bg-up/20 text-up' : 'bg-down/20 text-down'}`} style={{ width: w + 18 }}>{v ? fa(v) : ''}</span></span>
}
function Chain() {
  const [u, setU] = useState('شپنا'), [ei, setEi] = useState(0), [side, setSide] = useState('c'), [pctBy, setPctBy] = useState('chg')
  const [full, setFull] = useState(false), [cfg, setCfg] = useState(false), [draft, setDraft] = useState('chg')
  useEffect(() => { if (!full) return; const k = (e) => e.key === 'Escape' && setFull(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [full])
  const P = UNDER.find((x) => x[0] === u)[2]
  const calls = useMemo(() => contracts(u, ei, 'c'), [u, ei]), puts = useMemo(() => contracts(u, ei, 'p'), [u, ei])
  const r = rnd(hash(u + 'sum' + ei))
  const sum = [Math.round(1e6 + r() * 3e6), Math.round(2e7 + r() * 8e7)]
  const max = Math.max(...[...calls, ...puts].flatMap((c) => [c.bidV, c.askV]), 1)
  const bp = (c, k) => pctBy === 'chg' ? c[k + 'P'] : (c[k] / (c.side === 'c' ? P - c.K : c.K - P || 1) - 1) * 10
  const th = 'sticky top-0 z-10 whitespace-nowrap bg-surface px-2.5 py-2.5 text-center text-[11px] font-medium text-muted'
  const td = 'whitespace-nowrap px-2.5 py-2 text-center text-xs'
  const baseRow = (cols) => <tr className="bg-surface2/60"><td className={`${td} sticky right-0 bg-surface2 text-right`}><span className="text-[11px] text-muted">نماد پایه</span><b className="block text-brand-light">{u}</b></td><td colSpan={cols} className={td}><span className="num font-bold">{fa(P)}</span></td></tr>
  const one = (rows) => {
    const at = rows.findIndex((c) => (c.side === 'c' ? c.K > P : c.K >= P)), i = at < 0 ? rows.length : at
    const tr = (c) => (
      <tr key={c.sym} className="border-b border-line/60 transition-colors hover:bg-surface2/40">
        <td className={`${td} sticky right-0 bg-surface text-right`}><b className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-sm ${c.vol > 2000 ? 'bg-up' : 'bg-muted/50'}`} />{c.sym}</b><span className={`text-[10px] font-bold ${c.itm ? 'text-up' : 'text-down'}`}>{c.itm ? 'ITM' : 'OTM'}</span></td>
        <td className={td}><Cell v={c.be} p={c.beP} /></td><td className={`${td} num`}>{fa(c.lev)}</td><td className={`${td} num`}>{fa(c.vol)}</td>
        <td className={td}><Cell v={c.last} p={c.lastP} /></td><td className={td}><Cell v={c.close} p={c.closeP} /></td><td className={`${td} num`}>{fa(c.oi)}</td>
        <td className={td}><VolBar v={c.bidV} max={max} kind="bid" /></td><td className={td}><Cell v={c.bid} p={bp(c, 'bid')} /></td>
        <td className={td}><Cell v={c.ask} p={bp(c, 'ask')} /></td><td className={td}><VolBar v={c.askV} max={max} kind="ask" /></td>
        <td className={`${td} bg-brand/10`}><Cell v={c.K} p={c.kP} /></td>
      </tr>
    )
    return <>{rows.slice(0, i).map(tr)}{baseRow(11)}{rows.slice(i).map(tr)}</>
  }
  const heads = ['قیمت سر به سر', 'اهرم', 'حجم معاملات', 'آخرین قیمت', 'قیمت پایانی', 'موقعیت باز', 'حجم تقاضا', 'قیمت تقاضا', 'قیمت عرضه', 'حجم عرضه', 'قیمت اعمال']
  const both = () => {
    const ks = [...new Set([...calls, ...puts].map((c) => c.K))].sort((a, b) => a - b)
    const by = (arr, K) => arr.find((c) => c.K === K)
    const half = (c) => c ? [<Cell key="l" v={c.last} p={c.lastP} />, <Cell key="b" v={c.bid} p={bp(c, 'bid')} />, <Cell key="a" v={c.ask} p={bp(c, 'ask')} />, <span key="o" className="num">{fa(c.oi)}</span>] : ['-', '-', '-', '-']
    let placed = false
    return ks.map((K) => {
      const c = by(calls, K), p = by(puts, K), rows = []
      if (!placed && K > P) { placed = true; rows.push(<tr key="base" className="bg-surface2/60"><td colSpan={9} className={td}><span className="text-muted">نماد پایه </span><b className="text-brand-light">{u}</b> <span className="num font-bold">{fa(P)}</span></td></tr>) }
      rows.push(
        <tr key={K} className="border-b border-line/60 hover:bg-surface2/40">
          {half(c).map((x, i) => <td key={i} className={`${td} ${c?.itm ? 'bg-up/[.04]' : ''}`}>{x}</td>)}
          <td className={`${td} bg-brand/10 font-bold`}><span className="num">{fa(K)}</span></td>
          {half(p).reverse().map((x, i) => <td key={i} className={`${td} ${p?.itm ? 'bg-up/[.04]' : ''}`}>{x}</td>)}
        </tr>)
      return rows
    })
  }
  const body = (
    <div className={full ? 'fixed inset-0 z-[55] flex flex-col bg-surface p-5' : 'flex min-h-0 flex-1 flex-col px-5 pb-5'}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Dropdown value={u} options={UNDER.map(([n]) => [n, n])} onChange={setU} />
        <Dropdown value={ei} options={EXP.map(([d, t], i) => [i, `${fa(d)} روز (${t})`])} onChange={setEi} />
        <Dropdown value={side} options={SIDE_OPTS} onChange={setSide} />
        <div className="flex-1" />
        <button onClick={() => { setDraft(pctBy); setCfg(true) }} title="تنظیمات زنجیره آپشن" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><Setting set="light" size={18} primaryColor="currentColor" /></button>
        <button onClick={() => setFull(!full)} title={full ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه'} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{I(full ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', 18)}</button>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
        <span>جمع حداکثری: <b className="num text-ink">{fa(sum[0])}</b></span>
        <span>مانده تا حد بالا: <b className="num text-up">{fa(sum[1])}</b></span>
        <span>سفارش: <b className="text-up">مجاز</b></span>
      </div>
      <div className="scroll-y min-h-0 flex-1 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full border-collapse">
          <thead>{side === 'both'
            ? <><tr><th colSpan={4} className={`${th} text-up`}>اختیار خرید</th><th className={th} /><th colSpan={4} className={`${th} text-down`}>اختیار فروش</th></tr>
              <tr>{['آخرین قیمت', 'قیمت تقاضا', 'قیمت عرضه', 'موقعیت باز'].map((h) => <th key={h} className={th}>{h}</th>)}<th className={`${th} bg-brand/10`}>قیمت اعمال</th>{['موقعیت باز', 'قیمت عرضه', 'قیمت تقاضا', 'آخرین قیمت'].map((h) => <th key={h + 2} className={th}>{h}</th>)}</tr></>
            : <tr><th className={`${th} right-0 z-20 text-right`}>نماد</th>{heads.map((h) => <th key={h} className={`${th} ${h === 'قیمت اعمال' ? 'bg-brand/10' : ''}`}>{h}</th>)}</tr>}</thead>
          <tbody>{side === 'both' ? both() : one(side === 'c' ? calls : puts)}</tbody>
        </table>
      </div>
    </div>
  )
  return <>{body}
    <Modal side open={cfg} onClose={() => setCfg(false)} title="تنظیمات زنجیره آپشن" actions={<><button onClick={() => setCfg(false)} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button onClick={() => { setPctBy(draft); setCfg(false); toast('تنظیمات ذخیره شد') }} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">تایید</button></>}>
      <label className="mb-2 block text-xs text-muted">نمایش درصد تقاضا و عرضه بر حسب:</label>
      <Dropdown full value={draft} options={[['chg', 'تغییرات قیمت'], ['be', 'قیمت سر به سر']]} onChange={setDraft} />
    </Modal>
  </>
}

/* ----- «option for everyone» wizard ----- */
const payoff = (s, c, c2) => (S) => {
  if (s === 'married') return (S - c.P) + Math.max(c.K - S, 0) - c.ask
  if (s === 'longput') return Math.max(c.K - S, 0) - c.ask
  if (s === 'covered') return (S - c.P) - Math.max(S - c.K, 0) + c.bid
  if (s === 'straddle') return Math.max(c.K - S, 0) + Math.max(S - c2.K, 0) - c.ask - c2.ask
  return Math.max(S - c.K, 0) - c.ask
}
function results(k, picked) {
  const pool = ALL.filter((c) => picked.includes(c.name) && c.vol > 0)
  if (k === 'married') return pool.filter((c) => c.side === 'p' && c.K < c.P && c.K > c.P * .8).map((c) => ({ c, cost: c.ask, costP: -c.ask / c.P * 100 }))
  if (k === 'longput') return pool.filter((c) => c.side === 'p' && c.lev >= 3).map((c) => ({ c }))
  if (k === 'longcall') return pool.filter((c) => c.side === 'c' && c.lev >= 3).map((c) => ({ c, loss: c.ask, lossP: -c.ask / c.P * 100 }))
  if (k === 'last') return pool.filter((c) => c.side === 'c' && c.days <= 12 && c.itm).map((c) => ({ c, intr: c.P - c.K, net: c.P - c.K - c.ask })).filter((x) => x.net > -x.c.ask * .05)
  if (k === 'covered') return pool.filter((c) => c.side === 'c' && c.K >= c.P * .95 && c.K <= c.P * 1.08).map((c) => ({ c, inc: c.bid, incP: c.bid / c.P * 100 }))
  const out = []
  picked.forEach((n) => EXP.forEach((_, ei) => {
    const cs = contracts(n, ei, 'c'), ps = contracts(n, ei, 'p')
    ps.filter((p) => p.K <= p.P && p.K >= p.P * .85).slice(-2).forEach((p) => { const c = cs.find((x) => x.K >= p.P && x.K <= p.P * 1.15); if (c) out.push({ c: p, c2: c, cost: p.ask + c.ask, lev: Math.round(p.P / (p.ask + c.ask)) }) })
  }))
  return out
}
const blue = (t) => <span className="text-brand-light">{t}</span>
const uCell = (c) => <>{blue(c.name)}<span className="num block text-[11px] text-muted">({fa(c.P)})</span></>
const dCell = (c) => <><span className="num block">{fa(c.days)}</span><span className="num block text-[11px] text-muted">{c.date}</span></>
function colsOf(k) {
  const buy = (x) => <>{blue(x.c.sym)}</>
  const chart = { h: 'نمودار', chart: true }
  const bid = { h: 'بهترین تقاضا', f: (x) => <Cell v={x.c.bid} p={x.c.bidP} d={1} /> }
  const base = [{ h: 'نماد پایه (قیمت)', f: (x) => uCell(x.c) }, { h: 'روز سررسید', f: (x) => dCell(x.c) }, { h: 'تعداد', f: (x) => <span className="num">{fa(x.c.askV * 3 + 1)}</span> }]
  if (k === 'married') return [{ h: 'خرید', f: buy }, { h: 'هزینه', s: 'cost', f: (x) => <Cell v={x.cost} p={x.costP} d={1} /> }, { h: 'تضمین قیمت', s: 'k', f: (x) => <Cell v={x.c.K} p={x.c.kP} d={1} /> }, ...base, bid, chart]
  if (k === 'longput') return [{ h: 'خرید (قیمت)', f: (x) => <>{blue(x.c.sym)}<span className="num block text-[11px] text-muted">({fa(x.c.ask)})</span></> }, { h: 'اهرم', s: 'lev', f: (x) => <span className="num">{fa(x.c.lev)}</span> }, { h: 'سر به سر', f: (x) => <Cell v={x.c.be} p={x.c.beP} d={1} /> }, { h: 'شکست', f: (x) => <Cell v={x.c.K} p={x.c.kP} d={1} /> }, ...base, bid, chart]
  if (k === 'longcall') return [{ h: 'خرید', f: buy }, { h: 'اهرم', s: 'lev', f: (x) => <span className="num">{fa(x.c.lev)}</span> }, { h: 'حداکثر ضرر', s: 'loss', f: (x) => <Cell v={x.loss} p={x.lossP} d={1} /> }, { h: 'سر به سر', s: 'be', f: (x) => <Cell v={x.c.be} p={x.c.beP} d={1} /> }, ...base, bid, chart]
  if (k === 'last') return [{ h: 'خرید', f: buy }, { h: 'قیمت عرضه', f: (x) => <span className="num">{fa(x.c.ask)}</span> }, { h: 'ارزش ذاتی', f: (x) => <span className="num">{fa(x.intr)}</span> }, { h: 'سود خالص', s: 'net', f: (x) => <span className={`num font-bold ${x.net >= 0 ? 'text-up' : 'text-down'}`}>{fa(x.net)}</span> }, ...base, chart]
  if (k === 'covered') return [{ h: 'فروش', f: buy }, { h: 'درآمد', s: 'inc', f: (x) => <Cell v={x.inc} p={x.incP} d={1} /> }, { h: 'قیمت اعمال', s: 'k', f: (x) => <Cell v={x.c.K} p={x.c.kP} d={1} /> }, { h: 'سر به سر', f: (x) => <Cell v={x.c.P - x.c.bid} p={-x.c.bid / x.c.P * 100} d={1} /> }, ...base, { h: 'بهترین عرضه', f: (x) => <Cell v={x.c.ask} p={x.c.askP} d={1} /> }, chart]
  return [{ h: 'خرید (قیمت)', f: (x) => <>{blue(x.c.sym)}<span className="num block text-[11px] text-muted">({fa(x.c.ask)})</span></> }, { h: 'خرید (قیمت)', f: (x) => <>{blue(x.c2.sym)}<span className="num block text-[11px] text-muted">({fa(x.c2.ask)})</span></> }, { h: 'اهرم', s: 'lev', f: (x) => <span className="num">{fa(x.lev)}</span> },
    { h: 'هزینه', s: 'cost', f: (x) => <span className="num">{fa(x.cost)}</span> }, { h: 'سر به سر بالا', f: (x) => <Cell v={x.c2.K + x.cost} p={((x.c2.K + x.cost) / x.c.P - 1) * 100} d={1} /> }, { h: 'سر به سر پایین', f: (x) => <Cell v={x.c.K - x.cost} p={((x.c.K - x.cost) / x.c.P - 1) * 100} d={1} /> }, ...base, chart]
}
const GET = { cost: (x) => x.cost, k: (x) => x.c.K, lev: (x) => x.lev ?? x.c.lev, loss: (x) => x.loss, be: (x) => x.c.be, net: (x) => x.net, inc: (x) => x.inc }

function Wizard({ s }) {
  const [picked, setPicked] = useState([]), [step, setStep] = useState(1), [chart, setChart] = useState(null)
  const rows = useMemo(() => step === 2 ? results(s.k, picked) : [], [step, picked, s.k])
  const [sorted, so, toggle] = useSort(rows, GET)
  const cols = colsOf(s.k), all = picked.length === UNDER.length
  const flip = (n) => setPicked((p) => p.includes(n) ? p.filter((x) => x !== n) : [...p, n])
  return (
    <div className="relative flex min-h-0 flex-1 flex-col px-5 pb-24">
      <div className="mb-3 flex items-center gap-3">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${s.c}`}>{I(SI[s.k], 20)}</span>
        <div className="min-w-0 flex-1"><b className="block text-sm">{s.t}</b><span className="text-[11px] text-muted">{s.en ? `استراتژی ${s.en} · ` : ''}مرحله {fa(step)} از ۲: {step === 1 ? 'نمادهای پایه را انتخاب کنید' : `${fa(rows.length)} پیشنهاد`}</span></div>
      </div>
      {step === 1 ? (
        <div className="scroll-y min-h-0 flex-1"><div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">{UNDER.map(([n]) => {
          const on = picked.includes(n)
          return <button key={n} onClick={() => flip(n)} className={`${card} flex h-12 items-center gap-2.5 px-3 text-right text-sm transition-colors ${on ? '!border-brand/60 !bg-brand/10' : 'hover:border-brand/40'}`}>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${on ? 'border-brand bg-brand text-white' : 'border-brand/60'}`}>{on && I('M5 12.5l4.5 4.5L19 7', 14)}</span><span className="truncate">{n}</span></button>
        })}</div></div>
      ) : rows.length ? (
        <div className="scroll-y min-h-0 flex-1 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full border-collapse text-xs">
            <thead><tr>{cols.map((c, i) => <th key={i} className="sticky top-0 z-10 whitespace-nowrap bg-surface px-3 py-2.5 text-center text-[11px] font-medium text-muted">{c.s ? <SortHead label={c.h} k={c.s} s={so} toggle={toggle} /> : c.h}</th>)}</tr></thead>
            <tbody>{sorted.map((x, i) => <tr key={x.c.sym + (x.c2?.sym || '') + i} className="border-b border-line/60 hover:bg-surface2/40">{cols.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-2 text-center">{c.chart
              ? <button onClick={() => setChart(x)} title="نمودار سود و زیان" className="mx-auto grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-brand-light">{I('M3 17l5-5 4 3 8-8M3 21h18', 18)}</button> : c.f(x)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : <div className={`${card} grid flex-1 place-items-center p-6 text-center text-sm text-muted`}>برای نمادهای انتخاب‌شده در حال حاضر پیشنهادی برای این استراتژی وجود ندارد.</div>}
      <div className="absolute inset-x-5 bottom-5 flex gap-2">
        {step === 1 ? <>
          <button disabled={!picked.length} onClick={() => setStep(2)} className="h-12 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-40">مرحله بعد{picked.length ? ` (${fa(picked.length)} نماد)` : ''}</button>
          <button onClick={() => setPicked(all ? [] : UNDER.map(([n]) => n))} className="h-12 bg-surface px-6 rounded-xl border border-line text-sm text-muted hover:text-ink">{all ? 'حذف انتخاب‌ها' : 'انتخاب همه'}</button>
        </> : <button onClick={() => setStep(1)} className="h-12 flex-1 bg-surface rounded-xl border border-line text-sm text-muted hover:text-ink">مرحله قبل</button>}
      </div>
      <Modal side open={!!chart} onClose={() => setChart(null)} title={chart ? `نمودار ${s.k === 'covered' ? 'فروش' : 'خرید'} ${chart.c.sym}${chart.c2 ? ` و خرید ${chart.c2.sym}` : ''}` : ''}>
        {chart && <Payoff s={s.k} x={chart} />}
      </Modal>
    </div>
  )
}

function Payoff({ s, x }) {
  const c = x.c, f = payoff(s, c, x.c2)
  const lo = Math.min(c.K, x.c2?.K ?? c.K, c.P) * .8, hi = Math.max(c.K, x.c2?.K ?? c.K, c.P) * 1.2
  const data = Array.from({ length: 81 }, (_, i) => { const S = lo + (hi - lo) * i / 80; return { S: Math.round(S), y: Math.round(f(S)) } })
  const ys = data.map((d) => d.y), mx = Math.max(...ys, 1), mn = Math.min(...ys, -1), off = mx / (mx - mn)
  const bes = data.filter((d, i) => i && Math.sign(d.y) !== Math.sign(data[i - 1].y)).map((d) => d.S)
  return (
    <div>
      <div className="h-72" dir="ltr">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 22, right: 12, left: 0, bottom: 0 }}>
            <defs><linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset={off} stopColor="rgb(var(--up))" /><stop offset={off} stopColor="rgb(var(--down))" /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--line))" />
            <XAxis dataKey="S" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} tickFormatter={(v) => fa(v)} />
            <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} tickFormatter={(v) => fa(v)} width={56} />
            <ReferenceLine y={0} stroke="rgb(var(--muted))" />
            <ReferenceLine x={c.P} stroke="rgb(var(--muted))" strokeDasharray="5 4" label={{ value: `قیمت نماد پایه ${fa(c.P)}`, position: 'top', fontSize: 10, fill: 'rgb(var(--muted))' }} />
            {bes.map((b) => <ReferenceLine key={b} x={b} stroke="#5B8CFF" strokeDasharray="5 4" />)}
            <Tooltip cursor={{ stroke: 'rgb(var(--muted))', strokeDasharray: '3 3' }} content={<ChartTip title={(d) => `قیمت نماد پایه ${fa(d.S)}`} rows={(d) => [['سود / زیان', <b key="v" className={`num ${d.y >= 0 ? 'text-up' : 'text-down'}`}>{fa(d.y)}</b>]]} />} />
            <Line dataKey="y" stroke="url(#pf)" strokeWidth={2.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-surface2/40 p-3"><span className="text-muted">قیمت سر به سر</span><b className="num mt-1 block">{bes.length ? bes.map((b) => fa(b)).join(' و ') : '-'}</b></div>
        <div className="rounded-xl bg-surface2/40 p-3"><span className="text-muted">حداکثر زیان</span><b className="num mt-1 block text-down">{fa(Math.min(...ys))}</b></div>
      </div>
    </div>
  )
}
