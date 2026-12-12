import { useMemo, useState, useSyncExternalStore } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { fa } from '../data/market'
import { Modal } from './SitePanel'

/* «ابزارها»: market screens. Tools with a spec have a page; the rest are disabled until specified. */
export const TOOLS = [
  { k: 'pdiffUp', t: 'اختلاف قیمت مثبت', d: 'نمادهایی که در حال حاضر گران‌تر از قیمت روز بعد معامله می‌شوند', c: 'bg-up', n: 6, on: true },
  { k: 'pdiffDn', t: 'اختلاف قیمت منفی', d: 'نمادهایی که در حال حاضر ارزان‌تر از قیمت روز بعد معامله می‌شوند', c: 'bg-down', n: 1, on: true },
  { k: 'pullback', t: 'پولبک', d: 'نمادهایی که مقاومت بلندمدت خود را شکسته و در محدوده پولبک هستند', c: 'bg-brand', n: 6, on: true },
  { k: 'diverge', t: 'واگرایی مثبت و منفی', d: 'نمادهایی که اخیراً شاخص‌های تکنیکال آن‌ها واگرایی مثبت یا منفی داشته', c: 'bg-amber-400', n: 22, on: true },
  { k: 'growth', t: 'مستعد رشد', d: 'نمادهای نزدیک خط حمایت با کندل چکش، ماروبوزو یا واگرایی', c: 'bg-brand', n: 1, on: true },
  { k: 'capital', t: 'افزایش سرمایه', d: 'نمادهایی که اخیراً گزارشی درباره افزایش سرمایه در کدال منتشر کرده‌اند', c: 'bg-brand', n: 8, on: true },
  { k: 'sr', t: 'حمایت و مقاومت', d: 'نمادهایی که قیمتشان نزدیک خطوط حمایت یا مقاومت است', c: 'bg-brand', n: 488, on: true },
  { k: 'vol', t: 'حجم معاملات مشکوک', d: 'حجم معامله امروز بیش از ۴ برابر میانگین ماهانه', c: 'bg-amber-400', n: 11, on: true },
  { k: 'qbuy', t: 'از بین رفتن صف خرید', d: 'نمادهایی که صف خریدشان در حال از بین رفتن است', c: 'bg-up', n: 17, on: true },
  { k: 'qsell', t: 'جمع شدن صف فروش', d: 'نمادهایی که صف فروششان در حال از بین رفتن است', c: 'bg-down', n: 4, on: true },
  { k: 'filters', t: 'فیلترها', d: 'فیلترهای متنوع مانند بیشترین صف فروش یا بیشترین خرید حقوقی', c: 'bg-brand', on: true },
  { k: 'qtom', t: 'صف‌های فردا', d: 'نمادهایی که احتمالاً فردا صف خرید یا فروش می‌شوند', c: 'bg-brand', n: 0, on: true },
  { k: 'patterns', t: 'الگوها', d: 'نمادهایی که الگوهایی مانند پرچم، کنج و مثلث داده‌اند', c: 'bg-amber-400', n: 118, on: true },
  { k: 'rights', t: 'حق تقدم', d: 'نمادهایی که پذیره‌نویسی حق تقدم عرضه کرده‌اند', c: 'bg-brand', n: 7, on: true },
  { k: 'funds', t: 'صندوق‌های قابل معامله', d: 'صندوق‌های سهامی، مختلط، درآمد ثابت و طلا', c: 'bg-brand' },
  { k: 'agm', t: 'مجمع', d: 'نمادهایی که به‌زودی مجمع سالیانه یا افزایش سرمایه دارند', c: 'bg-brand', n: 45 },
  { k: 'fx', t: 'ارز، سکه، طلا، فلزات', d: 'تاریخچه قیمت ارز، سکه، طلا و فلزات اساسی', c: 'bg-brand' },
  { k: 'news', t: 'اخبار', d: 'آخرین اخبار بورسی از چندین منبع معتبر', c: 'bg-brand' },
  { k: 'holders', t: 'سهامداران عمده', d: 'نمادهایی که تغییر در سهامداران عمده داشته‌اند', c: 'bg-down', n: 2697 },
  { k: 'crypto', t: 'کریپتو و فارکس', d: 'قیمت زنده و نمودار ارزهای دیجیتال و فارکس', c: 'bg-amber-400' },
  { k: 'option', t: 'آپشن', d: 'زنجیره و نقشه بازار آپشن همراه دستیار هوشمند', c: 'bg-violet-500' },
]
export const TOOL_KEYS = new Set(TOOLS.filter((x) => x.on).map((x) => x.k))

let cur = 'pdiffUp'
const subs = new Set()
export const selectTool = (k) => { cur = k; subs.forEach((f) => f()) }
export const useTool = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => cur)

const Sym = ({ s, m }) => <span><b className="text-brand-light">{s}</b> <span className="text-[11px] text-muted">({m})</span></span>
const Row = ({ children }) => <div className="rounded-2xl border border-line bg-surface2/25 p-4">{children}</div>
const Btn = ({ children, onClick }) => <button onClick={onClick} className="flex items-center gap-1 rounded-lg bg-surface2 px-2.5 py-1 text-[11px] text-ink hover:bg-brand/15 hover:text-brand-light">{children}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="m15 6-6 6 6 6" /></svg></button>
const Seg = ({ opts, v, set, id }) => (
  <div className="seg !h-9 w-full">{opts.map(([k, t]) => (
    <button key={k} onClick={() => set(k)} className="seg-item flex-1 justify-center">
      {v === k && <motion.span layoutId={id} className="absolute inset-0 rounded-[10px] bg-brand shadow-glow" />}
      <span className={`relative ${v === k ? 'font-bold text-white' : ''}`}>{t}</span>
    </button>
  ))}</div>
)
const Empty = ({ t = 'اخیراً نمادی ثبت نشده است!' }) => <div className="grid h-48 place-items-center text-sm text-muted">{t}</div>
const MK = ['بورس', 'فرابورس', 'فرابورس پایه']

/* ---------- right panel: list of tools ---------- */
export function ToolsList({ open }) {
  const k = useTool()
  return (
    <div className="space-y-2 p-3">
      {TOOLS.map((x) => (
        <button key={x.k} disabled={!x.on} onClick={() => { selectTool(x.k); open?.() }} title={x.on ? '' : 'به‌زودی'}
          className={`block w-full rounded-2xl border p-3 text-right transition-colors ${!x.on ? 'cursor-not-allowed border-line opacity-40' : k === x.k ? 'border-brand/60 bg-brand/10' : 'border-line bg-surface2/25 hover:border-brand/40'}`}>
          <div className="flex items-center gap-2">
            <i className={`h-4 w-1 shrink-0 rounded-full ${x.c}`} />
            <b className="flex-1 truncate text-sm">{x.t}</b>
            {!x.on ? <span className="rounded-md bg-surface2 px-1.5 py-0.5 text-[10px] text-muted">به‌زودی</span>
              : x.n != null && <span className="num rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-bold text-brand-light">{fa(x.n)}</span>}
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{x.d}</p>
        </button>
      ))}
    </div>
  )
}

/* ---------- sample data ---------- */
const rnd = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280 }
const DIFF_UP = [['آواپارس', 1, 5300, 5100, '۱۰:۰۹:۱۵'], ['لخانه', 2, 46890, 45210, '۱۰:۰۹:۱۵'], ['ثپهران', 0, 10400, 10040, '۱۰:۰۸:۱۳'], ['کازرو', 2, 19510, 18840, '۱۰:۰۹:۱۵'], ['فسا', 2, 1717, 1659, '۱۰:۰۷:۱۹'], ['شاملا', 0, 8420, 8160, '۱۰:۰۶:۰۲']]
const DIFF_DN = [['بسویچ', 0, 8350, 8730, '۱۰:۰۹:۲۷']]
const PULL = [['خلیبل', 2, 2305], ['چافست', 0, 38810], ['وسینا', 0, 9120], ['فلوله', 0, 3540], ['وپست', 0, 14580], ['فباهنر', 0, 16490]]
const PULL_OLD = [['خلیبل', 2, 2305], ['چافست', 0, 38810], ['زفکا', 1, 11300], ['زکشت', 1, 19500], ['فلوله', 0, 3540], ['وپست', 0, 14580], ['فباهنر', 0, 16490]]
const IND = [['rsi', 'RSI'], ['macd', 'MACD'], ['vol', 'Vol'], ['stoch', 'Stoch'], ['cci', 'CCI'], ['mfi', 'MFI']]
const DIV = {
  rsi: [[], []],
  macd: [[['زگلدشت', 1, 1]], [['خودرو', 0, 0], ['شپنا', 0, 1]]],
  vol: [[['ذرت', 1, 0], ['وتوسم', 0, 0], ['وبهمن', 0, 0], ['اروند', 0, 0], ['خلیبل', 2, 0], ['وتعاون', 1, 0], ['ومهان', 0, 0]], []],
  stoch: [[['فن آوا', 2, 1], ['فولاد', 0, 1], ['شیراز', 0, 1], ['تماوند', 1, 1], ['فروسیل', 1, 1], ['حپرتو', 1, 1]], []],
  cci: [[['فجر', 0, 1], ['شاملا', 0, 1]], [['کگل', 0, 0]]],
  mfi: [[['فایرا', 0, 1], ['قچار', 1, 1]], [['ونوین', 1, 0], ['وخاور', 0, 1]]],
}
const GROW = { hammer: [], maru: [], div: [['وپخش', 0, '۱ ماه']] }
const CAP_TYPES = ['همه اطلاعیه‌ها', 'زمان تشکیل جلسه هیئت‌مدیره در خصوص افزایش سرمایه', 'تصمیمات هیئت‌مدیره در خصوص افزایش سرمایه', 'مهلت استفاده از حق تقدم خرید سهام', 'اعلامیه پذیره‌نویسی عمومی', 'آگهی ثبت افزایش سرمایه', 'مدارک و مستندات درخواست افزایش سرمایه', 'اطلاعیه تکمیلی صدور مجوز افزایش سرمایه', 'پیشنهاد هیئت مدیره به مجمع عمومی فوق‌العاده در خصوص افزایش سرمایه', 'گزارش توجیهی افزایش سرمایه', 'تمدید مهلت استفاده از مجوز افزایش سرمایه']
const CAP = [['بزندگی', 'بیمه زندگی آگاه', 3, '۰۹:۴۵:۳۵', '۱۴۰۵/۰۹/۲۱'], ['کباده', 'تهیه و تولید خاک نسوز استقلال آباده', 6, '۰۹:۲۲:۴۱', '۱۴۰۵/۰۹/۲۱'], ['خزر', 'فنرسازی زر', 6, '۰۸:۲۰:۱۱', '۱۴۰۵/۰۹/۲۱'], ['فولای', 'صنایع فولاد آلیاژی یزد', 6, '۰۸:۱۹:۵۹', '۱۴۰۵/۰۹/۲۱'], ['دسبحان', 'سبحان دارو', 6, '۰۸:۱۹:۲۶', '۱۴۰۵/۰۹/۲۱'], ['ولقمان', 'گروه سرمایه‌گذاری لقمان', 6, '۰۸:۱۹:۰۹', '۱۴۰۵/۰۹/۲۱'], ['بکابل', 'سیم و کابل ابهر', 6, '۰۸:۱۹:۰۰', '۱۴۰۵/۰۹/۲۱'], ['شیراز', 'پتروشیمی شیراز', 8, '۱۹:۳۵:۳۴', '۱۴۰۵/۰۹/۱۹']]

const SR_SUP = [['فولاد', 0, 5850], ['خدیزل', 1, 2242], ['دسبحا', 0, 11089], ['حگهر', 1, 3724], ['کفرا', 0, 6656], ['قصفها', 0, 3001], ['لسرما', 0, 10095], ['کروی', 2, 8741]]
const SR_RES = [['فلوله', 0, 3812], ['خبرنا', 1, 14124], ['غدشت', 0, 6657], ['آ س پ', 1, 21593], ['وسرضوی', 0, 689], ['وکغدیر', 0, 10315], ['زفجر', 1, 75787], ['تبرک', 1, 34276]]
const SR_RANGES = [['1m', '۱ ماه'], ['2m', '۲ ماه'], ['3m', '۳ ماه'], ['6m', '۶ ماه'], ['9m', '۹ ماه'], ['1y', '۱۲ ماه']]
const VOL = [['ثغرب', 1, 13590, 2.95, 114009260, 7358420], ['داراب', 2, 1525, 1.94, 35773375, 3290191], ['کربن', 1, 12820, 2.97, 181909500, 22120238], ['وآفری', 0, 11310, -1.39, 14129828, 1821316], ['فاما', 0, 8900, -2.94, 113677686, 14912534], ['سکارون', 2, 7060, 2.77, 130768431, 20985428], ['چدن', 0, 7090, -2.74, 317302011, 51310000]]
const QBUY = [['ثپهران', 0, 114159, '۱۰:۳۵:۱۳'], ['وصنا', 0, 600002, '۱۰:۳۵:۰۷'], ['غشهداب', 1, 235609, '۱۰:۳۵:۰۷'], ['نطرین', 1, 292515, '۱۰:۳۴:۴۸'], ['الکتروماد', 1, 4095194, '۱۰:۳۴:۴۸'], ['حپارسا', 1, 269056, '۱۰:۳۴:۳۰'], ['بهین رو', 0, 1895897, '۱۰:۳۴:۰۵'], ['مهرمام', -1, 7295460, '۱۰:۳۴:۰۵'], ['دشیری', 2, 15867, '۱۰:۳۳:۵۲']]
const QSELL = [['سیسکو', 0, 548366, '۱۰:۳۵:۳۱'], ['قاسم', 1, 351502, '۱۰:۳۵:۱۹'], ['وپترو', 0, 76299, '۱۰:۳۵:۰۷'], ['فارس', 0, 8282798, '۱۰:۳۴:۵۴'], ['تاپیکو', 0, 385256, '۱۰:۳۳:۴۵']]
const FILTERS = [
  ['قیمت', [['بیشترین درصد افزایش', 1], ['بیشترین درصد کاهش', 0]]],
  ['معامله', [['بیشترین حجم معاملات', 1], ['بیشترین ارزش معاملات', 1]]],
  ['حقیقی', [['بیشترین حجم خرید حقیقی', 1], ['بیشترین حجم فروش حقیقی', 0], ['بیشترین ارزش خرید حقیقی', 1], ['بیشترین ارزش فروش حقیقی', 0]]],
  ['حقوقی', [['بیشترین حجم خرید حقوقی', 1], ['بیشترین حجم فروش حقوقی', 0], ['بیشترین ارزش خرید حقوقی', 1], ['بیشترین ارزش فروش حقوقی', 0]]],
  ['قدرت', [['بیشترین قدرت خریدار به فروشنده حقیقی', 1], ['بیشترین قدرت فروشنده به خریدار حقیقی', 0], ['بیشترین سرانه خرید حقیقی', 1], ['بیشترین سرانه فروش حقیقی', 0]]],
  ['پول', [['بیشترین ورود پول حقیقی', 1], ['بیشترین خروج پول حقیقی', 0]]],
  ['صف', [['بیشترین حجم صف خرید', 1], ['بیشترین حجم صف فروش', 0], ['بیشترین ارزش صف خرید', 1], ['بیشترین ارزش صف فروش', 0]]],
  ['بنیادی', [['بیشترین EPS', 1], ['کمترین EPS', 0], ['بیشترین P/E', 1], ['کمترین P/E', 0], ['بیشترین نسبت P/E به Group P/E', 1], ['کمترین نسبت P/E به Group P/E', 0], ['بیشترین P/S', 1], ['کمترین P/S', 0]]],
  ['بازده', [['بیشترین بازده یک هفته', 1], ['کمترین بازده یک هفته', 0], ['بیشترین بازده یک ماهه', 1], ['کمترین بازده یک ماهه', 0], ['بیشترین بازده سه ماهه', 1], ['کمترین بازده سه ماهه', 0], ['بیشترین بازده شش ماهه', 1], ['کمترین بازده شش ماهه', 0], ['بیشترین بازده یک ساله', 1], ['کمترین بازده یک ساله', 0], ['بیشترین بازده دو ساله', 1], ['کمترین بازده دو ساله', 0]]],
]
const F_SYMS = [['انرژیک', -1], ['کاذر', 0], ['انرژینو', -1], ['توان', 1], ['شجم', 1], ['های وب', 0], ['دکیمی', 0], ['گپارس', 2], ['داوند', 0], ['کرماشا', 0]]
const PATTERNS = [['pennant', 'پرچم مثلثی (Pennant)'], ['flag', 'پرچم مستطیلی (Flag)'], ['fwedge', 'کنج نزولی (Falling Wedge)'], ['rwedge', 'کنج صعودی (Rising Wedge)'], ['tri', 'مثلث (Triangle)']]
const PAT_SYMS = {
  pennant: [['پلاست', 'کارخانجات تولیدی پلاستیران', 2900], ['وسهمدا', 'شرکت س استان همدان', 600], ['توسعه', 'اعتباری توسعه', 2900]],
  flag: [['خعمرا', 'توسعه و عمران شهرستان نائین', 8000], ['ثمسکن', 'سرمایه گذاری مسکن', 4000], ['کنور', 'توسعه معدنی و صنعتی صبانور', 7000]],
  fwedge: [['داسوه', 'داروسازی اسوه', 125000], ['ثاژن', 'سخت آژند', 3750], ['وسهمدا', 'شرکت س استان همدان', 600]],
  rwedge: [['های وب', 'داده گسترعصرنوین-های وب', 520], ['شگامرن', 'مجتمع پترو صنعت گامرون', 28500], ['پلاست', 'کارخانجات تولیدی پلاستیران', 2600]],
  tri: [['سخاش', 'سیمان خاش', 15000], ['کمنگنز', 'معادن منگنزایران', 13500], ['شراز', 'پالایش نفت شیراز', 105000]],
}
const RIGHTS = [['تپسیح', 1, 5750, 6070, null], ['تجلیح', 1, 2635, 3940, 305], ['راپاح', 2, 3940, 4790, null], ['ساپاح', 1, 3810, 5560, 750], ['شبندرح', 0, 1000, 13400, 11400], ['فروسح', 0, 1412, 1870, null], ['کنورح', 0, 6410, 7960, 550]]

/* highlight «افزایش سرمایه» inside an announcement title */
const Hi = ({ t }) => { const i = t.indexOf('افزایش سرمایه'); return i < 0 ? t : <>{t.slice(0, i)}<b>افزایش سرمایه</b>{t.slice(i + 13)}</> }

/* current vs next-day price bar, same language as «دامنه قیمت امروز» */
function DiffBar({ now, next }) {
  const lo = Math.min(now, next) * 0.985, hi = Math.max(now, next) * 1.015, pos = (v) => ((v - lo) / (hi - lo)) * 100
  const M = ({ v, top }) => (
    <span className={`num absolute flex items-center gap-1 whitespace-nowrap text-sm ${top ? 'bottom-full mb-1' : 'top-full mt-1'}`} style={{ left: `${pos(v)}%`, transform: `translateX(${pos(v) > 70 ? '-100%' : pos(v) < 30 ? '0' : '-50%'})` }}>
      <span className="text-[10px]">{top ? '▼' : '▲'}</span><b>{fa(v)}</b>
    </span>
  )
  return (
    <div className="px-1 pb-6 pt-6" dir="ltr">
      <div className="relative h-1.5 rounded-full">
        <i className="absolute inset-y-0 left-0 w-1/2 rounded-l-full bg-down" /><i className="absolute inset-y-0 right-0 w-1/2 rounded-r-full bg-up" />
        <i className="absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-down" /><i className="absolute -right-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-up" />
        <M v={now} top /><M v={next} />
      </div>
    </div>
  )
}

/* ---------- chart modal (پولبک / مستعد رشد) ---------- */
const RANGES = [['1m', '۱ ماه', 22], ['2m', '۲ ماه', 44], ['3m', '۳ ماه', 66], ['6m', '۶ ماه', 130], ['9m', '۹ ماه', 190], ['1y', '۱ سال', 250], ['2y', '۲ سال', 500]]
function ToolChart({ open, close, s, base, line, sr, initRange = '6m' }) {
  const [r, setR] = useState(initRange)
  const n = RANGES.find((x) => x[0] === r)[2]
  const data = useMemo(() => {
    if (!s) return []
    const R = rnd(s.length * 97 + n); let v = base * 0.7
    return Array.from({ length: n }, (_, i) => { v *= 1 + (R() - .46) * .035; const o = { i, v: Math.round(v), vol: Math.round(R() * 100), up: R() > .45 }; return o })
  }, [s, n, base])
  const vs = data.map((d) => d.v), lo = Math.min(...vs), hi = Math.max(...vs)
  // resistance line between the two highest peaks of the first half and the second half
  const res = useMemo(() => {
    if (!line || data.length < 4) return null
    const h = Math.floor(data.length / 2), a = data.slice(0, h).reduce((m, d) => (d.v > m.v ? d : m)), b = data.slice(h, -5).reduce((m, d) => (d.v > m.v ? d : m), data[h])
    return data.map((d) => ({ ...d, res: a.v + ((b.v - a.v) * (d.i - a.i)) / ((b.i - a.i) || 1) })).map((d) => (d.i >= a.i ? d : { ...d, res: null }))
  }, [data, line])
  // support / resistance: lines through the two highest peaks and the two lowest troughs (none on short ranges)
  const srData = useMemo(() => {
    if (!sr || data.length < 40) return null
    const h = Math.floor(data.length / 2), A = data.slice(0, h), B = data.slice(h)
    const mx = (a) => a.reduce((m, d) => (d.v > m.v ? d : m)), mn = (a) => a.reduce((m, d) => (d.v < m.v ? d : m))
    const fit = (a, b) => (i) => a.v + ((b.v - a.v) * (i - a.i)) / ((b.i - a.i) || 1)
    const r = fit(mx(A), mx(B)), u = fit(mn(A), mn(B))
    return data.map((d) => ({ ...d, res: r(d.i), sup: u(d.i) }))
  }, [data, sr])
  const shown = srData || res || data
  return (
    <Modal open={open} onClose={close} title={s ? `${line ? 'پولبک' : 'نمودار'} ${s}` : ''} visible>
      <div className="h-72" dir="ltr">
        <ResponsiveContainer>
          <ComposedChart data={shown} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" />
            <XAxis dataKey="i" hide />
            <YAxis yAxisId="p" orientation="right" domain={[lo * .97, hi * 1.02]} width={60} tick={{ fill: 'rgb(var(--muted))', fontSize: 11 }} tickFormatter={(v) => fa(Math.round(v))} tickLine={false} axisLine={false} />
            <YAxis yAxisId="v" hide domain={[0, 400]} />
            <Tooltip contentStyle={{ background: 'rgb(var(--surface2))', border: '1px solid rgb(var(--line))', borderRadius: 12, fontSize: 12 }} formatter={(v, k) => [fa(Math.round(v)), k === 'v' ? 'قیمت' : k === 'vol' ? 'حجم' : k === 'sup' ? 'حمایت' : 'مقاومت']} labelFormatter={() => ''} />
            <Bar yAxisId="v" dataKey="vol" isAnimationActive={false}>{data.map((d) => <Cell key={d.i} fill={d.up ? 'rgb(var(--up))' : 'rgb(var(--down))'} fillOpacity=".5" />)}</Bar>
            <Line yAxisId="p" dataKey="v" stroke="#2E62FF" strokeWidth={2} dot={false} isAnimationActive={false} />
            {(res || srData) && <Line yAxisId="p" dataKey="res" stroke="rgb(var(--down))" strokeWidth={1.5} dot={false} isAnimationActive={false} connectNulls />}
            {srData && <Line yAxisId="p" dataKey="sup" stroke="rgb(var(--up))" strokeWidth={1.5} dot={false} isAnimationActive={false} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {!line && !srData && <p className="mt-2 text-center text-xs text-down">خط حمایت و مقاومت در بازه انتخابی وجود ندارد!</p>}
      <div className="seg mt-3 !h-9 w-full">{RANGES.map(([k, t]) => (
        <button key={k} onClick={() => setR(k)} className="seg-item flex-1 justify-center">
          {r === k && <motion.span layoutId="tc-r" className="absolute inset-0 rounded-[10px] bg-brand" />}
          <span className={`relative ${r === k ? 'font-bold text-white' : ''}`}>{t}</span>
        </button>
      ))}</div>
    </Modal>
  )
}

/* ---------- left panel: selected tool ---------- */
export function ToolView() {
  const k = useTool(), tool = TOOLS.find((x) => x.k === k)
  return (
    <div className="scroll-y h-full p-5">
      <div className="mb-4 flex items-center gap-2"><i className={`h-5 w-1 rounded-full ${tool.c}`} /><h2 className="text-lg font-extrabold">{tool.t}</h2></div>
      <p className="-mt-2 mb-4 text-xs text-muted">{tool.d}</p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: .05 } }} transition={{ duration: .18 }}>
          {k === 'pdiffUp' || k === 'pdiffDn' ? <PriceDiff rows={k === 'pdiffUp' ? DIFF_UP : DIFF_DN} />
            : k === 'pullback' ? <Pullback />
            : k === 'diverge' ? <Diverge />
            : k === 'growth' ? <Growth />
            : k === 'sr' ? <SupRes />
            : k === 'vol' ? <SusVol />
            : k === 'qbuy' ? <Queue rows={QBUY} buy />
            : k === 'qsell' ? <Queue rows={QSELL} />
            : k === 'filters' ? <Filters />
            : k === 'qtom' ? <QTomorrow />
            : k === 'patterns' ? <Patterns />
            : k === 'rights' ? <Rights />
            : <Capital />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function PriceDiff({ rows }) {
  return <div className="grid gap-3 xl:grid-cols-2">{rows.map(([s, m, now, next, t]) => (
    <Row key={s}>
      <div className="flex items-center justify-between text-xs"><Sym s={s} m={MK[m]} /><span className="num text-muted">{t} · ۱۴۰۵/۰۹/۲۱</span></div>
      <div className="mt-2 flex justify-between text-xs text-muted"><span>قیمت در حال معامله: <b className="num text-sm text-ink">{fa(now)}</b></span><span>قیمت روز بعد: <b className="num text-sm text-ink">{fa(next)}</b></span></div>
      <DiffBar now={now} next={next} />
    </Row>
  ))}</div>
}

function Pullback() {
  const [mode, setMode] = useState('now'), [ch, setCh] = useState(null)
  const rows = mode === 'now' ? PULL : PULL_OLD
  return (
    <>
      <div className="mb-3 max-w-xs"><Seg id="pb-m" v={mode} set={setMode} opts={[['now', 'پولبک‌های فعلی'], ['old', 'پولبک‌های گذشته']]} /></div>
      <div className="grid gap-3 xl:grid-cols-2">{rows.map(([s, m, p]) => (
        <Row key={s}>
          <div className="flex items-center justify-between text-xs"><Sym s={s} m={MK[m]} /><span className="num text-muted">{mode === 'now' ? '۱۴۰۵/۰۹/۱۸' : '۱۴۰۵/۰۹/۱۷'}</span></div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted">
            <span>{mode === 'old' && <>قیمت: <b className="num ml-3 text-sm text-ink">{fa(p)}</b></>}بازه پولبک: <b className="text-sm text-ink">۶ ماه</b></span>
            <Btn onClick={() => setCh({ s, p })}>{mode === 'now' ? 'نمایش مقاومت شکسته‌شده' : 'نمایش نقطه پولبک'}</Btn>
          </div>
        </Row>
      ))}</div>
      <ToolChart open={!!ch} close={() => setCh(null)} s={ch?.s} base={ch?.p || 1000} line />
    </>
  )
}

function Diverge() {
  const [ind, setInd] = useState('macd'), [side, setSide] = useState(0)
  const [pos, neg] = DIV[ind], rows = side === 0 ? pos : neg
  return (
    <>
      <Seg id="dv-s" v={side} set={setSide} opts={[[0, `واگرایی مثبت (${fa(pos.length)})`], [1, `واگرایی منفی (${fa(neg.length)})`]]} />
      <div className="mt-3 flex flex-wrap gap-1.5">{IND.map(([k, t]) => (
        <button key={k} onClick={() => setInd(k)} className={`rounded-lg border px-3 py-1 text-xs transition-colors ${ind === k ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`} dir="ltr">{t}</button>
      ))}</div>
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        {rows.length ? rows.map(([s, m, hidden]) => (
          <Row key={s}>
            <Sym s={s} m={MK[m]} />
            <p className="mt-2 text-xs text-muted"><span dir="ltr">{IND.find((x) => x[0] === ind)[1]}</span>: مشاهده <b className="text-ink">واگرایی {hidden ? 'مخفی ' : ''}</b><b className={side === 0 ? 'text-up' : 'text-down'}>{side === 0 ? 'مثبت' : 'منفی'}</b> در تاریخ <span className="num text-ink">۱۴۰۵/۰۹/۱۸</span></p>
          </Row>
        )) : <div className="xl:col-span-2"><Empty /></div>}
      </div>
    </>
  )
}

function Growth() {
  const [t, setT] = useState('div'), [ch, setCh] = useState(null)
  const rows = GROW[t]
  return (
    <>
      <Seg id="gr-t" v={t} set={setT} opts={[['hammer', `چکش (${fa(GROW.hammer.length)})`], ['maru', `ماروبوزو (${fa(GROW.maru.length)})`], ['div', `واگرایی (${fa(GROW.div.length)})`]]} />
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        {rows.length ? rows.map(([s, m, r]) => (
          <Row key={s}>
            <div className="flex items-center justify-between text-xs"><Sym s={s} m={MK[m]} /><span className="num text-muted">۱۴۰۵/۰۹/۱۸</span></div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted"><span>بازه حمایت استفاده‌شده: <b className="text-sm text-ink">{r}</b></span><Btn onClick={() => setCh(s)}>نمایش نمودار</Btn></div>
          </Row>
        )) : <div className="xl:col-span-2"><Empty /></div>}
      </div>
      <ToolChart open={!!ch} close={() => setCh(null)} s={ch} base={76000} initRange="1m" />
    </>
  )
}

function Capital() {
  const [type, setType] = useState(0), [q, setQ] = useState(''), [applied, setApplied] = useState({ type: 0, q: '' })
  const rows = CAP.filter(([s, , ti]) => (!applied.type || ti === applied.type) && (!applied.q || s.includes(applied.q.trim())))
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        <select value={type} onChange={(e) => setType(+e.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand/60">
          {CAP_TYPES.map((t, i) => <option key={t} value={i}>{t}</option>)}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setApplied({ type, q })} placeholder="نماد" className="h-10 w-36 rounded-xl border border-line bg-surface2/40 px-3 text-center text-sm outline-none focus:border-brand/60" />
        <button onClick={() => setApplied({ type, q })} className="h-10 rounded-xl bg-brand/15 px-5 text-sm font-bold text-brand-light hover:bg-brand/25">جستجو</button>
      </div>
      <div className="space-y-2">
        {rows.length ? rows.map(([s, n, ti, t, d]) => (
          <Row key={s + t}>
            <div className="flex items-center justify-between gap-2 text-xs"><span className="truncate"><b className="text-brand-light">{s}</b> <span className="text-muted">({n})</span></span><span className="num shrink-0 text-muted">{d} · {t}</span></div>
            <p className="mt-1.5 text-sm"><Hi t={CAP_TYPES[ti]} /></p>
          </Row>
        )) : <Empty t="اطلاعیه‌ای با این شرایط پیدا نشد" />}
      </div>
    </>
  )
}

const pctS = (v) => `${v > 0 ? '+' : ''}${fa(v, 2)}٪`
const SymM = ({ s, m }) => (m < 0 ? <b className="text-brand-light">{s}</b> : <Sym s={s} m={MK[m]} />)

function SupRes() {
  const [side, setSide] = useState('sup'), [r, setR] = useState('1m'), [ch, setCh] = useState(null)
  const rows = side === 'sup' ? SR_SUP : SR_RES
  return (
    <>
      <Seg id="sr-s" v={side} set={setSide} opts={[['sup', 'حمایت (۱۳۹)'], ['res', 'مقاومت (۳۴۹)']]} />
      <div className="mt-3 grid gap-3 xl:grid-cols-2">{rows.map(([s, m, p]) => (
        <Row key={s}>
          <div className="flex items-center justify-between text-xs"><Sym s={s} m={MK[m]} /><span className="num text-muted">۱۴۰۵/۰۹/۱۸</span></div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted">
            <span>قیمت {side === 'sup' ? 'حمایت' : 'مقاومت'}: <b className={`num text-sm ${side === 'sup' ? 'text-up' : 'text-down'}`}>{fa(p)}</b></span>
            <Btn onClick={() => setCh({ s, p })}>نمایش نمودار</Btn>
          </div>
        </Row>
      ))}</div>
      <div className="mt-3"><Seg id="sr-r" v={r} set={setR} opts={SR_RANGES} /></div>
      <ToolChart open={!!ch} close={() => setCh(null)} s={ch?.s} base={ch?.p || 1000} sr initRange="9m" />
    </>
  )
}

function SusVol() {
  return <div className="grid gap-3 xl:grid-cols-2">{VOL.map(([s, m, p, c, v, avg]) => {
    const ratio = v / avg
    return (
      <Row key={s}>
        <div className="flex items-center justify-between text-xs"><Sym s={s} m={MK[m]} /><span className="num text-muted">۱۰:۳۴:۲۴ · ۱۴۰۵/۰۹/۲۱</span></div>
        <div className="mt-2 grid grid-cols-2 gap-y-1.5 text-xs text-muted">
          <span>قیمت: <b className="num text-sm text-ink">{fa(p)}</b> <span className={`num ${c >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">({pctS(c)})</span></span>
          <span className="text-left">حجم معامله: <b className="num text-sm text-ink">{fa(v)}</b></span>
          <span>نسبت به میانگین: <b className={`num text-base ${c >= 0 ? 'text-up' : 'text-down'}`}>{fa(ratio, 1)}</b></span>
          <span className="text-left">م. حجم ۱ ماهه: <b className="num text-sm text-ink">{fa(avg)}</b></span>
        </div>
      </Row>
    )
  })}</div>
}

function Queue({ rows, buy }) {
  return <div className="grid gap-3 xl:grid-cols-2">{rows.map(([s, m, v, t]) => (
    <Row key={s}>
      <div className="flex items-center justify-between text-xs"><SymM s={s} m={m} /><span className="num text-muted">{t} · ۱۴۰۵/۰۹/۲۱</span></div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted">
        <span>حجم: <b className="num text-sm text-ink">{fa(v)}</b></span>
        <span>صف: <b className={`text-sm ${buy ? 'text-up' : 'text-down'}`}>{buy ? 'خرید' : 'فروش'}</b></span>
      </div>
    </Row>
  ))}</div>
}

function Filters() {
  const [f, setF] = useState(null)
  const all = FILTERS.flatMap(([, x]) => x)
  if (f) {
    const up = all.find((x) => x[0] === f)?.[1]
    const R = rnd(f.length * 31)
    const rows = F_SYMS.map(([s, m], i) => { const c = (up ? 10 : -10) * (1 - i * .08) * (.85 + R() * .15), p = Math.round(500 + R() * 130000); return { s, m, c, p, cl: Math.round(p * (1 - (R() - .5) * .02)), cc: c * (.85 + R() * .15) } })
    return (
      <>
        <div className="mb-3 flex gap-2">
          <button onClick={() => setF(null)} className="h-10 shrink-0 rounded-xl border border-line px-3 text-sm text-muted hover:text-ink">همه فیلترها</button>
          <select value={f} onChange={(e) => setF(e.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand/60">
            {FILTERS.map(([g, x]) => <optgroup key={g} label={g}>{x.map(([t]) => <option key={t} value={t}>{t}</option>)}</optgroup>)}
          </select>
        </div>
        <div className="grid gap-3 xl:grid-cols-2">{rows.map((r) => (
          <Row key={r.s}>
            <div className="flex items-center justify-between text-xs"><SymM s={r.s} m={r.m} /><span className="num text-muted">۱۰:۳۵:۵۰ · ۱۴۰۵/۰۹/۲۱</span></div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted">
              <span>آخرین: <b className="num text-sm text-ink">{fa(r.p)}</b> <span className={`num ${r.c >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">({pctS(r.c)})</span></span>
              <span>پایانی: <b className="num text-sm text-ink">{fa(r.cl)}</b> <span className={`num ${r.cc >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">({pctS(r.cc)})</span></span>
            </div>
          </Row>
        ))}</div>
      </>
    )
  }
  return <div className="space-y-4">{FILTERS.map(([g, x]) => (
    <section key={g}>
      <h3 className="mb-2 text-sm font-bold">{g}</h3>
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">{x.map(([t, up]) => (
        <button key={t} onClick={() => setF(t)} className="flex items-center gap-2 rounded-xl border border-line bg-surface2/25 px-3 py-2.5 text-right text-xs transition-colors hover:border-brand/50 hover:bg-brand/10">
          <i className={`h-4 w-0.5 shrink-0 rounded-full ${up ? 'bg-up' : 'bg-down'}`} /><span className="flex-1">{t}</span>
        </button>
      ))}</div>
    </section>
  ))}</div>
}

function QTomorrow() {
  const [side, setSide] = useState('buy')
  return (
    <>
      <Seg id="qt-s" v={side} set={setSide} opts={[['buy', 'صف خرید (۰)'], ['sell', 'صف فروش (۰)']]} />
      <div className="grid h-72 place-items-center text-sm text-muted">اخیراً نمادی ثبت نشده است!</div>
    </>
  )
}

/* pattern card: price wandering between two trend lines, then breaking out */
function PatternCard({ s, n, base, kind, seed }) {
  const data = useMemo(() => {
    const R = rnd(seed), N = 60, k = { pennant: [.92, 1.03, .6, 1.0], flag: [1, .92, .9, .82], fwedge: [1.12, .9, .9, .88], rwedge: [.88, 1.05, .66, 1.02], tri: [1.25, .98, .8, .98] }[kind]
    const top = (i) => base * (k[0] + (k[1] - k[0]) * i / (N * .8)), bot = (i) => base * (k[2] + (k[3] - k[2]) * i / (N * .8))
    const brk = kind === 'rwedge' ? -1 : 1
    return Array.from({ length: N }, (_, i) => {
      const inside = i < N * .8, t = top(i), b = bot(i)
      const v = inside ? b + (t - b) * (.5 + .46 * Math.sin(i / 2.2 + seed) * (.75 + R() * .25)) : top(N * .8) * (1 + brk * (i - N * .8) * .012)
      return { i, v, t: i <= N * .8 ? t : null, b: i <= N * .8 ? b : null }
    })
  }, [base, kind, seed])
  const vs = data.flatMap((d) => [d.v, d.t ?? d.v, d.b ?? d.v])
  return (
    <Row>
      <div className="mb-2 text-xs"><b className="text-brand-light">{s}</b> <span className="text-[11px] text-muted">({n})</span></div>
      <div className="h-40" dir="ltr">
        <ResponsiveContainer>
          <ComposedChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" />
            <XAxis dataKey="i" hide />
            <YAxis orientation="right" domain={[Math.min(...vs) * .98, Math.max(...vs) * 1.02]} width={56} tick={{ fill: 'rgb(var(--muted))', fontSize: 10 }} tickFormatter={(v) => fa(Math.round(v))} tickLine={false} axisLine={false} />
            <Line dataKey="v" stroke="#2E62FF" strokeWidth={2} dot={false} isAnimationActive={false} type="monotone" />
            <Line dataKey="t" stroke="rgb(var(--down))" strokeWidth={1.3} dot={false} isAnimationActive={false} />
            <Line dataKey="b" stroke="rgb(var(--down))" strokeWidth={1.3} dot={false} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Row>
  )
}

function Patterns() {
  const [p, setP] = useState('pennant')
  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs text-muted">نوع الگو:</span>
        <select value={p} onChange={(e) => setP(e.target.value)} className="h-10 w-64 rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand/60">
          {PATTERNS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
        </select>
        <span className="num mr-auto text-xs text-muted">۱۴۰۵/۰۹/۱۸</span>
      </div>
      <div className="grid gap-3 xl:grid-cols-2">{PAT_SYMS[p].map(([s, n, b], i) => <PatternCard key={p + s} s={s} n={n} base={b} kind={p} seed={i * 7 + p.length} />)}</div>
    </>
  )
}

function Rights() {
  const [sort, setSort] = useState({ k: 0, d: 1 })
  const cols = [['نماد', 0], ['قیمت حق تقدم', 2], ['قیمت سهم', 3], ['حاشیه سود', 4], ['بازار', 1]]
  const rows = [...RIGHTS].sort((a, b) => { const x = a[sort.k] ?? -1, y = b[sort.k] ?? -1; return (x > y ? 1 : x < y ? -1 : 0) * sort.d })
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <table className="w-full text-sm">
        <thead className="bg-surface2/50 text-xs text-muted"><tr>{cols.map(([t, k]) => (
          <th key={t} onClick={() => setSort((s) => ({ k, d: s.k === k ? -s.d : 1 }))} className="cursor-pointer select-none px-3 py-2.5 text-right font-medium hover:text-ink">
            {t} <span className={sort.k === k ? 'text-brand-light' : 'opacity-40'}>{sort.k === k && sort.d < 0 ? '▼' : '▲'}</span>
          </th>
        ))}</tr></thead>
        <tbody>{rows.map(([s, m, rp, sp, mg]) => (
          <tr key={s} className="border-t border-line/60 hover:bg-surface2/30">
            <td className="px-3 py-2.5"><span className="flex items-center gap-2"><i className={`h-2 w-2 rounded-sm ${mg != null || rp < sp ? 'bg-up' : 'bg-down'}`} />{s}</span></td>
            <td className="num px-3 py-2.5">{fa(rp)}</td>
            <td className="num px-3 py-2.5">{fa(sp)}</td>
            <td className="num px-3 py-2.5">{mg == null ? '-' : <>{fa(mg)} <span className="text-[11px] text-up">({fa(mg / (sp - mg) * 100, 2)}٪)</span></>}</td>
            <td className="px-3 py-2.5 text-muted">{MK[m]}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}
