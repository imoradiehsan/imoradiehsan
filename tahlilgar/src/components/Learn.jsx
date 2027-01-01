import GL from './glyphs'
import { ico as _ico } from './Icon'
import { useMemo, useState, useSyncExternalStore } from 'react'
import { ChevronDown, Search, ArrowRight, Chart, Graph, Activity, Discovery, Category, Notification, Work, InfoCircle, Paper, Show, Swap } from 'react-iconly'
import { fa } from '../data/market'
import { motion } from 'framer-motion'

// shared selection: right panel picks, left panel shows
let st = { art: 0, faq: 0 }; const subs = new Set()
const setSt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useSt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)
const ico = (I, s = 20) => _ico(I, s)
const card = 'rounded-2xl border border-line bg-surface2/25 dark:bg-card'

/* ---------- education ---------- */
const CATS = [
  ['basic', 'مفاهیم بنیادی', InfoCircle, 'text-brand-light bg-brand/15'],
  ['sr', 'حمایت و مقاومت', Graph, 'text-up bg-up/15'],
  ['candle', 'کندل', Chart, 'text-down bg-down/15'],
  ['ind', 'اندیکاتورها', Activity, 'text-amber-400 bg-amber-400/15'],
  ['pattern', 'الگوها', Discovery, 'text-violet-400 bg-violet-400/15'],
  ['pull', 'پولبک', Swap, 'text-sky-400 bg-sky-400/15'],
  ['div', 'واگرایی', Show, 'text-pink-400 bg-pink-400/15'],
  ['app', 'قابلیت‌های برنامه', Category, 'text-brand-light bg-brand/15'],
  ['alert', 'هشدارها', Notification, 'text-amber-400 bg-amber-400/15'],
  ['holders', 'سهامداران عمده', Work, 'text-up bg-up/15'],
  ['option', 'آپشن', Paper, 'text-down bg-down/15'],
]

const OPT = (t, x, d) => ({ cat: 'option', t: `آپشن برای همه (${t})`, x, d })
export const ARTICLES = [
  { ...OPT('کسب سود اهرمی در بازار پرنوسان', '«کسب سود اهرمی در بازار پرنوسان» این امکان را به شما می‌دهد که از یک حرکت بزرگ قیمتی سهم سود ببرید، فارغ از اینکه آن حرکت به سمت بالا باشد یا پایین.', '۱۴۰۵/۰۶/۱۸'), full: true },
  OPT('سود مضاعف از سهامداری', '«سود مضاعف از سهامداری» این امکان را به شما می‌دهد که از سهمی که در اختیار دارید، علاوه بر رشد احتمالی قیمتش، یک درآمد اضافه نیز به دست آورید.', '۱۴۰۵/۰۶/۱۸'),
  OPT('کسب سود لحظه آخری', '«کسب سود لحظه آخری» این امکان را به شما می‌دهد که در آخرین لحظات مانده به سررسید یک اختیار خرید، سهم پایه را با تخفیف نسبت به قیمت بازار بخرید.', '۱۴۰۵/۰۶/۱۸'),
  OPT('خرید نسیه', '«خرید نسیه سهام» این امکان را به شما می‌دهد که با پرداخت مبلغی کوچک، قیمت امروز یک سهم را برای خودتان رزرو کنید و باقی مبلغ را در سررسید بپردازید.', '۱۴۰۵/۰۶/۱۸'),
  OPT('کسب سود در بازار نزولی', '«کسب سود در بازار نزولی» این امکان را به شما می‌دهد که بدون در اختیار داشتن یک سهم، از افت قیمت آن سود ببرید.', '۱۴۰۵/۰۶/۱۸'),
  OPT('بیمه سهام', 'با «بیمه سهام» می‌توانید سهمی را که دارید یا قصد خرید آن را دارید در برابر افت شدید قیمت بیمه کنید.', '۱۴۰۵/۰۶/۱۸'),
  { cat: 'basic', t: 'نکات قبل از خرید سهام', x: 'پس از انتخاب یک سهم از طرق مختلف مانند دریافت سیگنال از اطرافیان مطمئن، یا تحلیل به روش‌های متنوع، قبل از خرید سهم به نکات زیر هم توجه کنید.', d: '۱۳۹۹/۰۵/۰۴', by: 'علی میرآخورلی' },
  { cat: 'basic', t: 'استراتژی خرید و فروش پله‌ای', x: 'خرید پله‌ای روش‌های گوناگونی دارد اما ۳ روشی که بیشتر مرسوم هست و من معمولاً اگر بخواهم بصورت پله‌ای سهم بخرم از این روش‌ها استفاده می‌کنم.', d: '۱۳۹۹/۰۶/۱۸', by: 'علیرضا عباسی' },
  { cat: 'basic', t: 'افزایش سرمایه', x: 'درواقع افزایش سرمایه یکی از روش‌های تامین مالی شرکت‌هاست. آن‌ها برای اینکه بتوانند فعالیت‌های خود را توسعه دهند و قدرت رقابت خود را بالا ببرند از آن استفاده می‌کنند.', d: '۱۳۹۹/۰۲/۰۴' },
  { cat: 'basic', t: 'اختیار فروش تبعی چیست؟', x: 'به طور خلاصه هدف از انتشار این اوراق حمایت از قیمت سهم است، که در اصطلاح به آن بیمه سهام نیز گفته می‌شود. اختیار فروش جزء ابزارهای مشتقه است.', d: '۱۳۹۹/۰۷/۰۶' },
  { cat: 'basic', t: 'حق تقدم', x: 'در روش افزایش سرمایه از محل آورده‌ی نقدی به میزان درصد افزایش سرمایه، شرکت گواهینامه‌ی حق تقدم منتشر می‌کند که به پرتفوی سهامداران اضافه می‌شود.', d: '۱۳۹۹/۰۸/۲۶' },
].map((a, i) => ({ ...a, id: i }))

const Box = ({ tone = 'brand', children }) => (
  <div className={`my-4 rounded-xl border-r-4 p-4 text-sm leading-7 ${tone === 'up' ? 'border-up bg-up/10' : 'border-brand bg-brand/10'}`}>{children}</div>
)
const H2 = ({ children }) => <h2 className="mb-2 mt-7 text-lg font-bold">{children}</h2>
const Ul = ({ items }) => <ul className="list-disc space-y-1.5 pr-5 text-sm leading-7 text-ink/90">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>

function Payoff() {
  // long strangle payoff: puts at 50k, call at 62k, cost 1,418
  const W = 640, H = 220, x0 = 42, x1 = 69, y0 = -3, y1 = 9
  const X = (v) => 30 + (v - x0) / (x1 - x0) * (W - 50), Y = (v) => H - 30 - (v - y0) / (y1 - y0) * (H - 50)
  const f = (p) => Math.max(50 - p, 0) + Math.max(p - 62, 0) - 1.418
  const pts = []; for (let p = x0; p <= x1; p += .25) pts.push([p, f(p)])
  const seg = (s) => pts.filter(([, v]) => s ? v >= 0 : v <= 0)
  const path = (arr) => arr.map(([p, v], i) => `${i ? 'L' : 'M'}${X(p)},${Y(v)}`).join('')
  const left = pts.filter(([p, v]) => p < 56 && v >= 0), right = pts.filter(([p, v]) => p > 56 && v >= 0)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: 'ltr' }}>
      {[0, 5].map((v) => <g key={v}><line x1={30} x2={W - 20} y1={Y(v)} y2={Y(v)} className="stroke-line" /><text x={4} y={Y(v) + 4} className="fill-muted text-[10px]">{v ? '5,000' : '0'}</text></g>)}
      {[[48.582, 'سربه‌سر پایین', 'stroke-down fill-down'], [55.5, 'قیمت فعلی', 'stroke-muted fill-muted'], [63.418, 'سربه‌سر بالا', 'stroke-up fill-up']].map(([v, t, c]) => (
        <g key={t}><line x1={X(v)} x2={X(v)} y1={14} y2={H - 30} strokeDasharray="3 3" className={c.split(' ')[0]} /><text x={X(v)} y={10} textAnchor="middle" className={`${c.split(' ')[1]} text-[10px]`}>{t}</text></g>
      ))}
      <path d={path(seg(false))} fill="none" strokeWidth="2.5" className="stroke-down" />
      <path d={path(left)} fill="none" strokeWidth="2.5" className="stroke-up" /><path d={path(right)} fill="none" strokeWidth="2.5" className="stroke-up" />
      {[42, 51, 60, 69].map((v) => <text key={v} x={X(v)} y={H - 10} textAnchor="middle" className="fill-muted text-[10px]">{v}k</text>)}
    </svg>
  )
}

function Strangle() {
  const rows = [['هزینه اختیار فروش (طهرم۶۰۴۷)', '۵۱۸ ریال'], ['هزینه اختیار خرید (ضهرم۶۰۴۹)', '۹۰۰ ریال'], ['مجموع هزینه', '۱٬۴۱۸ ریال'], ['قیمت اعمال اختیار فروش', '۵۰٬۰۰۰ ریال'], ['قیمت اعمال اختیار خرید', '۶۲٬۰۰۰ ریال'], ['سر به سر پایین / بالا', '۴۸٬۵۸۲ / ۶۳٬۴۱۸ ریال'], ['اهرم', 'حدود ۳۹ برابر'], ['سررسید', '۱۴ روز دیگر']]
  return (
    <div className="text-sm leading-8 text-ink/90">
      <p>«کسب سود اهرمی در بازار پرنوسان» این امکان را به شما می‌دهد که از یک حرکت بزرگ قیمتی سهم سود ببرید، فارغ از اینکه آن حرکت به سمت بالا باشد یا پایین. کافی است سهم به‌اندازه کافی نوسان کند؛ جهت آن اهمیتی ندارد.</p>
      <Box tone="up"><b>مسیر دسترسی:</b> خانه ← آپشن ← آپشن برای همه ← <b>کسب سود اهرمی در بازار پرنوسان</b></Box>
      <H2>کسب سود اهرمی در بازار پرنوسان چیست؟</H2>
      <p>در آموزش‌های قبلی، شما یا فقط روی رشد سهم شرط می‌بستید («خرید نسیه سهام») یا فقط روی افت آن («کسب سود در بازار نزولی»). در این استراتژی، همزمان یک اختیار خرید و یک اختیار فروش روی یک سهم می‌خرید؛ یعنی همزمان روی هر دو جهت شرط می‌بندید.</p>
      <Ul items={['اگر قیمت سهم به‌شدت رشد کند ← سمت اختیار خرید شما سودآور می‌شود', 'اگر قیمت سهم به‌شدت افت کند ← سمت اختیار فروش شما سودآور می‌شود', 'اگر قیمت سهم تقریباً ثابت بماند ← هر دو اختیار بی‌ارزش می‌شوند و مجموع هزینه‌ای که پرداخته‌اید را از دست می‌دهید']} />
      <p className="mt-3">این استراتژی دو حالت دارد: اگر قیمت اعمال اختیار خرید و اختیار فروش با هم برابر باشد، به آن «استرادل» (Straddle) می‌گویند؛ اگر قیمت اعمال آن‌ها متفاوت باشد، به آن «استرنگل» (Strangle) می‌گویند.</p>
      <H2>یک مثال واقعی</H2>
      <p>فرض کنید نسبت به سهم <b>اهرم</b> که اکنون <b>۵۵٬۵۰۶ ریال</b> قیمت دارد، انتظار یک نوسان بزرگ دارید، اما نمی‌دانید قیمت بالا می‌رود یا پایین. تصمیم می‌گیرید همزمان اختیار فروش طهرم۶۰۴۷ و اختیار خرید ضهرم۶۰۴۹ را بخرید:</p>
      <div className={`${card} my-4 overflow-hidden`}>
        <div className="grid grid-cols-2 border-b border-line bg-surface2/40 px-4 py-2 text-xs font-bold text-muted"><span>مورد</span><span>مقدار</span></div>
        {rows.map(([a, b]) => <div key={a} className="grid grid-cols-2 border-b border-line px-4 py-2 last:border-0"><span>{a}</span><span className="num">{b}</span></div>)}
      </div>
      <p><b>حالت اول – رشد شدید قیمت</b> (برای مثال تا ۷۰٬۰۰۰ ریال): سود اختیار خرید = (۷۰٬۰۰۰ − ۶۲٬۰۰۰) − ۱٬۴۱۸ = <b>۶٬۵۸۲ ریال</b>؛ سودی حدود ۴٫۶ برابر مبلغی که پرداخته‌اید.</p>
      <p><b>حالت دوم – افت شدید قیمت</b> (برای مثال تا ۴۰٬۰۰۰ ریال): سود اختیار فروش = (۵۰٬۰۰۰ − ۴۰٬۰۰۰) − ۱٬۴۱۸ = <b>۸٬۵۸۲ ریال</b>؛ سودی حدود ۶ برابر مبلغی که پرداخته‌اید.</p>
      <p><b>حالت سوم – قیمت بین ۵۰٬۰۰۰ تا ۶۲٬۰۰۰ ریال بماند:</b> هر دو اختیار بی‌ارزش می‌شوند و تنها زیان شما همان ۱٬۴۱۸ ریال هزینه اولیه است.</p>
      <Box tone="up"><b>نتیجه:</b> حداکثر زیان شما محدود به همان هزینه اولیه است، اما هرچه سهم در هر یک از دو جهت بیشتر حرکت کند، سود شما بزرگ‌تر می‌شود.</Box>
      <H2>نمودار سود و زیان</H2>
      <div className={`${card} p-4`}><Payoff /></div>
      <p className="mt-2 text-xs text-muted">نمودار شکل V دارد: در دو طرف، سود شما رشد می‌کند؛ اما در وسط نمودار، زیان شما ثابت و محدود به مجموع هزینه اولیه (۱٬۴۱۸ ریال) باقی می‌ماند.</p>
      <H2>چه زمانی از این استراتژی استفاده کنید؟</H2>
      <Ul items={['زمانی که انتظار یک نوسان بزرگ در سهم دارید (مثلاً پیش از مجمع، گزارش مهم یا یک تصمیم اقتصادی تأثیرگذار) اما نسبت به جهت آن مطمئن نیستید', 'زمانی که می‌خواهید صرفاً از خودِ نوسان سود ببرید، نه از یک پیش‌بینی جهت‌دار']} />
      <H2>در چه شرایطی از این استراتژی استفاده نکنید؟</H2>
      <Ul items={['اگر انتظار دارید قیمت سهم نسبتاً ثابت بماند', 'اگر حرکتی که انتظارش را دارید آن‌قدر بزرگ نیست که از دو نقطه سربه‌سر عبور کند', 'اگر سررسید قرارداد کوتاه‌تر از بازه‌ای است که انتظار دارید نوسان در آن اتفاق بیفتد', 'اگر حجم قابل معامله (ستون «تعداد») بسیار پایین باشد']} />
      <div className={`${card} mt-5 p-4 text-muted`}>به بیان ساده: این استراتژی برای زمانی است که مطمئنید «اتفاقی بزرگ» در راه است، اما نمی‌دانید آن اتفاق سهم را بالا می‌برد یا پایین می‌آورد.</div>
    </div>
  )
}

const ArtRow = ({ a, open }) => (
  <button onClick={() => open(a)} className={`${card} flex w-full items-start gap-4 p-4 text-right transition-colors hover:border-brand/50`}>
    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-light">{ico(Paper, 24)}</span>
    <span className="min-w-0 flex-1">
      <b className="block text-sm">{a.t}</b>
      <span className="mt-1 line-clamp-2 block text-xs leading-6 text-muted">{a.x}</span>
      <span className="mt-1.5 flex gap-3 text-[11px] text-muted"><span className="num">{a.d}</span>{a.by && <span>نویسنده: {a.by}</span>}</span>
    </span>
  </button>
)

const Back = ({ onClick, t }) => <button onClick={onClick} className="mb-4 flex items-center gap-1.5 text-sm text-muted hover:text-ink">{ico(ArrowRight, 18)}{t}</button>

const Tabs = ({ v, set, items }) => (
  <div className="flex h-12 shrink-0 border-b border-line">
    {items.map(([k, t]) => <button key={k} onClick={() => set(k)} className={`relative flex-1 text-sm ${v === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>{t}{v === k && <i className="absolute inset-x-6 bottom-0 h-0.5 rounded-full bg-brand" />}</button>)}
  </div>
)
const SideRow = ({ on, onClick, children }) => <button onClick={onClick} className={`${card} block w-full p-3.5 text-right transition-colors ${on ? '!border-brand' : 'hover:border-brand/50'}`}>{children}</button>

const ArtRows = ({ arr }) => {
  const { art } = useSt()
  return <div className="space-y-2">{arr.map((a) => (
    <SideRow key={a.id} on={art === a.id} onClick={() => setSt({ art: a.id })}><b className="line-clamp-2 text-sm leading-6">{a.t}</b><span className="mt-1 block text-[11px] text-muted"><span className="num">{a.d}</span>{a.by && ` · ${a.by}`}</span></SideRow>))}</div>
}

// one category's articles, pushed as a page in the right panel (title and back live in the app bar)
export function LearnCat({ k }) {
  const items = ARTICLES.filter((a) => a.cat === k)
  return <div className="scroll-y h-full p-3">{items.length ? <ArtRows arr={items} /> : <div className={`${card} grid h-28 place-items-center text-xs text-muted`}>به‌زودی آموزش‌های این بخش اضافه می‌شود</div>}</div>
}

export function LearnSide({ push }) {
  return (
    <div className="scroll-y h-full p-3">
      <b className="mb-2 block px-1 text-xs text-muted">دسته‌بندی آموزش‌ها</b>
      <div className="grid grid-cols-3 gap-2">{CATS.map(([k, t, I, cl]) => (
        <button key={k} onClick={() => { const f = ARTICLES.find((a) => a.cat === k); if (f) setSt({ art: f.id }); push({ k: 'learnCat', c: k, title: `آموزش ${t}` }) }} className={`${card} flex flex-col items-center gap-1.5 px-1 py-3 transition-colors hover:border-brand/50`}>
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${cl}`}>{ico(I, 18)}</span><b className="truncate text-[11px]">{t}</b>
        </button>))}</div>
      <b className="mb-2 mt-5 block px-1 text-sm">آخرین آموزش‌ها</b>
      <ArtRows arr={ARTICLES.filter((a) => a.cat === 'option')} />
    </div>
  )
}

// one article's header and body (shared with the option lessons)
export function ArticleBody({ a }) {
  return <>
    <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] text-brand-light">{CATS.find((c) => c[0] === a.cat)[1]}</span>
    <h1 className="mt-3 text-xl font-bold leading-9">{a.t}</h1>
    <div className="mb-5 mt-1 flex gap-3 text-xs text-muted"><span className="num">{a.d}</span>{a.by && <span>نویسنده: {a.by}</span>}</div>
    {a.full ? <Strangle /> : <p className="text-sm leading-8 text-ink/90">{a.x}</p>}
  </>
}

export function LearnView() {
  const a = ARTICLES[useSt().art]
  return (
    <div className="scroll-y h-full"><div className="px-6 pb-10 pt-2">
      <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] text-brand-light">{CATS.find((c) => c[0] === a.cat)[1]}</span>
      <h1 className="mt-3 text-xl font-bold leading-9">{a.t}</h1>
      <div className="mb-5 mt-1 flex gap-3 text-xs text-muted"><span className="num">{a.d}</span>{a.by && <span>نویسنده: {a.by}</span>}</div>
      {a.full ? <Strangle /> : <p className="text-sm leading-8 text-ink/90">{a.x}</p>}
    </div></div>
  )
}

/* ---------- FAQ ---------- */
const FAQ = [
  ['چرا بورس؟', 'بورس یکی از شفاف\u200cترین و قانونمندترین بازارهای سرمایه\u200cگذاری در کشور است. همه معاملات زیر نظر سازمان بورس انجام می\u200cشود و قیمت\u200cها، حجم معاملات و صورت\u200cهای مالی شرکت\u200cها به\u200cصورت عمومی منتشر می\u200cشوند.\nبرخلاف بازارهایی مثل مسکن یا خودرو، در بورس با سرمایه\u200cای کم هم می\u200cتوان وارد شد، دارایی را در هر روز کاری به\u200cسرعت نقد کرد و سرمایه را بین چند شرکت و صنعت مختلف پخش کرد تا ریسک کمتر شود.\nدر بلندمدت، سهام شرکت\u200cهای سودآور علاوه بر رشد قیمت، سود نقدی سالانه هم به سهامدار می\u200cدهند؛ به همین دلیل بورس یکی از بهترین راه\u200cها برای حفظ ارزش پول در برابر تورم است.'],
  ['چرا برنامه تحلیل گر بورس؟', 'تحلیل\u200cگر بورس ابزارهایی را که یک معامله\u200cگر هر روز به آن\u200cها نیاز دارد یکجا جمع کرده است: سیگنال\u200cهای تکنیکال، فیلترهای آماده، دیده\u200cبان، هشدارهای قیمتی، نقشه بازار، اطلاعات سهامداران عمده و آپشن.\nبه\u200cجای اینکه ساعت\u200cها نمودار صدها نماد را بررسی کنید، برنامه نمادهایی را که شرایط مورد نظر شما را دارند پیدا می\u200cکند و به شما نشان می\u200cدهد.\nعلاوه بر این، بخش نظرات و تحلیل\u200cها به شما کمک می\u200cکند دیدگاه سایر فعالان بازار را هم ببینید و تصمیم آگاهانه\u200cتری بگیرید.'],
  ['چگونه از قابلیت\u200cهای این برنامه استفاده کنیم؟', 'برای شروع، از منوی «ابزارها» در هدر یکی از ابزارها مثل حمایت و مقاومت یا پولبک را انتخاب کنید. فهرست نمادهای پیدا شده در پنل سمت راست نمایش داده می\u200cشود و با کلیک روی هر نماد، نمودار و جزئیات آن در پنل سمت چپ باز می\u200cشود.\nنمادهای مورد علاقه\u200cتان را با ستاره به دیده\u200cبان اضافه کنید تا همیشه در پنل راست در دسترس باشند و برای آن\u200cها هشدار قیمت بسازید.\nاگر با یکی از قابلیت\u200cها آشنا نیستید، بخش «آموزش» برای هر قابلیت توضیح کامل همراه با مثال دارد.'],
  ['پولبک چیست؟', 'پولبک (Pullback) به حالتی گفته می\u200cشود که قیمت پس از شکستن یک سطح مقاومت مهم و حرکت به سمت بالا، دوباره به همان سطح برمی\u200cگردد. در این حالت سطحی که قبلاً مقاومت بود، حالا نقش حمایت را بازی می\u200cکند.\nبسیاری از معامله\u200cگران پولبک را فرصت مناسبی برای خرید می\u200cدانند، چون اگر سطح حمایت جدید حفظ شود، احتمال ادامه روند صعودی بالاست و حد ضرر هم نزدیک و مشخص است.\nابزار «پولبک» در تحلیل\u200cگر بورس نمادهایی را که در محدوده پولبک قرار دارند به\u200cصورت خودکار پیدا می\u200cکند.'],
  ['مزایای خرید اشتراک چیست؟', 'با خرید اشتراک به همه ابزارها و فیلترهای برنامه دسترسی کامل پیدا می\u200cکنید؛ از جمله سیگنال\u200cهای حمایت و مقاومت، پولبک، واگرایی، الگوها، حجم مشکوک و صف\u200cها.\nهمچنین می\u200cتوانید هشدارهای بیشتری بسازید، چند دیده\u200cبان جداگانه داشته باشید، اطلاعات سهامداران عمده را ببینید و از داده\u200cهای لحظه\u200cای استفاده کنید.\nاشتراک\u200cها در سطوح مختلف (برنزی، نقره\u200cای و طلایی) ارائه می\u200cشوند و می\u200cتوانید متناسب با نیاز خود یکی را انتخاب کنید.'],
  ['گزینه جستجو الگو در صفحه سیگنال ها چه کاربردی دارد؟', 'با این گزینه می\u200cتوانید نمادهایی را پیدا کنید که در حال تشکیل یک الگوی قیمتی مشخص هستند؛ مثل پرچم، کنج، مثلث افزایشی یا کاهشی و سر و شانه.\nکافی است نوع الگو را انتخاب کنید تا فهرست نمادهایی که این الگو را دارند نمایش داده شود. با کلیک روی هر نماد، الگو روی نمودار آن رسم شده و قابل مشاهده است.\nاین الگوها معمولاً پیش از یک حرکت قوی قیمت شکل می\u200cگیرند و می\u200cتوانند نقطه ورود یا خروج مناسبی را نشان دهند.'],
  ['اختلاف قیمت مثبت و منفی چه کمکی میکند؟', 'اختلاف قیمت به فاصله بین قیمت پایانی و آخرین قیمت معامله\u200cشده یک نماد گفته می\u200cشود. چون قیمت روز بعد بر اساس قیمت پایانی تعیین می\u200cشود، این اختلاف می\u200cتواند جهت حرکت قیمت در روز بعد را نشان دهد.\nاختلاف قیمت مثبت یعنی آخرین قیمت بالاتر از قیمت پایانی است و معمولاً نشانه تقاضای بیشتر است. اختلاف منفی یعنی آخرین قیمت پایین\u200cتر از پایانی است و می\u200cتواند نشانه فشار فروش باشد.\nاین ابزار به شما کمک می\u200cکند نمادهایی را که احتمالاً روز بعد با شروع قوی یا ضعیف همراه هستند زودتر شناسایی کنید.'],
  ['منظور از خالی شدن صف خرید چیست؟', 'وقتی نمادی صف خرید دارد، یعنی خریداران زیادی در بالاترین قیمت مجاز منتظر خرید هستند. «خالی شدن صف خرید» یعنی حجم این سفارش\u200cها به\u200cسرعت در حال کاهش است.\nاین اتفاق معمولاً نشان می\u200cدهد فروشنده\u200cهای بزرگ وارد شده\u200cاند یا خریداران سفارش\u200cهایشان را پس گرفته\u200cاند، و ممکن است صف خرید باز شود و قیمت پایین بیاید.\nاین سیگنال برای سهامدارانی که نماد را در اختیار دارند هشداری مهم برای بررسی دوباره موقعیتشان است.'],
  ['کاربرد سیگنال خالی شدن صف فروش چیست؟', 'سیگنال خالی شدن صف فروش، نمادهایی را نشان می\u200cدهد که صف فروش آن\u200cها در حال جمع شدن است؛ یعنی حجم سفارش\u200cهای فروش در پایین\u200cترین قیمت مجاز به\u200cسرعت کم می\u200cشود.\nاین معمولاً نشانه ورود خریداران و کاهش فشار فروش است و ممکن است صف فروش باز شود و قیمت شروع به بهبود کند.\nبا این حال، توصیه می\u200cشود قبل از خرید، جهت پول حقیقی و وضعیت کلی بازار را هم بررسی کنید.'],
  ['حجم معاملات مشکوک نشانگر چیست؟', 'حجم معاملات مشکوک به روزی گفته می\u200cشود که حجم معاملات یک نماد چند برابر میانگین حجم یک ماه گذشته آن باشد.\nچنین افزایش ناگهانی حجمی معمولاً نشانه ورود یا خروج پول\u200cهای بزرگ، انتشار یک خبر مهم یا تغییر رفتار سهامداران عمده است.\nاین ابزار به\u200cتنهایی سیگنال خرید یا فروش نیست، اما نمادهایی را نشان می\u200cدهد که ارزش دارد با دقت بیشتری بررسی شوند.'],
  ['سیگنال حمایت و مقاومت نشانگر چیست؟', 'این سیگنال نمادهایی را نشان می\u200cدهد که قیمتشان به یک خط حمایت یا مقاومت مهم نزدیک شده است.\nنزدیک شدن به حمایت می\u200cتواند فرصت خرید با ریسک کم باشد، چون معمولاً خریداران در این سطح فعال می\u200cشوند. نزدیک شدن به مقاومت هم می\u200cتواند زمان مناسبی برای فروش یا انتظار برای شکست مقاومت باشد.\nبا کلیک روی هر نماد، خطوط حمایت و مقاومت روی نمودار آن نمایش داده می\u200cشود.'],
  ['در صفحه نماد چه اطلاعاتی وجود دارد؟', 'در صفحه هر نماد، اطلاعات کامل آن نماد یکجا قرار دارد: قیمت لحظه\u200cای و تغییرات آن، دامنه قیمت روز، دفتر سفارش (عرضه و تقاضا)، و آمار حجم و ارزش معاملات.\nهمچنین می\u200cتوانید ورود و خروج پول حقیقی و حقوقی، اطلاعات بنیادی مثل P/E و EPS، چارت تکنیکال، سهامداران عمده و هم\u200cگروه\u200cها را ببینید.\nدر تب\u200cهای بعدی هم اخبار و اطلاعیه\u200cهای نماد و نظرات و تحلیل\u200cهای سایر کاربران در دسترس است.'],
  ['چگونه از تغییرات نماد مطلع شوم؟', 'برای اینکه از تغییرات یک نماد باخبر شوید، می\u200cتوانید برای آن هشدار بسازید. هشدار می\u200cتواند بر اساس رسیدن قیمت به یک عدد مشخص، تغییر درصدی قیمت یا یک شرط تکنیکال باشد.\nکافی است در صفحه نماد روی آیکن زنگوله بزنید یا از بخش «هشدارها» در پنل راست یک هشدار جدید بسازید.\nبا برقرار شدن شرط، برای شما اعلان ارسال می\u200cشود تا هیچ فرصتی را از دست ندهید.'],
  ['مفهوم رنگ در حجم معاملات مشکوک چیست؟', 'در ابزار حجم معاملات مشکوک، رنگ هر ردیف نشان می\u200cدهد پول حقیقی در آن روز وارد نماد شده یا از آن خارج شده است.\nرنگ سبز یعنی حجم مشکوک همراه با ورود پول حقیقی بوده است که معمولاً نشانه مثبتی است. رنگ قرمز یعنی حجم مشکوک همراه با خروج پول حقیقی بوده است که می\u200cتواند هشدار فروش باشد.\nترکیب این دو اطلاعات، تصویر دقیق\u200cتری از رفتار سرمایه\u200cگذاران در اختیارتان قرار می\u200cدهد.'],
  ['منظور از خطوط حمایت و مقاوت چیست؟', 'حمایت سطحی از قیمت است که در آن تقاضا قوی می\u200cشود و معمولاً جلوی افت بیشتر قیمت را می\u200cگیرد. مقاومت سطحی است که در آن عرضه زیاد می\u200cشود و معمولاً جلوی رشد بیشتر قیمت را می\u200cگیرد.\nاین سطوح معمولاً از سقف\u200cها و کف\u200cهای قبلی قیمت به دست می\u200cآیند و هرچه قیمت دفعات بیشتری به آن\u200cها واکنش نشان داده باشد، معتبرترند.\nشکسته شدن یک مقاومت می\u200cتواند شروع یک روند صعودی و شکسته شدن یک حمایت شروع یک روند نزولی باشد.'],
  ['تحت حمایت یا مقاومت 30 روزه یعنی چه؟', '«تحت حمایت ۳۰ روزه» یعنی قیمت فعلی نماد به کمترین قیمت ۳۰ روز اخیر نزدیک است و ممکن است از این سطح برگشت کند.\n«تحت مقاومت ۳۰ روزه» یعنی قیمت فعلی به بیشترین قیمت ۳۰ روز اخیر نزدیک است و ممکن است در این سطح با فشار فروش روبرو شود یا در صورت شکستن آن، رشد قوی\u200cتری داشته باشد.\nاین بازه زمانی برای معاملات کوتاه\u200cمدت و میان\u200cمدت بسیار کاربردی است.'],
  ['از کجا میشه فهمید حمایت 30 روزه از چه تاریخی است؟', 'برای دیدن تاریخ دقیق حمایت ۳۰ روزه، نماد را در ابزار حمایت و مقاومت باز کنید. در نمودار پنل سمت چپ، نقطه حمایت با خط مشخص شده است.\nبا بردن نشانگر ماوس روی نمودار، تاریخ و قیمت هر کندل نمایش داده می\u200cشود و می\u200cتوانید روزی را که حمایت تشکیل شده پیدا کنید.\nهمچنین در کارت هر نماد در پنل راست، قیمت سطح حمایت و فاصله فعلی قیمت از آن نوشته شده است.'],
  ['وقتی حجم معاملات مشکوک اضافه شد ما سهام بخریم یا سهام بفروشیم؟', 'حجم مشکوک به\u200cتنهایی به معنای خرید یا فروش نیست. باید آن را در کنار عوامل دیگر بررسی کنید.\nاگر حجم مشکوک همراه با ورود پول حقیقی، رشد قیمت و شکست یک مقاومت باشد، می\u200cتواند نشانه شروع یک حرکت صعودی باشد. اگر همراه با خروج پول حقیقی و افت قیمت باشد، بهتر است احتیاط کنید.\nهمیشه اخبار و اطلاعیه\u200cهای نماد را هم بررسی کنید، چون گاهی دلیل افزایش حجم یک خبر مشخص است.'],
  ['کنج 30 روزه چیست؟', 'کنج یک الگوی قیمتی است که در آن سقف\u200cها و کف\u200cهای قیمت به هم نزدیک می\u200cشوند و نمودار شکلی شبیه به یک قیف پیدا می\u200cکند.\nکنج ۳۰ روزه یعنی این الگو در بازه ۳۰ روز اخیر شکل گرفته است. هرچه قیمت به رأس کنج نزدیک\u200cتر شود، احتمال یک حرکت شدید به سمت بالا یا پایین بیشتر می\u200cشود.\nمعامله\u200cگران معمولاً منتظر شکست یکی از دو ضلع کنج می\u200cمانند و بعد در جهت شکست وارد می\u200cشوند.'],
  ['تفاوت آخرین قیمت و قیمت پایانی در چیست؟', 'آخرین قیمت، قیمت آخرین معامله\u200cای است که روی نماد انجام شده است و در طول روز مرتب تغییر می\u200cکند.\nقیمت پایانی میانگین وزنی قیمت همه معاملات آن روز است و مبنای تعیین دامنه نوسان مجاز روز بعد قرار می\u200cگیرد.\nبه همین دلیل، فاصله بین این دو قیمت (اختلاف قیمت) می\u200cتواند نشان دهد قیمت روز بعد احتمالاً از کجا شروع می\u200cشود.'],
  ['چگونه از دیده\u200cبان استفاده کنم؟', 'دیده\u200cبان فهرست نمادهایی است که می\u200cخواهید آن\u200cها را مرتب زیر نظر داشته باشید. برای افزودن نماد، در صفحه آن نماد روی ستاره بزنید یا از دکمه «افزودن نماد» در پایین دیده\u200cبان استفاده کنید.\nمی\u200cتوانید چند فهرست جداگانه بسازید، ترتیب نمادها را با کشیدن تغییر دهید و ستون\u200cهای نمایش داده شده را از تنظیمات انتخاب کنید.\nدیده\u200cبان همیشه در پنل سمت راست در دسترس است و با کلیک روی هر نماد، صفحه آن در پنل چپ باز می\u200cشود.'],
  ['درباره هشدارها توضیح دهید', 'هشدارها به شما کمک می\u200cکنند بدون اینکه دائماً بازار را دنبال کنید، از تغییرات مهم باخبر شوید.\nمی\u200cتوانید برای یک نماد هشدار قیمتی (مثلاً رسیدن به ۱۰٬۰۰۰ ریال)، هشدار درصدی یا هشدار بر اساس یک شرط تکنیکال بسازید. با برقرار شدن شرط، اعلان برای شما ارسال می\u200cشود.\nفهرست هشدارهای فعال و سابقه هشدارهای اجرا شده در بخش «هشدارها» در پنل راست قابل مشاهده است.'],
  ['در صورتی که بعد از پرداخت وجه اشتراکم فعال نشد چه کار کنم؟', 'اگر مبلغ از حساب بانکی شما کسر شده ولی اشتراکتان فعال نشده است، ابتدا از بخش «اعتبار» گزینه «تکمیل پرداخت قبلی» را بزنید تا پرداخت دوباره بررسی شود.\nاگر مشکل حل نشد، از بخش پشتیبانی یک تیکت ثبت کنید و شماره پیگیری یا کد مرجع تراکنش را در آن بنویسید.\nدر صورتی که پرداخت تکمیل نشده باشد، مبلغ کسر شده حداکثر تا ۷۲ ساعت توسط بانک به حساب شما بازگردانده می\u200cشود.'],
  ['چرا میانگین حجم معاملات در برنامه با سایت TSETMC متفاوت است؟', 'در محاسبه میانگین حجم معاملات در تحلیل\u200cگر بورس، فقط روزهایی که نماد واقعاً معامله شده در نظر گرفته می\u200cشوند و روزهای تعطیل یا بسته بودن نماد کنار گذاشته می\u200cشوند.\nعلاوه بر این، برخی معاملات بلوکی و عمده که روی حجم عادی بازار اثر غیرواقعی دارند، از این محاسبه حذف می\u200cشوند.\nبه همین دلیل عدد میانگین حجم در برنامه ممکن است با سایت TSETMC کمی متفاوت باشد، ولی تصویر دقیق\u200cتری از رفتار عادی نماد می\u200cدهد.'],
  ['بعد از رسم خط یا فیبوناچی چگونه آن را پاک کنیم؟', 'برای پاک کردن یک خط یا ابزار فیبوناچی، ابتدا روی آن کلیک کنید تا انتخاب شود. سپس از نوار ابزاری که بالای آن ظاهر می\u200cشود، آیکن سطل زباله را بزنید یا کلید Delete را فشار دهید.\nبرای پاک کردن همه رسم\u200cها به\u200cصورت یکجا، از نوار ابزار سمت چپ نمودار گزینه «حذف همه رسم\u200cها» را انتخاب کنید.\nرسم\u200cهای شما برای هر نماد ذخیره می\u200cشوند و دفعه بعد که نمودار را باز کنید، دوباره نمایش داده می\u200cشوند.'],
  ['پارامتر P/S نشان داده شده در صفحه هر نماد نشانگر چیست؟', 'P/S یا نسبت قیمت به فروش، از تقسیم ارزش بازار شرکت بر فروش سالانه آن به دست می\u200cآید.\nاین نسبت نشان می\u200cدهد بازار به ازای هر ریال فروش شرکت چقدر ارزش قائل است. P/S پایین\u200cتر معمولاً یعنی سهم نسبت به فروشش ارزان\u200cتر است.\nاین نسبت مخصوصاً برای مقایسه شرکت\u200cهای یک صنعت و برای شرکت\u200cهایی که هنوز سود زیادی ندارند کاربردی است.'],
  ['چرا عدد حجم و ارزش معاملات در برنامه با سایت TSETMC متفاوت است؟', 'در تحلیل\u200cگر بورس، معاملات بلوکی و عمده جدا از معاملات عادی محاسبه می\u200cشوند تا تصویر واقعی\u200cتری از معاملات روزانه بازار ارائه شود.\nبه همین دلیل، حجم و ارزش معاملات نمایش داده شده ممکن است با عددی که سایت TSETMC نشان می\u200cدهد کمی متفاوت باشد.\nاین تفاوت خطا نیست و فقط به روش محاسبه مربوط است.'],
  ['آیا امکان دریافت اشتراک رایگان وجود دارد؟', 'بله. با معرفی تحلیل\u200cگر بورس به دوستانتان می\u200cتوانید اشتراک هدیه دریافت کنید. از منوی حساب کاربری گزینه «معرفی به دوستان» را بزنید و لینک یا کد معرف خود را برای دوستانتان بفرستید.\nبه ازای هر دوستی که با لینک شما ثبت\u200cنام کند و اشتراک بخرد، ۷ روز اشتراک هدیه به حساب شما اضافه می\u200cشود.\nهمچنین گاهی در مناسبت\u200cهای مختلف، کدهای تخفیف و اشتراک رایگان از طریق صندوق پیام برای کاربران ارسال می\u200cشود.']
]

export function FaqSide() {
  const { faq } = useSt()
  const [q, setQ] = useState('')
  const list = FAQ.map((x, i) => [...x, i]).filter(([t, a]) => !q.trim() || (t + a).includes(q.trim()))
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 p-3 pb-1">
        <label className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface2/40 px-3 text-muted focus-within:border-brand">
          {ico(Search, 18)}<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در سوالات متداول…" className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
        </label>
      </div>
      <div className="scroll-y min-h-0 flex-1 space-y-2 p-3">
        {list.map(([t, , i]) => <SideRow key={i} on={faq === i} onClick={() => setSt({ faq: i })}><b className="text-sm leading-6">{t}</b></SideRow>)}
        {!list.length && <div className={`${card} grid h-28 place-items-center text-xs text-muted`}>سوالی با این عبارت پیدا نشد</div>}
      </div>
    </div>
  )
}

export function FaqView() {
  const [t, a] = FAQ[useSt().faq]
  return (
    <div className="scroll-y h-full"><div className="px-6 pb-10 pt-2">
      <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] text-brand-light">سوالات متداول</span>
      <h1 className="mt-3 text-xl font-bold leading-9">{t}</h1>
      <div className="mt-4 space-y-3 text-sm leading-8 text-ink/90">{a.split('\n').map((x, i) => <p key={i}>{x}</p>)}</div>
      <div className={`${card} mt-8 flex items-center justify-between gap-3 p-4 text-sm`}><span className="text-muted">پاسخ سوالتان را پیدا نکردید؟</span><button onClick={() => window.dispatchEvent(new CustomEvent('open-page', { detail: 'support' }))} className="h-9 rounded-xl bg-brand px-4 font-bold text-white">پشتیبانی</button></div>
    </div></div>
  )
}

// ---- about us & terms: sections on the right, the full page on the left ----
const ABOUT = {
  tag: 'درباره ما', title: 'تحلیل‌گر بورس', lead: 'تحلیل‌گر بورس ابزاری است برای اینکه سرمایه‌گذاران بازار سرمایه ایران، تصمیم‌هایشان را با داده و تحلیل بگیرند، نه با شایعه.',
  stats: [['+۱۲۰ هزار', 'کاربر فعال'], ['+۷۰۰', 'نماد زیر نظر'], ['+۳۰', 'ابزار تحلیلی'], ['۲۴/۷', 'پشتیبانی آنلاین']],
  sec: [
    ['story', 'داستان ما', 'تحلیل‌گر بورس از دل نیاز خودمان به‌عنوان سرمایه‌گذار ساخته شد. اطلاعات بازار پراکنده بود و برای هر تصمیم باید چند سایت و کانال را زیر و رو می‌کردیم.\nهدف ما این بود که همه آنچه یک سرمایه‌گذار برای تصمیم لازم دارد، در یک جا، سریع و قابل‌فهم جمع شود.'],
    ['mission', 'ماموریت ما', 'شفاف کردن بازار برای همه؛ از سرمایه‌گذار تازه‌کار تا معامله‌گر حرفه‌ای.\nما باور داریم تصمیم آگاهانه، ریسک را کم می‌کند و بازار سالم‌تری می‌سازد.'],
    ['what', 'چه کارهایی می‌کنیم', 'دیده‌بان و پرتفوی لحظه‌ای، نقشه بازار، تحلیل شاخص‌ها و صنایع.\nفیلترنویسی و استراتژی با امکان اعتبارسنجی روی داده‌های گذشته.\nابزارهای آماده مثل پولبک، واگرایی، حمایت و مقاومت و ورود پول هوشمند.\nشبکه اجتماعی برای اشتراک تحلیل و آموزش از پایه تا حرفه‌ای.'],
    ['values', 'ارزش‌های ما', 'صداقت: هیچ‌وقت سیگنال خرید و فروش نمی‌فروشیم و وعده سود تضمینی نمی‌دهیم.\nدقت: داده‌ها را از منابع رسمی می‌گیریم و پیوسته کنترل می‌کنیم.\nسادگی: پیچیده‌ترین تحلیل‌ها را ساده و قابل‌فهم ارائه می‌دهیم.'],
    ['contact', 'ارتباط با ما', 'برای هر سوال، پیشنهاد یا گزارش مشکل، از بخش «پشتیبانی» در منوی حساب کاربری درخواست ثبت کنید. تیم پشتیبانی در کوتاه‌ترین زمان پاسخ می‌دهد.'],
  ],
}
const RULES = {
  tag: 'قوانین و مقررات', title: 'شرایط استفاده و حریم خصوصی', lead: 'استفاده از تحلیل‌گر بورس به معنای پذیرش شرایط زیر است. لطفاً پیش از استفاده آن‌ها را با دقت بخوانید.', updated: 'آخرین به‌روزرسانی: آذر ۱۴۰۵',
  sec: [
    ['accept', 'پذیرش شرایط', 'با ثبت‌نام یا استفاده از هر بخش از خدمات، این شرایط را می‌پذیرید. اگر با بخشی از آن موافق نیستید، از خدمات استفاده نکنید.'],
    ['account', 'حساب کاربری', 'ورود فقط با شماره موبایل و کد یک‌بارمصرف انجام می‌شود و هر حساب متعلق به یک نفر است.\nحفظ امنیت دستگاه‌ها و کد ورود بر عهده کاربر است. در صورت مشاهده ورود ناشناس، از بخش «امنیت» همه دستگاه‌ها را خارج کنید.'],
    ['sub', 'اشتراک و پرداخت', 'برخی امکانات فقط با اشتراک فعال در دسترس است. مبلغ اشتراک پیش از پرداخت به‌همراه مالیات بر ارزش افزوده نمایش داده می‌شود.\nپس از فعال شدن، اشتراک قابل بازگشت وجه نیست، مگر در صورت اختلال از سمت ما.'],
    ['advice', 'سلب مسئولیت سرمایه‌گذاری', 'هیچ‌یک از داده‌ها، ابزارها، فیلترها یا تحلیل‌های کاربران توصیه به خرید یا فروش نیست.\nمسئولیت تصمیم‌های سرمایه‌گذاری و سود و زیان حاصل از آن کاملاً بر عهده کاربر است.'],
    ['content', 'محتوای کاربران', 'کاربران مسئول نظرات، تحلیل‌ها و پیام‌هایی هستند که منتشر می‌کنند.\nانتشار شایعه، تبلیغ نماد برای دستکاری بازار، توهین یا محتوای غیرقانونی ممنوع است و به حذف محتوا یا مسدود شدن حساب منجر می‌شود.'],
    ['privacy', 'حریم خصوصی', 'اطلاعات شخصی شما فقط برای ارائه خدمات استفاده می‌شود و بدون اجازه شما به شخص ثالث داده نمی‌شود، مگر به حکم مرجع قانونی.\nدیده‌بان، پرتفوی و فیلترهای شما خصوصی است، مگر خودتان آن‌ها را منتشر کنید.'],
    ['ip', 'مالکیت معنوی', 'طراحی، نرم‌افزار و محتوای آموزشی متعلق به تحلیل‌گر بورس است و کپی یا بازنشر آن بدون اجازه کتبی مجاز نیست.'],
    ['changes', 'تغییر در شرایط', 'این شرایط ممکن است به‌روز شود. تغییرات مهم از طریق صندوق پیام اطلاع‌رسانی می‌شود و ادامه استفاده به معنای پذیرش نسخه جدید است.'],
  ],
}
const DOCS = { about: ABOUT, rules: RULES }
let docAt = { about: 'story', rules: 'accept' }, docLock = 0; const docSubs = new Set()
const setDocAt = (k, id) => { docAt = { ...docAt, [k]: id }; docSubs.forEach((f) => f()) }
const useDocAt = () => useSyncExternalStore((f) => (docSubs.add(f), () => docSubs.delete(f)), () => docAt)

export function DocSide({ k }) {
  const d = DOCS[k], at = useDocAt()[k]
  return (
    <div className="flex h-full flex-col">
      <div className="grid shrink-0 grid-cols-2 border-b border-line">{[['about', 'درباره ما'], ['rules', 'قوانین و مقررات']].map(([x, t]) => (
        <button key={x} onClick={() => x !== k && window.dispatchEvent(new CustomEvent('open-feature', { detail: x }))} className={`relative h-12 text-sm ${k === x ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>{t}{k === x && <motion.span layoutId="doc-tab" className="absolute inset-x-8 -bottom-px h-0.5 rounded-full bg-brand-light" />}</button>))}</div>
    <div className="scroll-y min-h-0 flex-1 space-y-2 p-3">
      {d.sec.map(([id, t], i) => (
        <button key={id} onClick={() => { docLock = Date.now() + 900; setDocAt(k, id); document.getElementById('doc-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
          className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-right transition-colors ${at === id ? 'border-brand/60 bg-brand/10' : 'border-line bg-surface2/25 hover:border-brand/40 dark:bg-card'}`}>
          <span className={`num grid h-8 w-8 shrink-0 place-items-center rounded-xl text-xs font-bold ${at === id ? 'bg-brand text-white' : 'bg-surface2 text-muted'}`}>{fa(i + 1)}</span>
          <b className={`text-sm ${at === id ? 'text-brand-light' : ''}`}>{t}</b>
        </button>
      ))}
    </div>
    </div>
  )
}

const DOC_ICO = { story: Paper, mission: Discovery, what: Category, values: Show, contact: InfoCircle, accept: Paper, account: Work, sub: Swap, advice: InfoCircle, content: Activity, privacy: Show, ip: Graph, changes: Notification }
const GRID = new Set(['what', 'values'])
export function DocView({ k }) {
  const d = DOCS[k], about = k === 'about'
  const onScroll = (e) => { if (Date.now() < docLock) return; const el0 = e.currentTarget; if (el0.scrollTop + el0.clientHeight >= el0.scrollHeight - 4) { const last = d.sec[d.sec.length - 1][0]; if (docAt[k] !== last) setDocAt(k, last); return } const top = el0.getBoundingClientRect().top + 80; let cur = d.sec[0][0]; for (const [id] of d.sec) { const el = document.getElementById('doc-' + id); if (el && el.getBoundingClientRect().top <= top) cur = id } if (docAt[k] !== cur) setDocAt(k, cur) }
  const body = (id, txt) => {
    const lines = txt.split('\n')
    if (GRID.has(id)) return (
      <div className={`mt-4 grid gap-x-8 gap-y-4 ${lines.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>{lines.map((x, j) => { const [h, ...r] = x.split(': '); return (
        <div key={j} className="flex gap-3"><span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/15 text-brand-light"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={GL.check} /></svg></span>
          <span>{r.length ? <><b className="block text-sm">{h}</b><p className="mt-0.5 text-xs leading-6 text-muted">{r.join(': ')}</p></> : <p className="text-sm leading-7 text-ink/90">{x}</p>}</span></div>) })}</div>)
    return <div className="mt-3 space-y-2 text-sm leading-8 text-ink/90">{lines.map((x, j) => <p key={j}>{x}</p>)}</div>
  }
  return (
    <div className="scroll-y h-full" onScroll={onScroll}><div className="px-6 pb-16 pt-2">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }} className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-light via-brand to-indigo-700 px-7 pt-8 text-white pb-8`}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[.12]"><defs><pattern id="doc-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" fill="none" stroke="white" strokeWidth=".8" /></pattern></defs><rect width="100%" height="100%" fill="url(#doc-grid)" /></svg>
        <span className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <svg className="pointer-events-none absolute left-6 top-1/2 hidden -translate-y-1/2 text-white/25 md:block" width="190" height="120" viewBox="0 0 190 120" fill="none"><path d="M4 100 40 70l26 16 34-42 28 22L186 10" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="186" cy="10" r="7" fill="currentColor" /><path d="M4 116h182" stroke="currentColor" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" /></svg>
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] backdrop-blur">{ico(about ? InfoCircle : Paper, 14)}{d.tag}</span>
        <h1 className="relative mt-4 text-3xl font-bold leading-[1.4]">{d.title}</h1>
        <p className="relative mt-3 max-w-xl text-sm leading-7 text-white/85">{d.lead}</p>
        {d.updated && <span className="relative mt-4 inline-block rounded-lg bg-black/15 px-2.5 py-1 text-[11px] text-white/80">{d.updated}</span>}
      </motion.div>
      {d.stats && <div className="mt-6 grid grid-cols-2 divide-x divide-x-reverse divide-line md:grid-cols-4">{d.stats.map(([v, l], i) => (
        <motion.div key={l} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 + i * .06 }} className="px-4 py-2 text-center"><b className="num block text-2xl text-brand-light">{v}</b><span className="text-xs text-muted">{l}</span></motion.div>))}</div>}
      <div className="mt-6 divide-y divide-line">
        {d.sec.map(([id, t, txt], i) => { const I = DOC_ICO[id] || Paper, warn = id === 'advice', cta = id === 'contact'; return (
          <motion.section key={id} id={'doc-' + id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .4 }}
            className={`scroll-mt-4 py-7 first:pt-2 ${warn ? 'relative before:absolute before:inset-y-6 before:-right-3 before:w-1 before:rounded-full before:bg-amber-500' : ''}`}>
            <h2 className="flex items-center gap-3 text-base font-bold">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${warn ? 'bg-amber-500/20 text-amber-400' : 'bg-gradient-to-br from-brand-light to-brand-dark text-white shadow-glow'}`}>{ico(I, 20)}</span>
              <span className="min-w-0 flex-1">{t}</span><span className="num text-xs font-medium text-muted">{fa(i + 1).padStart(2, '۰')}</span>
            </h2>
            {body(id, txt)}
            {cta && <button onClick={() => window.dispatchEvent(new CustomEvent('open-feature', { detail: 'support' }))} className="mt-4 h-10 rounded-xl bg-brand px-5 text-sm font-bold text-white transition-colors hover:bg-brand-dark">ثبت درخواست پشتیبانی</button>}
          </motion.section>) })}
      </div>
    </div></div>
  )
}
