import { useMemo, useState, useSyncExternalStore } from 'react'
import { ChevronDown, Search, ArrowRight, Chart, Graph, Activity, Discovery, Category, Notification, Work, InfoCircle, Paper, Show, Swap } from 'react-iconly'
import { fa } from '../data/market'

// shared selection: right panel picks, left panel shows
let st = { art: 0, faq: 0 }; const subs = new Set()
const setSt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useSt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)
const ico = (I, s = 20) => <I set="light" size={s} primaryColor="currentColor" />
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
const ARTICLES = [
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

export function LearnSide() {
  const { art } = useSt()
  const [tab, setTab] = useState('latest'), [cat, setCat] = useState(null)
  const list = (arr) => <div className="space-y-2">{arr.map((a) => (
    <SideRow key={a.id} on={art === a.id} onClick={() => setSt({ art: a.id })}><b className="line-clamp-2 text-sm leading-6">{a.t}</b><span className="mt-1 block text-[11px] text-muted"><span className="num">{a.d}</span>{a.by && ` · ${a.by}`}</span></SideRow>))}</div>
  const c = cat && CATS.find((x) => x[0] === cat)
  return (
    <div className="flex h-full flex-col">
      <Tabs v={tab} set={(k) => { setTab(k); setCat(null) }} items={[['latest', 'آخرین آموزش‌ها'], ['all', 'همه آموزش‌ها']]} />
      <div className="scroll-y min-h-0 flex-1 p-3">
        {tab === 'latest' ? list(ARTICLES.filter((a) => a.cat === 'option'))
          : c ? <>
            <button onClick={() => setCat(null)} className="mb-2 flex items-center gap-1.5 text-xs text-muted hover:text-ink">{ico(ArrowRight, 16)}همه دسته‌ها</button>
            <b className="mb-2 block text-sm">آموزش {c[1]}</b>
            {ARTICLES.some((a) => a.cat === cat) ? list(ARTICLES.filter((a) => a.cat === cat)) : <div className={`${card} grid h-28 place-items-center text-xs text-muted`}>به‌زودی آموزش‌های این بخش اضافه می‌شود</div>}
          </> : <div className="grid grid-cols-2 gap-2">{CATS.map(([k, t, I, cl]) => (
            <button key={k} onClick={() => setCat(k)} className={`${card} flex flex-col items-center gap-2 px-2 py-4 transition-colors hover:border-brand/50`}>
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${cl}`}>{ico(I, 20)}</span><b className="text-xs">{t}</b>
              <span className="text-[10px] text-muted">{fa(ARTICLES.filter((a) => a.cat === k).length)} آموزش</span>
            </button>))}</div>}
      </div>
    </div>
  )
}

export function LearnView() {
  const a = ARTICLES[useSt().art]
  return (
    <div className="scroll-y h-full"><div className="mx-auto max-w-3xl px-6 pb-10 pt-2">
      <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] text-brand-light">{CATS.find((c) => c[0] === a.cat)[1]}</span>
      <h1 className="mt-3 text-xl font-bold leading-9">{a.t}</h1>
      <div className="mb-5 mt-1 flex gap-3 text-xs text-muted"><span className="num">{a.d}</span>{a.by && <span>نویسنده: {a.by}</span>}</div>
      {a.full ? <Strangle /> : <p className="text-sm leading-8 text-ink/90">{a.x}</p>}
    </div></div>
  )
}

/* ---------- FAQ ---------- */
const FAQ = [
  ['چرا بورس؟', 'بورس یکی از شفاف‌ترین بازارهای سرمایه‌گذاری است که با سرمایه کم هم می‌توان در آن فعالیت کرد و از رشد شرکت‌ها سود برد.'],
  ['چرا برنامه تحلیل گر بورس؟', 'تحلیل‌گر بورس سیگنال‌ها، فیلترها و ابزارهای تحلیلی را یکجا در اختیار شما می‌گذارد تا سریع‌تر و دقیق‌تر تصمیم بگیرید.'],
  ['چگونه از قابلیت‌های این برنامه استفاده کنیم؟', 'از منوی «ابزارها» در هدر هر ابزار را باز کنید. فهرست نتایج در پنل راست و جزئیات هر مورد در پنل چپ نمایش داده می‌شود. بخش «آموزش» هم برای هر قابلیت توضیح کامل دارد.'],
  ['پولبک چیست؟', 'پولبک یعنی برگشت قیمت به سطح مقاومتی که پیش‌تر شکسته شده است؛ این سطح حالا نقش حمایت را بازی می‌کند.'],
  ['مزایای خرید اشتراک چیست؟', 'با اشتراک به همه ابزارها، فیلترها، هشدارهای نامحدود و داده‌های لحظه‌ای دسترسی دارید.'],
  ['گزینه جستجو الگو در صفحه سیگنال ها چه کاربردی دارد؟', 'با این گزینه می‌توانید نمادهایی را پیدا کنید که در حال تشکیل یک الگوی مشخص مثل پرچم، کنج یا مثلث هستند.'],
  ['اختلاف قیمت مثبت و منفی چه کمکی میکند؟', 'نشان می‌دهد قیمت پایانی نماد با آخرین قیمت چه فاصله‌ای دارد و قیمت روز بعد احتمالاً به کدام سمت می‌رود.'],
  ['منظور از خالی شدن صف خرید چیست؟', 'یعنی حجم سفارش‌های خرید در قیمت سقف رو به کاهش است و احتمال باز شدن صف خرید وجود دارد.'],
  ['کاربرد سیگنال خالی شدن صف فروش چیست؟', 'این سیگنال نمادهایی را نشان می‌دهد که صف فروش آن‌ها در حال جمع شدن است؛ معمولاً نشانه کاهش فشار فروش است.'],
  ['حجم معاملات مشکوک نشانگر چیست؟', 'حجمی که چند برابر میانگین یک ماه گذشته باشد؛ اغلب نشانه ورود یا خروج پول بزرگ است.'],
  ['سیگنال حمایت و مقاومت نشانگر چیست؟', 'نمادهایی که قیمتشان به یک خط حمایت یا مقاومت مهم نزدیک شده است.'],
  ['در صفحه نماد چه اطلاعاتی وجود دارد؟', 'قیمت، دامنه روز، دفتر سفارش، حقیقی و حقوقی، اطلاعات بنیادی، چارت، اخبار و نظرات کاربران.'],
  ['چگونه از تغییرات نماد مطلع شوم؟', 'برای نماد هشدار قیمت یا شرط بسازید؛ با رسیدن به شرط برای شما اعلان ارسال می‌شود.'],
  ['مفهوم رنگ در حجم معاملات مشکوک چیست؟', 'رنگ سبز یعنی ورود پول حقیقی و رنگ قرمز یعنی خروج پول حقیقی همراه با حجم مشکوک.'],
  ['منظور از خطوط حمایت و مقاوت چیست؟', 'حمایت سطحی است که خریداران در آن فعال می‌شوند و مقاومت سطحی است که فروشندگان در آن فعال می‌شوند.'],
  ['تحت حمایت یا مقاومت 30 روزه یعنی چه؟', 'یعنی قیمت فعلی به کمترین یا بیشترین قیمت ۳۰ روز اخیر نزدیک است.'],
  ['از کجا میشه فهمید حمایت 30 روزه از چه تاریخی است؟', 'با باز کردن نماد در ابزار حمایت و مقاومت، تاریخ و قیمت نقطه حمایت روی نمودار نمایش داده می‌شود.'],
  ['وقتی حجم معاملات مشکوک اضافه شد ما سهام بخریم یا سهام بفروشیم؟', 'حجم مشکوک به‌تنهایی سیگنال خرید یا فروش نیست؛ آن را کنار جهت پول حقیقی و روند قیمت بررسی کنید.'],
  ['کنج 30 روزه چیست؟', 'الگویی که در آن سقف‌ها و کف‌های ۳۰ روز اخیر به هم نزدیک می‌شوند و احتمال یک حرکت شدید را نشان می‌دهد.'],
  ['تفاوت آخرین قیمت و قیمت پایانی در چیست؟', 'آخرین قیمت، قیمت آخرین معامله است و قیمت پایانی میانگین وزنی معاملات روز.'],
  ['چگونه از دیده‌بان استفاده کنم؟', 'نمادها را با ستاره به دیده‌بان اضافه کنید و از پنل راست تغییراتشان را دنبال کنید. می‌توانید چند فهرست جدا هم بسازید.'],
  ['درباره هشدارها توضیح دهید', 'هشدارها با رسیدن قیمت، حجم یا یک شرط تکنیکال به مقدار تعیین‌شده برای شما اعلان می‌فرستند.'],
  ['در صورتی که بعد از پرداخت وجه اشتراکم فعال نشد چه کار کنم؟', 'از بخش پشتیبانی تیکت ثبت کنید و شماره پیگیری پرداخت را بنویسید تا در کوتاه‌ترین زمان بررسی شود.'],
  ['چرا میانگین حجم معاملات در برنامه با سایت TSETMC متفاوت است؟', 'در محاسبه میانگین حجم، روزهای تعطیل و روزهای بسته بودن نماد کنار گذاشته می‌شوند.'],
  ['بعد از رسم خط یا فیبوناچی چگونه آن را پاک کنیم؟', 'روی خط کلیک کنید و از نوار ابزار نمودار گزینه حذف را بزنید.'],
  ['پارامتر P/S نشان داده شده در صفحه هر نماد نشانگر چیست؟', 'نسبت ارزش بازار شرکت به فروش سالانه آن است.'],
  ['چرا عدد حجم و ارزش معاملات در برنامه با سایت TSETMC متفاوت است؟', 'در برنامه معاملات بلوکی و عمده جدا محاسبه می‌شوند.'],
  ['آیا امکان دریافت اشتراک رایگان وجود دارد؟', 'با معرفی برنامه به دوستانتان می‌توانید اشتراک هدیه دریافت کنید.'],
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
    <div className="scroll-y h-full"><div className="mx-auto max-w-3xl px-6 pb-10 pt-2">
      <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] text-brand-light">سوالات متداول</span>
      <h1 className="mt-3 text-xl font-bold leading-9">{t}</h1>
      <p className="mt-4 text-sm leading-8 text-ink/90">{a}</p>
      <div className={`${card} mt-8 flex items-center justify-between gap-3 p-4 text-sm`}><span className="text-muted">پاسخ سوالتان را پیدا نکردید؟</span><button onClick={() => window.dispatchEvent(new CustomEvent('open-page', { detail: 'support' }))} className="h-9 rounded-xl bg-brand px-4 font-bold text-white">پشتیبانی</button></div>
    </div></div>
  )
}
