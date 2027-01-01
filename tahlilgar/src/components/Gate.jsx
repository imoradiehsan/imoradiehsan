import Sep from './Sep'
import GL from './glyphs'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Modal } from './SitePanel'
import { useSession, NEED_AUTH, NEED_PLAN, planBlocked } from '../data/session'

const Lock = ({ s = 28 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL.lock} /></svg>
const Crown = ({ s = 28 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL.crown} /></svg>

// full-height card shown instead of a page the user may not open
export function GateCard({ kind, name, compact, noCta, plans }) {
  const guest = kind === 'auth'
  return (
    <div className={`grid h-full place-items-center p-6 text-center ${compact ? 'pt-[var(--gate-top,72px)]' : 'min-h-[320px]'}`}>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-sm">
        <span className={`mx-auto grid h-16 w-16 place-items-center rounded-3xl ${guest ? 'bg-brand/10 text-brand-light' : 'bg-amber-400/15 text-amber-400'}`}>{guest ? <Lock /> : <Crown />}</span>
        <h3 className="mt-4 text-lg font-extrabold">{guest ? 'برای ادامه وارد شوید' : 'مخصوص اشتراک‌های ویژه'}</h3>
        <p className="mt-2 text-sm leading-7 text-muted">{guest ? `${name ? `«${name}» ` : 'این بخش '}به حساب کاربری نیاز دارد. ورود فقط با شماره موبایل و چند ثانیه طول می‌کشد.` : `${name ? `«${name}» ` : 'این امکان '}در اشتراک فعلی شما فعال نیست. با خرید اشتراک ${plans || 'نقره‌ای یا طلایی'} به آن دسترسی پیدا کنید.`}</p>
        {noCta ? null : <button onClick={() => window.dispatchEvent(new CustomEvent(guest ? 'logout' : 'open-feature', { detail: 'sub' }))} className="mt-5 h-11 w-full rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">{guest ? 'ورود / ثبت‌نام' : 'مشاهده اشتراک‌ها'}</button>}
      </motion.div>
    </div>
  )
}

// wraps a page: guest → sign-in card, free plan → upgrade card
export default function Gate({ k, name, children, compact }) {
  const s = useSession()
  if (s.guest && NEED_AUTH.has(k)) return <GateCard kind="auth" name={name} compact={compact} noCta />
  if (planBlocked(k, s)) return <GateCard kind="plan" name={name} compact={compact} noCta={k in FEAT} plans={FEAT[k]?.plans.join(' یا ') || NEED_PLAN[k]} />
  return children
}

// one-screen landing shown in the left panel for a feature the current plan does not include
const FEAT = {
  filter: {
    tag: 'فیلترنویسی', title: 'نمادهای مناسب را', accent: 'بازار برایتان پیدا کند',
    d: 'شرط‌های دلخواهتان را کنار هم بچینید؛ ورود پول، قدرت خریدار، حجم مشکوک یا عبور از میانگین. فیلتر در هر لحظه کل بازار را می‌گردد و نمادهای مطابق را نشان می‌دهد.',
    pts: ['بیش از ۴۰ شرط آماده و ترکیب‌پذیر', 'اجرای زنده در طول بازار', 'اعتبارسنجی فیلتر روی روزهای گذشته'],
    plans: ['نقره‌ای', 'طلایی'],
    demo: { head: 'فیلتر: ورود پول هوشمند', rows: [['ورود پول حقیقی', 'بیش از ۵ میلیارد'], ['قدرت خریدار', 'بیش از ۲'], ['حجم', 'بالای میانگین ماه']], out: ['فولاد', 'شپنا', 'وبملت', 'خودرو'] },
  },
  strategy: {
    tag: 'استراتژی', title: 'ایده معاملاتی‌تان را', accent: 'پیش از خرید بسنجید',
    d: 'قانون ورود و خروج را تعریف کنید و ببینید در گذشته چه نتیجه‌ای داشته است؛ بازده، بیشترین افت و درصد معاملات موفق، همه در یک نگاه.',
    pts: ['استراتژی‌های آماده و شخصی', 'آزمون روی سابقه معاملات', 'هشدار هنگام صدور سیگنال'],
    plans: ['نقره‌ای', 'طلایی'],
    demo: { head: 'استراتژی: شکست مقاومت', rows: [['بازده', '+۴۸٪'], ['بیشترین افت', '−۹٪'], ['معاملات موفق', '۶۳٪']], curve: true },
  },
  // the option section has a landing per locked part
  optMap: {
    tag: 'نقشه بازار آپشن', title: 'کل بازار آپشن را', accent: 'در یک نگاه ببینید',
    d: 'هر خانه یک قرارداد است؛ بزرگی آن ارزش معاملات و رنگش تغییر قیمت را نشان می‌دهد. بی‌درنگ می‌بینید پول کجا جمع شده و کدام قراردادها داغ‌اند.',
    pts: ['قراردادهای پرمعامله', 'گروه‌بندی بر اساس صنعت', 'تنظیم رنگ و اندازه'],
    plans: ['آپشن'], demo: { head: 'نقشه بازار آپشن' },
  },
  optChain: {
    tag: 'زنجیره آپشن', title: 'همه قراردادهای یک نماد را', accent: 'کنار هم مقایسه کنید',
    d: 'اختیار خرید و فروش هر قیمت اعمال روبه‌روی هم می‌نشینند. سررسید را انتخاب کنید و مناسب‌ترین قرارداد را با چند کلیک پیدا کنید.',
    pts: ['خرید و فروش روبه‌روی هم', 'تفکیک سررسیدها', 'نمودار سود و زیان'],
    plans: ['آپشن'], demo: { head: 'زنجیره آپشن اهرم' },
  },
  alert: {
    tag: 'هشدار هوشمند', title: 'بازار را لحظه‌به‌لحظه نپایید؛', accent: 'ما خبرتان می‌کنیم',
    d: 'برای هر نماد شرط بسازید؛ از بین رفتن صف، عبور قیمت از یک عدد یا حجم مشکوک. همان لحظه اعلان یا پیامک می‌گیرید.',
    pts: ['هشدار قیمت، صف و حجم', 'اعلان داخل برنامه و پیامک', 'ویرایش و حذف در هر لحظه'],
    plans: ['طلایی'],
    demo: { head: 'هشدارهای امروز', rows: [['فولاد', 'قیمت از ۶٬۵۰۰ گذشت'], ['خودرو', 'صف خرید از بین رفت'], ['شپنا', 'حجم ۳ برابر میانگین']] },
  },
}
// analysis tools that start with the bronze plan
const TOOLS = {
  sr: ['حمایت و مقاومت', 'نقطه‌های برگشت قیمت را', 'پیش از رسیدن بشناسید', 'سطح‌های مهم هر نماد خودکار رسم می‌شوند تا ببینید قیمت کجا معمولاً می‌ایستد، برمی‌گردد یا از آن عبور می‌کند.', ['رسم خودکار سطح‌ها', 'بازه ۱ تا ۱۲ ماهه', 'فهرست نمادهای نزدیک سطح'], 'فولاد، حمایت و مقاومت'],
  pullback: ['پولبک', 'ورود بعد از شکست را', 'به‌موقع پیدا کنید', 'نمادهایی را ببینید که سطح مهمی را شکسته‌اند و به همان سطح برگشته‌اند؛ جایی که خیلی از معامله‌گران دنبال ورود دوباره‌اند.', ['پولبک‌های فعلی و گذشته', 'نمایش سطح روی نمودار', 'فهرست به‌روز نمادها'], 'شپنا، پولبک به سطح شکسته‌شده'],
  patterns: ['الگوها', 'الگوهای نمودار را', 'بدون جست‌وجوی دستی ببینید', 'پرچم، کنج و مثلث در نمودار نمادها پیدا می‌شوند و روی همان نمودار نمایش داده می‌شوند.', ['شناسایی خودکار الگو', 'رسم الگو روی نمودار', 'تفکیک صعودی و نزولی'], 'وبملت، الگوی مثلث'],
  diverge: ['واگرایی', 'اختلاف قیمت و اندیکاتور را', 'زودتر از بازار ببینید', 'وقتی قیمت کف پایین‌تر می‌سازد ولی اندیکاتور بالا می‌رود، احتمال برگشت روند بیشتر است. این نمادها را یک‌جا ببینید.', ['واگرایی مثبت و منفی', 'مقایسه با اندیکاتور', 'فهرست به‌روز نمادها'], 'خودرو، واگرایی مثبت'],
  growth: ['مستعد رشد', 'نمادهای آماده برگشت را', 'کنار هم ببینید', 'نمادهایی که روی حمایت نشانه برگشت داده‌اند، مثل کندل چکش، ماروبوزو یا واگرایی، در یک فهرست جمع می‌شوند تا بررسی را از آن‌ها شروع کنید.', ['چکش، ماروبوزو و واگرایی', 'بازه حمایت هر نماد', 'ورود مستقیم به نمودار'], 'نشانه‌های برگشت', [['فملی', 'چکش روی حمایت'], ['شپنا', 'ماروبوزو صعودی'], ['وبملت', 'واگرایی مثبت']]],
  trend: ['روند بازار', 'حال‌وهوای کل بازار را', 'در یک صفحه ببینید', 'شاخص کل، ورود و خروج پول حقیقی و قدرت خریدار و فروشنده را کنار هم ببینید و با روزهای قبل مقایسه کنید.', ['جریان پول حقیقی', 'خرید در برابر فروش', 'سابقه روزهای گذشته'], 'روند امروز بازار'],
  holders: ['سهامداران عمده', 'خرید و فروش بزرگان را', 'دنبال کنید', 'ببینید سهامداران عمده هر نماد چه کسانی‌اند و سهمشان کم شده یا زیاد؛ ورود و خروج‌های بزرگ از چشمتان دور نمی‌ماند.', ['تغییر سهم هر سهامدار', 'ورود و خروج‌های تازه', 'سابقه هر نماد'], 'تغییرات سهامداران', [['صندوق سرمایه‌گذاری', '+۱٫۲٪'], ['شرکت سرمایه‌گذاری', '−۰٫۸٪'], ['سهامدار حقیقی', '+۰٫۴٪']]],
}
for (const [k, [tag, title, accent, d, pts, head, rows]] of Object.entries(TOOLS)) FEAT[k === 'trend' ? k : 't:' + k] = { tag, title, accent, d, pts, plans: ['برنزی', 'نقره‌ای', 'طلایی'], planText: 'از اشتراک برنزی', demo: { head, rows, chart: rows ? null : k } }
// cheapest plan price that includes a feature (plans come as Persian names)
const PLAN_PRICE = { 'برنزی': 140000, 'نقره‌ای': 280000, 'طلایی': 560000, 'آپشن': 390000 }
const faN = (n) => n.toLocaleString('fa-IR')
export const fromPrice = (plans) => { const v = String(plans).split(/ یا | و |،/).map((x) => PLAN_PRICE[x.trim()]).filter(Boolean); return faN(v.length ? Math.min(...v) : PLAN_PRICE['برنزی']) }

// looping previews: each one shows the feature doing its job
function useTick(ms, n) { const [t, setT] = useState(0); useEffect(() => { const id = setInterval(() => setT((x) => (x + 1) % n), ms); return () => clearInterval(id) }, [ms, n]); return t }
const ICO = {
  bell: <path d={GL.bell} />,
  up: <path d={GL['trend-up']} />,
  queue: <path d={GL.queue} />,
  vol: <path d={GL['volume-bars']} />,
}
const svg = (d, s = 16) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
function AlertDemo() {
  const FEED = [['فولاد', 'قیمت از ۶٬۵۰۰ گذشت', 'up', 'up'], ['خودرو', 'صف خرید از بین رفت', 'queue', 'down'], ['شپنا', 'حجم ۳ برابر میانگین', 'vol', 'brand'], ['وبملت', 'ورود پول حقیقی ۱۲ میلیارد', 'up', 'up']]
  const t = useTick(2200, FEED.length)
  const shown = [0, 1, 2].map((k) => FEED[(t - k + FEED.length * 3) % FEED.length])
  return (
    <div className="space-y-2.5">
      {shown.map(([s, m, ic, c], k) => (
        <motion.div key={s + t} layout initial={k === 0 ? { opacity: 0, y: -24, scale: .96 } : false} animate={{ opacity: 1 - k * .28, y: 0, scale: 1 - k * .03 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="flex items-center gap-3 rounded-2xl border border-line bg-surface/90 px-4 py-3 shadow-lg">
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${c === 'up' ? 'bg-up/15 text-up' : c === 'down' ? 'bg-down/15 text-down' : 'bg-brand/15 text-brand-light'}`}>{svg(ICO[ic])}</span>
          <span className="min-w-0 flex-1"><b className="block text-sm">{s}</b><span className="block truncate text-xs text-muted">{m}</span></span>
          <span className="text-[11px] text-muted">همین حالا</span>
        </motion.div>))}
    </div>
  )
}
function FilterDemo() {
  const ALL = ['فولاد', 'کگل', 'شپنا', 'خساپا', 'وبملت', 'فملی', 'خودرو', 'شستا', 'تاپیکو', 'فارس', 'رمپنا', 'وتجارت']
  const HIT = new Set(['فولاد', 'شپنا', 'وبملت', 'خودرو'])
  const t = useTick(260, ALL.length + 8)
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5">{[['ورود پول حقیقی', '> ۵ میلیارد'], ['قدرت خریدار', '> ۲'], ['حجم', '> میانگین ماه']].map(([a, b]) => <span key={a} className="rounded-lg border border-line bg-surface/80 px-2.5 py-1 text-[11px]"><span className="text-muted">{a} </span><b className="num">{b}</b></span>)}</div>
      <div className="grid grid-cols-3 gap-1.5">
        {ALL.map((s, i) => { const done = i < t, hit = done && HIT.has(s), cur = i === t
          return <motion.span key={s} animate={{ scale: cur ? 1.06 : 1 }} className={`relative rounded-lg border px-2 py-2 text-center text-xs font-bold transition-colors duration-300 ${hit ? 'border-up/50 bg-up/15 text-up' : cur ? 'border-brand/60 bg-brand/10 text-brand-light' : done ? 'border-line bg-surface/40 text-muted/60' : 'border-line bg-surface/80 text-muted'}`}>{s}{hit && <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -left-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-up text-[9px] text-white">✓</motion.i>}</motion.span> })}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs"><span className="text-muted">در حال بررسی کل بازار…</span><b className="num text-up">{faN(ALL.slice(0, t).filter((s) => HIT.has(s)).length)} نماد پیدا شد</b></div>
    </div>
  )
}
function StrategyDemo() {
  const t = useTick(4200, 2)
  const d = 'M0 86 L30 80 L60 84 L90 66 L120 70 L150 52 L180 58 L210 38 L240 42 L270 24 L300 14'
  return (
    <div>
      <div className="relative h-36" dir="ltr">
        <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgb(var(--up))" stopOpacity=".28" /><stop offset="1" stopColor="rgb(var(--up))" stopOpacity="0" /></linearGradient></defs>
          {[25, 50, 75].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgb(var(--line))" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />)}
          <motion.path key={'a' + t} d={d + ' L300 100 L0 100Z'} fill="url(#sg)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: .8 }} />
        </svg>
        <Wipe key={'l' + t} duration={1.8}><svg viewBox="0 0 300 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible"><path d={d} fill="none" stroke="rgb(var(--up))" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" /></svg></Wipe>
        {[[30, 20, 'خرید'], [62, 44, 'فروش'], [70, 30, 'خرید']].map(([x, b, l], k) => (
          <motion.span key={l + k + t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 + k * .45 }} style={{ left: x + '%', bottom: b + '%' }}
            className={`absolute -translate-x-1/2 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white ${l === 'خرید' ? 'bg-up' : 'bg-down'}`}>{l}</motion.span>))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">{[['بازده', '+۴۸٪', 'text-up'], ['بیشترین افت', '−۹٪', 'text-down'], ['معاملات موفق', '۶۳٪', '']].map(([a, b, c]) => <div key={a} className="rounded-xl border border-line bg-surface/80 px-3 py-2"><span className="block text-[11px] text-muted">{a}</span><b className={`num text-base ${c}`}>{b}</b></div>)}</div>
    </div>
  )
}
function OptMapDemo() {
  // name, column span, row span, change per step
  const T = [['ضهرم۱۱', 3, 2, [8.2, 9.1, 7.4]], ['ضخود۱۰', 2, 1, [-4.1, -5.6, -2.8]], ['ضسپا۱۲', 1, 1, [2.4, -.6, 1.9]], ['طهرم۱۱', 1, 1, [-6.3, -7.2, -5.1]], ['ضملی۱۰', 2, 1, [3.7, 4.9, 5.8]], ['ضستا۱۱', 2, 1, [1.2, 2.6, -.9]], ['طخود۱۲', 2, 1, [5.4, 6.8, 3.3]], ['ضملت۱۰', 2, 1, [-1.8, .7, 2.2]]]
  const t = useTick(1900, 3)
  return <div className="grid h-52 grid-cols-6 grid-rows-3 gap-1">{T.map(([n, w, h, v]) => { const c = v[t]
    return <span key={n} style={{ gridColumn: `span ${w}`, gridRow: `span ${h}`, backgroundColor: `color-mix(in srgb, rgb(var(${c >= 0 ? '--up' : '--down'})) ${Math.round(18 + Math.min(8, Math.abs(c)) * 5)}%, rgb(var(--surface)))` }} className="grid min-w-0 place-content-center rounded-lg text-center transition-colors duration-700"><b className={`truncate ${h > 1 ? 'text-lg' : 'text-[11px]'}`}>{n}</b><span dir="ltr" className={`num ${h > 1 ? 'text-sm' : 'text-[10px]'}`}>{pct(c)}</span></span> })}</div>
}
const pct = (c) => (c >= 0 ? '+' : '−') + Math.abs(c).toLocaleString('fa-IR', { minimumFractionDigits: 1 }) + '٪'
function OptChainDemo() {
  const ROWS = [[24000, 4120, 6.1, 310, -8.2], [26000, 2680, 7.4, 790, -5.9], [28000, 1540, 8.2, 1620, -5.4], [30000, 760, 4.3, 2910, -3.7]]
  const t = useTick(1700, ROWS.length)
  const cell = (p, c) => <span className="flex items-baseline justify-between gap-2"><b className="num">{faN(p)}</b><span dir="ltr" className={`num text-[11px] ${c >= 0 ? 'text-up' : 'text-down'}`}>{pct(c)}</span></span>
  return (
    <div className="text-xs">
      <div className="grid grid-cols-[1fr_76px_1fr] gap-3 px-3 pb-2 text-center text-[11px]"><span className="text-up">اختیار خرید</span><span className="text-muted">قیمت اعمال</span><span className="text-down">اختیار فروش</span></div>
      <div className="space-y-1.5">{ROWS.map(([k, a, ac, b, bc], i) => (
        <div key={k} className={`grid grid-cols-[1fr_76px_1fr] items-center gap-3 rounded-xl border px-3 py-3 transition-colors duration-500 ${i === t ? 'border-brand/40 bg-brand/10' : 'border-line'}`}>{cell(a, ac)}<b className="num rounded-lg bg-surface2/70 py-1 text-center">{faN(k)}</b>{cell(b, bc)}</div>))}</div>
    </div>
  )
}
const DEMO = { alert: AlertDemo, filter: FilterDemo, strategy: StrategyDemo, optMap: OptMapDemo, optChain: OptChainDemo }
const PT_ICO = [<path d={GL.star} />, <path d={GL.lightning} />, <path d={GL.clock} />]

// what a guest sees in the left panel for the sections that only need an account (sample data, same landing as the plan ones)
const GUEST = {
  port: { tag: 'پرتفوی', title: 'سود و زیان سهم‌هایتان را', accent: 'یک‌جا ببینید', d: 'خریدهایتان را ثبت کنید تا ارزش روز، بازده روز و سود کل دارایی همیشه جلوی چشمتان باشد.', pts: ['بازده روز و سود کل', 'چند پرتفوی جدا', 'ویرایش و حذف ساده'], demo: { head: 'پرتفوی نمونه', rows: [['فولاد', '+۱۲٫۴٪'], ['شپنا', '−۲٫۱٪'], ['وبملت', '+۶٫۸٪']] } },
  watch: { tag: 'دیده‌بان', title: 'نمادهای مهم‌تان را', accent: 'زیر نظر بگیرید', d: 'فهرست نمادهای دلخواهتان را بسازید و قیمت، حجم و روند هر کدام را کنار هم دنبال کنید.', pts: ['چند فهرست جدا', 'نمای جدول و تابلو', 'چیدمان دلخواه ستون‌ها'], demo: { head: 'دیده‌بان نمونه', rows: [['فولاد', '۶٬۴۲۰'], ['فملی', '۷٬۱۸۰'], ['خودرو', '۲٬۸۶۴']] } },
  social: { tag: 'شبکه اجتماعی', title: 'تحلیل‌های فعالان بازار را', accent: 'بخوانید و بنویسید', d: 'کاربران دلخواهتان را دنبال کنید، دیدگاهتان را درباره هر نماد بنویسید و پاسخ بگیرید.', pts: ['دنبال کردن تحلیل‌گران', 'انتشار نظر و استوری', 'پاسخ و گفتگو'], demo: { head: 'گفتگوی نمونه', rows: [['فولاد', '۲۴ دیدگاه تازه'], ['خودرو', '۱۸ دیدگاه تازه'], ['شپنا', '۹ دیدگاه تازه']] } },
  option: { tag: 'آپشن', title: 'بازار آپشن را', accent: 'ساده و یک‌جا دنبال کنید', d: 'نقشه بازار آپشن، زنجیره قراردادهای هر نماد و راهنمای انتخاب استراتژی در یک بخش کنار هم هستند.', pts: ['نقشه بازار آپشن', 'زنجیره قراردادها', 'آموزش و گفتگو'], demo: { head: 'زنجیره نمونه', rows: [['اختیار خرید اهرم', '+۸٫۲٪'], ['اختیار فروش اهرم', '−۵٫۴٪'], ['اختیار خرید خودرو', '+۳٫۱٪']] } },
  settings: { tag: 'تنظیمات', title: 'برنامه را', accent: 'به سلیقه خودتان بچینید', d: 'اعلان‌ها، واحد نمایش، رنگ‌ها، اندازه نوشته و امنیت حساب را از یک جا تنظیم کنید.', pts: ['ظاهر و اندازه نوشته', 'اعلان و ساعت سکوت', 'امنیت و دستگاه‌ها'], demo: { head: 'تنظیمات نمونه', rows: [['پوسته', 'تیره'], ['هشدار قیمت', 'روشن'], ['ورود دو مرحله‌ای', 'روشن']] } },
  inbox: { tag: 'صندوق پیام', title: 'پیام‌های مهم را', accent: 'از دست ندهید', d: 'خبرهای برنامه، نتیجه هشدارها و پیام‌های حساب شما در یک صندوق مرتب جمع می‌شوند.', pts: ['همه پیام‌ها یک‌جا', 'نشان پیام تازه', 'حذف ساده'], demo: { head: 'صندوق نمونه', rows: [['هشدار قیمت', 'فولاد به هدف رسید'], ['پشتیبانی', 'پاسخ داده شد'], ['بازار', 'خلاصه امروز']] } },
  credit: { tag: 'اعتبار', title: 'اعتبار حسابتان را', accent: 'شفاف ببینید', d: 'موجودی اعتبار و سابقه تراکنش‌های حسابتان را همین‌جا دنبال کنید.', pts: ['موجودی لحظه‌ای', 'سابقه تراکنش‌ها', 'استفاده در خرید اشتراک'], demo: { head: 'اعتبار نمونه', rows: [['افزایش اعتبار', '+۲۰۰٬۰۰۰'], ['خرید اشتراک', '−۱۴۰٬۰۰۰'], ['مانده', '۶۰٬۰۰۰ تومان']] } },
  sub: { tag: 'اشتراک', title: 'اشتراکی را بردارید که', accent: 'به کارتان می‌آید', d: 'از حذف تبلیغات تا فیلتر، هشدار و استراتژی بیشتر؛ پس از ورود، پلن‌ها را مقایسه و انتخاب کنید.', pts: ['پلن‌های متنوع', 'دوره ۱، ۳ و ۱۲ ماهه', 'مقایسه کامل امکانات'], demo: { head: 'شروع قیمت ماهانه', rows: [['برنزی', '۱۴۰٬۰۰۰ تومان'], ['نقره‌ای', '۲۸۰٬۰۰۰ تومان'], ['طلایی', '۵۶۰٬۰۰۰ تومان']] } },
  support: { tag: 'پشتیبانی', title: 'سوالتان را بپرسید،', accent: 'جوابش همین‌جا می‌آید', d: 'درخواست ثبت کنید و پاسخ پشتیبانی را در همین بخش ببینید. همه درخواست‌های قبلی هم می‌مانند.', pts: ['ثبت درخواست ساده', 'پیگیری پاسخ', 'سوالات پرتکرار'], demo: { head: 'درخواست‌های نمونه', rows: [['راهنمای فیلتر', 'پاسخ داده شد'], ['فعال‌سازی اشتراک', 'در حال بررسی'], ['ورود به حساب', 'پاسخ داده شد']] } },
}
GUEST.profile = GUEST.social
// a price line that draws itself, with the lines the tool adds: [x1, y1, x2, y2, tone, label]
const CHARTS = {
  trend: ['M0 70 L30 58 L60 64 L95 40 L130 46 L165 28 L200 34 L240 18 L270 24 L300 10', [[0, 50, 300, 50, 'brand', 'شروع روز']], 'M0 88 L30 84 L60 90 L95 76 L130 80 L165 68 L200 74 L240 62 L270 66 L300 58'],
  sr: ['M0 60 L25 78 L45 40 L70 22 L95 48 L120 79 L150 50 L180 21 L210 46 L240 78 L270 52 L300 34', [[0, 20, 300, 20, 'down', 'مقاومت'], [0, 80, 300, 80, 'up', 'حمایت']]],
  pullback: ['M0 84 L30 62 L55 74 L85 52 L110 64 L145 24 L170 18 L205 49 L235 34 L265 20 L300 8', [[0, 51, 300, 51, 'brand', 'سطح شکسته‌شده']]],
  patterns: ['M0 90 L30 14 L70 76 L110 26 L148 66 L182 35 L212 56 L240 42 L270 22 L300 6', [[30, 13, 240, 43, 'brand', 'مثلث'], [0, 92, 240, 47, 'brand']]],
  diverge: ['M0 12 L30 26 L60 46 L90 30 L130 38 L180 58 L215 38 L250 42 L300 22', [[60, 48, 180, 60, 'down', 'کف پایین‌تر'], [60, 92, 180, 80, 'up', 'اندیکاتور بالاتر']], 'M0 74 L30 82 L60 90 L90 76 L130 84 L180 78 L215 70 L250 74 L300 66'],
}
// uncovers a chart from left to right; a clip, because pathLength is measured wrongly with non-scaling strokes
const Wipe = ({ delay = 0, duration = 1.5, children }) => <motion.div className="absolute inset-0" initial={{ clipPath: 'inset(-10px 100% -10px -4px)' }} animate={{ clipPath: 'inset(-10px -4px -10px -4px)' }} transition={{ delay, duration, ease: 'easeOut' }}>{children}</motion.div>
function ChartDemo({ f }) {
  const t = useTick(5200, 2), [d, lines, ind] = CHARTS[f.demo.chart]
  const col = (c) => `rgb(var(--${c === 'brand' ? 'brand-light' : c}))`
  const box = 'absolute inset-0 h-full w-full overflow-visible', vb = { viewBox: '0 0 300 100', preserveAspectRatio: 'none', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  return (
    <div className="relative h-56" dir="ltr">
      <svg {...vb} className={box}>{[25, 50, 75].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgb(var(--line))" opacity=".6" vectorEffect="non-scaling-stroke" />)}</svg>
      <Wipe key={'p' + t}><svg {...vb} className={box}>
        <path d={d} stroke="rgb(var(--ink))" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {ind && <path d={ind} stroke="#F2C55C" strokeWidth="2" vectorEffect="non-scaling-stroke" />}</svg></Wipe>
      <Wipe key={'l' + t} delay={1.4} duration={.7}><svg {...vb} className={box}>{lines.map(([a, b, c, e, tone], i) => <path key={i} d={`M${a} ${b} L${c} ${e}`} stroke={col(tone)} strokeWidth="2" vectorEffect="non-scaling-stroke" />)}</svg></Wipe>
      {lines.map(([a, b, , , tone, l], i) => l && <motion.span key={l + t} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 + i * .25 }} style={{ left: `${a / 3}%`, top: `${b}%`, color: col(tone) }} className="absolute -translate-y-1/2 rounded-md border border-line bg-surface px-1.5 py-0.5 text-[11px] font-bold">{l}</motion.span>)}
    </div>
  )
}
function RowsDemo({ f }) {
  const t = useTick(1800, f.demo.rows.length)
  return <div className="space-y-2">{f.demo.rows.map(([a, v], i) => (
    <div key={a} className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm transition-colors duration-500 ${i === t ? 'border-brand/40 bg-brand/10' : 'border-line'}`}><b>{a}</b><span className={`num ${/^\+/.test(v) ? 'text-up' : /^−/.test(v) ? 'text-down' : 'text-muted'}`}>{v}</span></div>))}</div>
}

// trial: starts the free days right here; without it the button opens the plans page. paid: the free days are already used
export function FeatureLanding({ k, name, guest, trial, paid }) {
  const f = FEAT[k] || (guest && GUEST[k])
  if (!f) return <GateCard kind={guest ? 'auth' : 'plan'} name={name} />
  const rise = (d) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: .5, ease: [.2, .8, .2, 1] } })
  const go = () => window.dispatchEvent(guest ? new Event('logout') : new CustomEvent('open-feature', { detail: 'sub' }))
  const Demo = DEMO[k] || (f.demo.chart ? ChartDemo : RowsDemo)
  return (
    <div className="relative h-full overflow-hidden">
      {/* pattern + slow light, all unfiltered so it stays smooth */}
      <i aria-hidden className="plan-dots pointer-events-none absolute inset-0 opacity-[.18] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_50%,black,transparent)] dark:opacity-[.14]" style={{ filter: 'none' }} />
      <motion.i aria-hidden className="pointer-events-none absolute -left-40 top-1/2 h-[36rem] w-[36rem] -translate-y-1/2 rounded-full [background:radial-gradient(circle,rgb(var(--brand-light)/.22),transparent_65%)]" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.i aria-hidden className="pointer-events-none absolute -bottom-48 right-[20%] h-[28rem] w-[28rem] rounded-full [background:radial-gradient(circle,rgb(242_197_92/.14),transparent_65%)]" animate={{ x: [0, -40, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />

      <div className="relative mx-auto grid h-full max-w-[1240px] items-center gap-[clamp(20px,3.4vw,48px)] px-[clamp(20px,4vw,56px)] lg:grid-cols-[1fr_1fr]">
        <div>
          <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-bold backdrop-blur">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-[#F2C55C] to-[#C9922E] text-white">{guest ? <Lock s={12} /> : <Crown s={12} />}</span>{f.tag}<span className="text-muted"><Sep />{guest ? 'با حساب کاربری' : f.planText || `اشتراک ${f.plans.join(' و ')}`}</span></motion.span>
          <motion.h2 {...rise(.08)} className="mt-[min(24px,2.4vh)] text-balance text-[clamp(22px,min(2.7vw,4.6vh),42px)] font-black leading-[1.3] text-ink">{f.title}<br />
            <span className="relative inline-block">{f.accent}
              <svg aria-hidden viewBox="0 0 300 14" preserveAspectRatio="none" className="absolute -bottom-2 right-0 h-3 w-full overflow-visible"><motion.path d="M4 9 C 80 2, 180 14, 296 5" fill="none" stroke="rgb(var(--brand-light))" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .6, duration: .8, ease: 'easeOut' }} /></svg>
            </span></motion.h2>
          <motion.p {...rise(.16)} className="mt-[min(24px,2.6vh)] max-w-lg text-pretty text-[clamp(13px,1.9vh,15px)] leading-[2.05] text-muted">{f.d}</motion.p>
          <motion.div {...rise(.24)} className="mt-[min(24px,2.4vh)] grid max-w-lg grid-cols-3 gap-2">
            {f.pts.map((t, i) => <div key={t} className="rounded-2xl border border-line bg-surface/60 p-[min(12px,1.3vh)] backdrop-blur"><span className="grid h-8 w-8 place-items-center rounded-lg bg-brand/10 text-brand-light">{svg(PT_ICO[i], 15)}</span><span className="mt-1.5 block text-balance text-[12px] font-bold leading-5">{t}</span></div>)}
          </motion.div>
          <motion.div {...rise(.32)} className="mt-[min(32px,3vh)] flex flex-wrap items-center gap-x-5 gap-y-3">
            <motion.button whileTap={{ scale: .97 }} onClick={trial || go} className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-2xl bg-brand px-7 font-bold text-white shadow-glow transition-colors hover:bg-brand-dark">
              <motion.i aria-hidden className="absolute inset-y-0 w-14 -skew-x-12 bg-white/20" initial={{ x: -260 }} animate={{ x: 260 }} transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }} />
              <span className="relative">{guest ? 'ورود / ثبت‌نام' : paid ? `خرید اشتراک ${f.plans[0]}` : 'شروع ۵ روز رایگان'}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="relative transition-transform group-hover:-translate-x-1"><path d={GL['arrow-left']} /></svg>
            </motion.button>
            {guest ? <span className="text-xs text-muted">فقط با شماره موبایل، در چند ثانیه</span> : <span className="text-xs text-muted">{paid ? 'از' : 'سپس از'} <b className="num text-ink">{fromPrice(f.plans.join(' یا '))}</b> تومان در ماه<Sep /><button onClick={go} className="font-bold text-brand-light hover:underline">مقایسه اشتراک‌ها</button></span>}
          </motion.div>
        </div>

        {/* the feature, working */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25, duration: .6, ease: [.2, .8, .2, 1] }} className="relative hidden lg:block">
          <div className="absolute -inset-6 rounded-[36px] border border-dashed border-line/70" aria-hidden />
          <div className="relative rounded-3xl border border-line bg-card/80 p-5 shadow-2xl backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <b className="text-sm">{f.demo.head}</b>
              <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-surface2/70 px-2 py-0.5 text-[11px] text-muted"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-up opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-up" /></span>نمونه</span>
            </div>
            <Demo f={f} />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

// one dialog for every in-page action that needs a paid plan
const S16 = (d) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
const PERKS = [
  [S16(<path d={GL['bar-chart']} />), 'همه ابزارهای تحلیل', 'پولبک، واگرایی، الگوها و حمایت و مقاومت'],
  [S16(<path d={GL.bell} />), 'هشدار لحظه‌ای', 'قیمت، صف و حجم، بدون نیاز به چک کردن بازار'],
  [S16(<path d={GL.filter} />), 'فیلتر و استراتژی', 'ساخت، اجرا و اعتبارسنجی روی داده‌ی گذشته'],
]
// the three features orbiting the crown
const ORBIT = [PERKS[0][0], PERKS[1][0], PERKS[2][0]]
export function PlanDialog() {
  const [ask, setAsk] = useState(null)
  useEffect(() => { const f = (e) => setAsk(e.detail); window.addEventListener('need-plan', f); return () => window.removeEventListener('need-plan', f) }, [])
  const go = () => { const g = ask.guest; setAsk(null); window.dispatchEvent(g ? new Event('logout') : new CustomEvent('open-feature', { detail: 'sub' })) }
  return (
    <Modal bare open={!!ask} onClose={() => setAsk(null)} title="ارتقای اشتراک">
      {ask && <div className="px-6 pb-5 pt-2">
        {/* illustration only: no text sits on the animated part */}
        <div className="relative mx-auto grid h-36 place-items-center">
          <i aria-hidden className="plan-dots absolute inset-0 rounded-3xl opacity-[.12] [mask-image:radial-gradient(circle_at_center,black_25%,transparent_70%)]" />
          <motion.i aria-hidden className="absolute h-28 w-28 rounded-full border border-dashed border-brand/30" animate={{ rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }} />
          <i aria-hidden className="absolute h-20 w-20 rounded-full bg-amber-400/20 blur-2xl" />
          {ORBIT.map((ic, k) => (
            <motion.span key={k} aria-hidden className="absolute left-1/2 top-1/2 -ml-[14px] -mt-[14px]" animate={{ rotate: [k * 120, k * 120 + 360] }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}>
              <motion.span className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-surface text-brand-light shadow-lg [&>svg]:h-3.5 [&>svg]:w-3.5" style={{ x: 56 }} animate={{ rotate: [-(k * 120), -(k * 120) - 360] }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}>{ic}</motion.span>
            </motion.span>))}
          <motion.span initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}
            className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#F2C55C] to-[#C9922E] text-white shadow-[0_10px_30px_-8px_rgba(242,197,92,.6)]">
            <motion.i aria-hidden className="absolute inset-y-0 w-6 -skew-x-12 bg-white/40 blur-[2px]" initial={{ x: -60 }} animate={{ x: 60 }} transition={{ duration: 1.1, delay: .6, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }} />
            <Crown s={30} /></motion.span>
        </div>

        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand-light">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={GL.lock} /></svg>{ask.name}</span>
          <h3 className="mt-3 text-lg font-black leading-7 text-ink">{ask.limit ? <>برای تعداد بیشتر، اشتراک {ask.plans} بگیرید</> : <>این امکان در اشتراک {ask.plans} است</>}</h3>
          <p className="mt-1 text-[13px] leading-6 text-muted">با اشتراک، همه‌ی ابزارهای حرفه‌ای تحلیل‌گر برایتان باز می‌شود.</p>
        </div>

        <ul className="mt-5 space-y-1">
          {PERKS.map(([ic, t, d], k) => (
            <motion.li key={t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + k * .06 }} className="flex items-center gap-3 rounded-xl px-1 py-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface2 text-brand-light">{ic}</span>
              <span className="min-w-0"><b className="block text-sm text-ink">{t}</b><span className="block text-xs text-muted">{d}</span></span>
            </motion.li>))}
        </ul>

        <motion.button whileTap={{ scale: .98 }} onClick={go} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand font-bold text-white transition-colors hover:bg-brand-dark">
          {ask.guest ? 'ورود / ثبت‌نام' : 'شروع ۵ روز رایگان'}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={GL['chevron-left']} /></svg>
        </motion.button>
        {ask.guest ? <p className="mt-3 text-center text-xs text-muted">فقط با شماره موبایل، در چند ثانیه</p> : <p className="mt-3 text-center text-xs text-muted">
          سپس از <b className="num text-ink">{fromPrice(ask.plans)}</b> تومان در ماه<span className="mx-2 text-line">|</span><button onClick={go} className="font-bold text-brand-light hover:underline">مقایسه اشتراک‌ها</button>
        </p>}
      </div>}
    </Modal>
  )
}
