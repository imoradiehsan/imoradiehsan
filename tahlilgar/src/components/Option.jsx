import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Setting } from 'react-iconly'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip } from 'recharts'
import { fa } from '../data/market'
import { PLAN_DAYS, useSession } from '../data/session'
import { Dropdown, Modal } from './SitePanel'
import { useSort, SortHead } from './sort'
import { toast } from './Toast'
import MarketMap from './MarketMap'
import { ChartTip } from './Tooltip'
import Opinions from './Social'
import { ARTICLES, ArticleBody } from './Learn'
import EmptyState from './Empty'
import { FabBar, FAB_TEXT, useFabHidden } from './Fab'

/* ---------- shared selection: right panel picks, left panel shows ---------- */
let st = { sec: 'map', strat: 0, art: 0, chainU: 'شپنا', picks: [], step: 1 }; const subs = new Set()
export const setOpt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useOpt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)

/* ---------- option subscription (separate from the main plans) ---------- */
const subKey = 'optUntil'; const planSubs = new Set()
const readUntil = () => +(localStorage.getItem(subKey) || 0)
const usePlan = () => {
  const until = useSyncExternalStore((f) => (planSubs.add(f), () => planSubs.delete(f)), readUntil)
  const s = useSession()
  return { active: until > Date.now() || s.plan === 'option', until: s.plan === 'option' ? Date.now() + PLAN_DAYS * 864e5 : until, trialUsed: !!localStorage.getItem('optTrial') }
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
const Pct = ({ v, d = 2, inline }) => <span className={`num ${inline ? 'inline-block' : 'block'} text-[11px] ${v >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{v >= 0 ? '' : '-'}{fa(Math.abs(v), d)}٪</span>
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
  { k: 'married', view: 'صعودی با احتیاط', vt: 'up', d: 'برای سهمی که دارید، در برابر افت شدید قیمت بیمه بخرید', t: 'بیمه سهام', en: 'Married Put', c: 'bg-brand/15 text-brand-light', side: 'p' },
  { k: 'longput', view: 'نزولی', vt: 'down', d: 'بدون داشتن سهم، از افت قیمت آن سود ببرید', t: 'کسب سود در بازار نزولی', en: 'Long Put', c: 'bg-down/15 text-down', side: 'p' },
  { k: 'longcall', view: 'صعودی', vt: 'up', d: 'با پرداخت مبلغ کم، سهم را برای خرید در آینده رزرو کنید', t: 'خرید نسیه سهام', en: 'Long Call', c: 'bg-up/15 text-up', side: 'c' },
  { k: 'last', view: 'کوتاه‌مدت', vt: 'amber', d: 'در آخرین روزهای سررسید، سهم را زیر قیمت بازار بخرید', t: 'کسب سود لحظه آخری', en: '', c: 'bg-amber-400/15 text-amber-400', side: 'c' },
  { k: 'covered', view: 'خنثی تا صعودی', vt: 'up', d: 'از سهمی که دارید، درآمد اضافه از فروش اختیار خرید بگیرید', t: 'سود مضاعف از سهامداری', en: 'Covered Call', c: 'bg-cyan-400/15 text-cyan-400', side: 'c' },
  { k: 'straddle', view: 'پرنوسان', vt: 'violet', d: 'از حرکت شدید قیمت به هر سمتی سود ببرید', t: 'کسب سود اهرمی در بازار پر نوسان', en: 'Long Straddle & Strangle', c: 'bg-violet-400/15 text-violet-400' },
]
const VT = { up: 'bg-up/15 text-up', down: 'bg-down/15 text-down', amber: 'bg-amber-400/15 text-amber-400', violet: 'bg-violet-400/15 text-violet-400' }
const FUNDS = ['اهرم', 'موج', 'اطلس', 'توان', 'فیروزه', 'کاریس', 'جوانه کوچک', 'هم تراز']
const OPT_ARTS = ARTICLES.filter((a) => a.cat === 'option').slice().reverse()

function Row({ on, onClick, ico, tile, t, d, locked, tag }) {
  return (
    <button onClick={onClick} className={`${card} flex w-full items-center gap-3 p-3 text-right transition-colors ${on ? '!border-brand/60 !bg-brand/10' : 'hover:border-brand/40'}`}>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tile}`}>{ico}</span>
      <span className="min-w-0 flex-1"><b className="block truncate text-sm">{t}</b>{tag ? <span className="mt-1 flex min-w-0 items-center gap-1.5">{tag}<span className="truncate text-[11px] text-muted">{d}</span></span> : d && <span className="mt-0.5 block truncate text-[11px] text-muted">{d}</span>}</span>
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
        <div className="mb-1 border-b border-line px-1 pb-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="relative flex h-2 w-2"><i className="absolute inset-0 animate-ping rounded-full bg-up/60" /><i className="relative h-2 w-2 rounded-full bg-up" /></span>
            <b>اشتراک آپشن فعال</b><span className="flex-1" /><span className="text-muted">تا <span className="num">{jDate(plan.until)}</span></span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-surface2"><i className="block h-full rounded-full bg-up" style={{ width: `${Math.min(100, left / 30 * 100)}%` }} /></span>
            <span className="num shrink-0 text-[11px] text-muted">{fa(left)} روز مانده</span>
          </div>
        </div>
      ) : (
        <div className="mb-1 border-b border-line px-1 pb-3">
          <p className="text-xs leading-6 text-muted">نقشه بازار و زنجیره آپشن با <b className="text-ink">اشتراک مخصوص آپشن</b> باز می‌شوند.</p>
          <div className="mt-2 flex gap-2">
            <button onClick={buy} className="h-9 flex-1 rounded-xl bg-brand text-xs font-bold text-white hover:bg-brand-dark">خرید اشتراک آپشن</button>
            {!plan.trialUsed && <button onClick={startTrial} className="h-9 flex-1 rounded-xl border border-line text-xs font-bold text-up hover:border-up/50 hover:bg-up/10">۵ روز رایگان</button>}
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
      <Row key={x.k} on={o.strat === i} onClick={() => setOpt({ strat: i, step: 1 })} ico={I(SI[x.k], 22)} tile={x.c} t={x.t} d={x.d} tag={<span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${VT[x.vt]}`}>{x.view}</span>} />))}</div>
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

/* ----- option market map: the stock map with option data ----- */
const GROUPS = [['صندوق سرمایه‌گذاری قابل معامله', ['اهرم', 'موج', 'اطلس', 'توان', 'فیروزه', 'کاریس', 'جوانه کوچک', 'هم تراز']], ['خودرو و ساخت قطعات', ['خودرو', 'خساپا', 'خبهمن']], ['بانک‌ها و موسسات اعتباری', ['وبملت', 'وتجارت', 'وبصادر']],
  ['فلزات اساسی', ['فملی', 'فولاد', 'ذوب', 'فزر', 'فنقره']], ['فراورده‌های نفتی', ['شپنا']], ['شرکت‌های چندرشته‌ای صنعتی', ['شستا']], ['بانک و بیمه و سرمایه‌گذاری', ['سامان', 'امتیاز', 'فرابورس', 'اتکاسا']],
  ['سایر', ['اخابر', 'بساما', 'دارونو', 'طعام', 'تابان', 'تاپیکو', 'تاصیکو', 'دزاگرس', 'دوایکس']]]
const OPT_MAP = {
  key: 'omCfg', fontK: .72, title: 'تنظیمات نقشه بازار آپشن', groups: ['اختیار خرید', 'اختیار فروش'],
  build: () => GROUPS.map(([ind, us]) => ({
    // the busiest 45 contracts of each group: the rest would be sub-pixel cells that only cost rendering time
    ind, items: ALL.filter((c) => us.includes(c.name) && c.vol > 400).sort((a, b) => b.vol * b.last - a.vol * a.last).slice(0, 45).map((c) => {
      const r = rnd(hash(c.sym)), pick = () => +((r() - .45) * 10).toFixed(2), val = c.vol * c.last
      return { s: c.sym, ind, name: c.name, grp: c.side === 'c' ? 'اختیار خرید' : 'اختیار فروش', size: { val, cap: c.oi * c.last, vol: c.vol, sus: r() < .2 ? val * 2 : val * .2, eq: 1 },
        color: { last: +c.lastP.toFixed(2), close: +c.closeP.toFixed(2), realPow: pick(), legalPow: pick(), press: pick(), flow: pick() } }
    }),
  })),
}
function OptMap() {
  return <div className="min-h-0 flex-1"><MarketMap variant={OPT_MAP} openSym={(s) => { const c = ALL.find((x) => x.sym === s); if (c) setOpt({ sec: 'chain', chainU: c.name }) }} /></div>
}

/* ----- option chain ----- */
const SIDE_OPTS = [['c', 'قرارداد خرید'], ['p', 'قرارداد فروش'], ['both', 'خرید و فروش']]
function VolBar({ v, max, kind }) {
  const w = Math.max(4, Math.round((v / max) * 56))
  return <span className="inline-flex items-center gap-1.5"><span className={`num grid h-6 place-items-center rounded-full text-[11px] ${kind === 'bid' ? 'bg-up/20 text-up' : 'bg-down/20 text-down'}`} style={{ width: w + 18 }}>{v ? fa(v) : ''}</span></span>
}
function Chain() {
  const o = useOpt(), u = o.chainU, setU = (x) => setOpt({ chainU: x }), [ei, setEi] = useState(0), [side, setSide] = useState('c'), [pctBy, setPctBy] = useState('chg')
  const [full, setFull] = useState(false), [cfg, setCfg] = useState(false), [draft, setDraft] = useState('chg'), [pick, setPick] = useState(null)
  useEffect(() => { if (!full) return; const k = (e) => e.key === 'Escape' && !document.querySelector('[data-overlay]') && setFull(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [full])
  const P = UNDER.find((x) => x[0] === u)[2]
  const calls = useMemo(() => contracts(u, ei, 'c'), [u, ei]), puts = useMemo(() => contracts(u, ei, 'p'), [u, ei])
  const r = rnd(hash(u + 'sum' + ei))
  const sum = [Math.round(1e6 + r() * 3e6), Math.round(2e7 + r() * 8e7)]
  const max = Math.max(...[...calls, ...puts].flatMap((c) => [c.bidV, c.askV]), 1)
  const bp = (c, k) => pctBy === 'chg' ? c[k + 'P'] : (c[k] / (c.side === 'c' ? P - c.K : c.K - P || 1) - 1) * 10
  const th = 'sticky top-0 z-10 whitespace-nowrap bg-surface px-2.5 py-2.5 text-center text-[11px] font-medium text-muted'
  const td = 'whitespace-nowrap px-2.5 py-2 text-center text-xs'
  const uChg = +((rnd(hash(u + 'chg'))() - .45) * 6).toFixed(2)
  const divider = (n, key) => <tr key={key}><td colSpan={n} className="p-0"><div className="sticky right-0 flex w-[min(100%,calc(100vw-120px))] items-center gap-3 px-4 py-1.5"><span className="h-px flex-1 bg-brand/40" /><span className="flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-[11px] ring-1 ring-brand/30"><span className="text-muted">قیمت نماد پایه</span><b className="text-brand-light">{u}</b><b className="num">{fa(P)}</b><Pct inline v={uChg} /></span><span className="h-px flex-1 bg-brand/40" /></div></td></tr>
  const baseRow = () => divider(12, 'base')
  const one = (rows) => {
    const at = rows.findIndex((c) => (c.side === 'c' ? c.K > P : c.K >= P)), i = at < 0 ? rows.length : at
    const tr = (c) => (
      <tr key={c.sym} onClick={() => setPick(c)} className={`cursor-pointer border-b border-line/60 transition-colors hover:bg-surface2/50 ${c.itm ? 'bg-up/[.035]' : ''}`}>
        <td className={`${td} sticky right-0 text-right ${c.itm ? 'bg-[rgb(var(--surface))] [background-image:linear-gradient(rgb(var(--up)/.035),rgb(var(--up)/.035))]' : 'bg-surface'}`}><b className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-sm ${c.vol > 2000 ? 'bg-up' : 'bg-muted/50'}`} />{c.sym}</b><span className={`text-[10px] font-bold ${c.itm ? 'text-up' : 'text-down'}`}>{c.itm ? 'ITM' : 'OTM'}</span></td>
        <td className={td}><Cell v={c.be} p={c.beP} /></td><td className={`${td} num`}>{fa(c.lev)}</td><td className={`${td} num`}>{fa(c.vol)}</td>
        <td className={td}><Cell v={c.last} p={c.lastP} /></td><td className={td}><Cell v={c.close} p={c.closeP} /></td><td className={`${td} num`}>{fa(c.oi)}</td>
        <td className={td}><VolBar v={c.bidV} max={max} kind="bid" /></td><td className={td}><Cell v={c.bid} p={bp(c, 'bid')} /></td>
        <td className={td}><Cell v={c.ask} p={bp(c, 'ask')} /></td><td className={td}><VolBar v={c.askV} max={max} kind="ask" /></td>
        <td className={`${td} bg-brand/10`}><Cell v={c.K} p={c.kP} /></td>
      </tr>
    )
    return <>{rows.slice(0, i).map(tr)}{baseRow()}{rows.slice(i).map(tr)}</>
  }
  const heads = ['قیمت سر به سر', 'اهرم', 'حجم معاملات', 'آخرین قیمت', 'قیمت پایانی', 'موقعیت باز', 'حجم تقاضا', 'قیمت تقاضا', 'قیمت عرضه', 'حجم عرضه', 'قیمت اعمال']
  const both = () => {
    const ks = [...new Set([...calls, ...puts].map((c) => c.K))].sort((a, b) => a - b)
    const by = (arr, K) => arr.find((c) => c.K === K)
    const half = (c) => c ? [<Cell key="l" v={c.last} p={c.lastP} />, <Cell key="b" v={c.bid} p={bp(c, 'bid')} />, <Cell key="a" v={c.ask} p={bp(c, 'ask')} />, <span key="o" className="num">{fa(c.oi)}</span>] : ['-', '-', '-', '-']
    let placed = false
    return ks.map((K) => {
      const c = by(calls, K), p = by(puts, K), rows = []
      if (!placed && K > P) { placed = true; rows.push(divider(9, 'base')) }
      rows.push(
        <tr key={K} className="border-b border-line/60">
          {half(c).map((x, i) => <td key={i} onClick={() => c && setPick(c)} className={`${td} cursor-pointer hover:bg-surface2/60 ${c?.itm ? 'bg-up/[.04]' : ''}`}>{x}</td>)}
          <td className={`${td} bg-brand/10 font-bold`}><span className="num">{fa(K)}</span></td>
          {half(p).reverse().map((x, i) => <td key={i} onClick={() => p && setPick(p)} className={`${td} cursor-pointer hover:bg-surface2/60 ${p?.itm ? 'bg-up/[.04]' : ''}`}>{x}</td>)}
        </tr>)
      return rows
    })
  }
  const body = (
    <div className={full ? 'fixed inset-0 z-[55] flex flex-col bg-surface pt-4' : 'flex min-h-0 flex-1 flex-col'}>
      <div className="mb-3 flex flex-wrap items-center gap-2 px-5">
        {full && <b className="ml-2 text-base">زنجیره آپشن</b>}
        <Dropdown value={u} options={UNDER.map(([n]) => [n, n])} onChange={setU} />
        <div className="seg !h-9">{EXP.map(([d, t], i) => (
          <button key={i} onClick={() => setEi(i)} title={`سررسید ${t}`} className="seg-item !px-3">
            {ei === i && <motion.span layoutId="oc-exp" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${ei === i ? 'font-bold text-brand-light' : ''}`}><span className="num">{fa(d)}</span> روز</span>
          </button>))}</div>
        <div className="seg !h-9">{[['c', 'اختیار خرید'], ['p', 'اختیار فروش'], ['both', 'هر دو']].map(([k, t]) => (
          <button key={k} onClick={() => setSide(k)} className="seg-item !px-3">
            {side === k && <motion.span layoutId="oc-side" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${side === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>))}</div>
        <div className="flex-1" />
        <button onClick={() => { setDraft(pctBy); setCfg(true) }} title="تنظیمات زنجیره آپشن" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><Setting set="light" size={18} primaryColor="currentColor" /></button>
        <button onClick={() => setFull(!full)} title={full ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه'} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">{I(full ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', 18)}</button>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 px-5 text-xs text-muted">
        <span>{u} <b className="num text-ink">{fa(P)}</b> <Pct inline v={uChg} /></span>
        <span>سررسید <b className="num text-ink">{EXP[ei][1]}</b></span>
        <span>جمع حداکثری <b className="num text-ink">{fa(sum[0])}</b></span>
        <span>مانده تا حد بالا <b className="num text-up">{fa(sum[1])}</b></span>
        <span>سفارش <b className="text-up">مجاز</b></span>
        <span className="flex-1" />
        <span className="flex items-center gap-3 text-[11px]"><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-up/25 ring-1 ring-up/40" />در سود (ITM)</span><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm ring-1 ring-line" />زیان (OTM)</span><span className="text-muted/80">روی هر ردیف بزنید تا جزئیات باز شود</span></span>
      </div>
      <div className="scroll-y min-h-0 flex-1 overflow-x-auto border-t border-line">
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
  return <>{full ? createPortal(<div dir="rtl" className="font-[inherit]">{body}</div>, document.body) : body}
    <Modal side open={!!pick} onClose={() => setPick(null)} title={pick ? `${pick.side === 'c' ? 'اختیار خرید' : 'اختیار فروش'} ${pick.sym}` : ''}>
      {pick && <ContractDetail c={pick} />}
    </Modal>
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
  const o = useOpt(), picked = o.picks, step = o.step
  const setPicked = (f) => setOpt({ picks: typeof f === 'function' ? f(st.picks) : f }), setStep = (n) => setOpt({ step: n })
  const [chart, setChart] = useState(null), [q, setQ] = useState(''), [kind, setKind] = useState('all')
  const rows = useMemo(() => step === 2 ? results(s.k, picked) : [], [step, picked, s.k])
  const [sorted, so, toggle] = useSort(rows, GET)
  const cols = colsOf(s.k)
  const count = useMemo(() => Object.fromEntries(UNDER.map(([n]) => [n, ALL.filter((c) => c.name === n).length])), [])
  const list = UNDER.filter(([n]) => n.includes(q.trim()) && (kind === 'all' || (kind === 'fund') === FUNDS.includes(n)))
  const flip = (n) => setPicked((p) => p.includes(n) ? p.filter((x) => x !== n) : [...p, n])
  const allShown = list.length > 0 && list.every(([n]) => picked.includes(n))
  const scroller = useRef(null), hidden = useFabHidden(scroller)
  const chip = (on, t, f, key) => <button key={key ?? t} onClick={f} className={`h-8 rounded-lg px-3 text-xs transition-colors ${on ? 'bg-brand/15 font-bold text-brand-light ring-1 ring-brand/50' : 'text-muted hover:bg-surface2 hover:text-ink'}`}>{t}</button>
  const Step = ({ n, t }) => {
    const on = step === n, done = step > n
    return <button disabled={n === 2 && !picked.length} onClick={() => setStep(n)} className={`flex items-center gap-2 text-xs transition-colors disabled:cursor-not-allowed ${on ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>
      <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold ${on ? 'bg-brand text-white' : done ? 'bg-up/20 text-up' : 'bg-surface2 text-muted'}`}>{done ? I('M5 12.5l4.5 4.5L19 7', 13) : fa(n)}</span>{t}</button>
  }
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* strategy header + steps */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 pb-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${s.c}`}>{I(SI[s.k], 22)}</span>
          <div className="min-w-0">
            <div className="flex items-center gap-2"><b className="truncate text-[15px]">{s.t}</b><span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${VT[s.vt]}`}>{s.view}</span></div>
            <p className="mt-0.5 truncate text-xs text-muted">{s.d}{s.en ? ` · ${s.en}` : ''}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Step n={1} t="انتخاب نماد پایه" /><span className="h-px w-8 bg-line" /><Step n={2} t="پیشنهادها" />
        </div>
      </div>
      {step === 1 ? <>
        <div className="flex flex-wrap items-center gap-2 border-y border-line px-5 py-2.5">
          <label className="flex h-9 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-line bg-surface2/40 px-3 focus-within:border-brand/60">
            <span className="text-muted">{I('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4', 16)}</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نماد پایه" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted" />
            {q && <button onClick={() => setQ('')} aria-label="پاک کردن" className="text-muted hover:text-ink">{I('M6 6l12 12M18 6 6 18', 14)}</button>}
          </label>
          <div className="flex items-center gap-1">{[['all', 'همه'], ['stock', 'سهام'], ['fund', 'صندوق']].map(([k, t]) => chip(kind === k, t, () => setKind(k), k))}</div>
          <span className="flex-1" />
          <span className="text-xs text-muted"><b className="num text-ink">{fa(picked.length)}</b> از <span className="num">{fa(UNDER.length)}</span> انتخاب شده</span>
          <button disabled={!list.length} onClick={() => setPicked((p) => allShown ? p.filter((n) => !list.some(([x]) => x === n)) : [...new Set([...p, ...list.map(([n]) => n)])])} className="h-8 rounded-lg px-2 text-xs font-bold text-brand-light hover:bg-brand/10 disabled:opacity-40">{allShown ? 'حذف انتخاب‌ها' : q || kind !== 'all' ? 'انتخاب نتایج' : 'انتخاب همه'}</button>
          {picked.length > 0 && <button onClick={() => setPicked([])} className="h-8 rounded-lg px-2 text-xs text-muted hover:bg-surface2 hover:text-ink">پاک کردن</button>}
        </div>
        <div ref={scroller} className="scroll-y min-h-0 flex-1 px-5 pb-24 pt-4">
          {list.length ? <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">{list.map(([n, , pr]) => {
            const on = picked.includes(n)
            return <button key={n} onClick={() => flip(n)} aria-pressed={on} className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-right transition-colors ${on ? 'border-brand/60 bg-brand/10' : 'border-line hover:border-brand/40 hover:bg-surface2/40'}`}>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors ${on ? 'border-brand bg-brand text-white' : 'border-line group-hover:border-brand/60'}`}>{on && I('M5 12.5l4.5 4.5L19 7', 13)}</span>
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{n}</b><span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted"><span className="num">{fa(pr)}</span><i className="h-1 w-1 rounded-full bg-line" /><span><span className="num">{fa(count[n])}</span> قرارداد</span></span></span>
              {FUNDS.includes(n) && <span className="shrink-0 rounded-md bg-surface2 px-1.5 py-0.5 text-[10px] text-muted">صندوق</span>}
            </button>
          })}</div> : <EmptyState compact icon="search" t="نمادی پیدا نشد" d="عبارت دیگری جستجو کنید یا فیلتر را روی «همه» بگذارید." />}
        </div>
        <FabBar hidden={hidden} className="left-5">
          <button disabled={!picked.length} onClick={() => setStep(2)} className={FAB_TEXT}>{I('M15 6l-6 6 6 6', 18)}{picked.length ? <>نمایش پیشنهادها <span className="num rounded-md bg-white/20 px-1.5 text-xs">{fa(picked.length)}</span></> : 'یک نماد انتخاب کنید'}</button>
        </FabBar>
      </> : <>
        <div className="flex flex-wrap items-center gap-2 border-y border-line px-5 py-2.5 text-xs">
          <button onClick={() => setStep(1)} className="flex h-8 items-center gap-1.5 rounded-lg px-2 font-bold text-brand-light hover:bg-brand/10">{I('M9 6l6 6-6 6', 14)}ویرایش نمادها</button>
          <span className="h-4 w-px bg-line" />
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">{picked.slice(0, 6).map((n) => (
            <span key={n} className="flex h-7 shrink-0 items-center gap-1 rounded-lg bg-surface2 pl-1 pr-2.5">{n}<button onClick={() => setPicked((p) => p.filter((x) => x !== n))} aria-label={`حذف ${n}`} className="grid h-5 w-5 place-items-center rounded text-muted hover:text-ink">{I('M6 6l12 12M18 6 6 18', 11)}</button></span>))}
            {picked.length > 6 && <span className="shrink-0 text-muted">و <span className="num">{fa(picked.length - 6)}</span> نماد دیگر</span>}
          </div>
          <span className="text-muted"><b className="num text-ink">{fa(rows.length)}</b> پیشنهاد</span>
        </div>
        {!picked.length ? <EmptyState icon="list" t="نمادی انتخاب نشده" d="برای دیدن پیشنهادها، دست‌کم یک نماد پایه انتخاب کنید." />
        : rows.length ? (
          <div className="scroll-y min-h-0 flex-1 overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead><tr>{cols.map((c, i) => <th key={i} className="sticky top-0 z-10 whitespace-nowrap border-b border-line bg-surface px-3 py-2.5 text-center text-[11px] font-medium text-muted">{c.s ? <SortHead label={c.h} k={c.s} s={so} toggle={toggle} /> : c.h}</th>)}</tr></thead>
              <tbody>{sorted.map((x, i) => <tr key={x.c.sym + (x.c2?.sym || '') + i} onClick={() => setChart(x)} className="cursor-pointer border-b border-line/60 transition-colors hover:bg-surface2/50">{cols.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-2.5 text-center">{c.chart
                ? <span title="نمودار سود و زیان" className="mx-auto grid h-8 w-8 place-items-center rounded-lg text-brand-light">{I('M3 17l5-5 4 3 8-8M3 21h18', 18)}</span> : c.f(x)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        ) : <EmptyState icon="chart" t="پیشنهادی پیدا نشد" d="برای نمادهای انتخاب‌شده در حال حاضر قراردادی مناسب این استراتژی نیست. نمادهای دیگری انتخاب کنید." />}
      </>}
      <Modal side open={!!chart} onClose={() => setChart(null)} title={chart ? `نمودار ${s.k === 'covered' ? 'فروش' : 'خرید'} ${chart.c.sym}${chart.c2 ? ` و خرید ${chart.c2.sym}` : ''}` : ''}>
        {chart && <Payoff s={s.k} x={chart} />}
      </Modal>
    </div>
  )
}

function ContractDetail({ c }) {
  const rows = [['نماد پایه', `${c.name} · ${fa(c.P)}`], ['قیمت اعمال', fa(c.K)], ['سررسید', `${c.date} (${fa(c.days)} روز)`], ['وضعیت', c.itm ? 'در سود (ITM)' : 'زیان (OTM)'],
    ['آخرین قیمت', fa(c.last)], ['قیمت پایانی', fa(c.close)], ['بهترین تقاضا', `${fa(c.bid)} · ${fa(c.bidV)}`], ['بهترین عرضه', `${fa(c.ask)} · ${fa(c.askV)}`],
    ['قیمت سر به سر', fa(c.be)], ['اهرم', fa(c.lev)], ['حجم معاملات', fa(c.vol)], ['موقعیت باز', fa(c.oi)]]
  return <div>
    <div className="mb-4 grid grid-cols-2 overflow-hidden rounded-2xl border border-line text-xs">{rows.map(([k, v], i) => (
      <div key={k} className={`flex items-center justify-between gap-2 px-3 py-2.5 ${i % 2 ? 'border-r border-line' : ''} ${i > 1 ? 'border-t border-line' : ''}`}><span className="text-muted">{k}</span><b className={`num ${k === 'وضعیت' ? (c.itm ? 'text-up' : 'text-down') : ''}`}>{v}</b></div>))}</div>
    <b className="mb-1 block text-sm">نمودار سود و زیان خرید این قرارداد</b>
    <Payoff s={c.side === 'c' ? 'longcall' : 'longput'} x={{ c }} />
  </div>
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
