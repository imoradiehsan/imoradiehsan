import GL from './glyphs'
import { toast } from './Toast'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Tooltip2, { ChartTip } from './Tooltip'
import { InfoSquare, Setting, CloseSquare, Search } from 'react-iconly'
import { Modal, SymTile, Dropdown } from './SitePanel'
import { COIN_ICONS, FLAGS, GOODS_ICONS, GOODS_FLAG } from '../data/icons'
import { motion, AnimatePresence } from 'framer-motion'
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { fa, SYMBOLS } from '../data/market'
import { useSort, SortHead } from './sort'
import EmptyState from './Empty'

/* «ابزارها»: market screens. Tools with a spec have a page; the rest are disabled until specified. */
export const TOOLS = [
  { k: 'sr', t: 'حمایت و مقاومت', d: 'نزدیک خط حمایت یا مقاومت', c: 'bg-brand', n: 488, on: true },
  { k: 'pullback', t: 'پولبک', d: 'بازگشت به مقاومت شکسته', c: 'bg-brand', n: 6, on: true },
  { k: 'patterns', t: 'الگوها', d: 'الگوهای پرچم، کنج و مثلث', c: 'bg-amber-400', n: 118, on: true },
  { k: 'diverge', t: 'واگرایی مثبت و منفی', d: 'واگرایی در اندیکاتورها', c: 'bg-amber-400', n: 22, on: true },
  { k: 'growth', t: 'مستعد رشد', d: 'حمایت همراه کندل برگشتی', c: 'bg-brand', n: 1, on: true },
  { k: 'filters', t: 'فیلترهای آماده', d: 'فیلترهای قیمت، صف و پول', c: 'bg-brand', on: true },
  { k: 'pdiffUp', t: 'اختلاف قیمت مثبت', d: 'گران‌تر از قیمت روز بعد', c: 'bg-up', n: 6, on: true },
  { k: 'pdiffDn', t: 'اختلاف قیمت منفی', d: 'ارزان‌تر از قیمت روز بعد', c: 'bg-down', n: 1, on: true },
  { k: 'vol', t: 'حجم معاملات مشکوک', d: 'حجم چند برابر میانگین ماه', c: 'bg-amber-400', n: 11, on: true },
  { k: 'qbuy', t: 'از بین رفتن صف خرید', d: 'صف خرید رو به از بین رفتن', c: 'bg-up', n: 17, on: true },
  { k: 'qsell', t: 'جمع شدن صف فروش', d: 'صف فروش در حال جمع شدن', c: 'bg-down', n: 4, on: true },
  { k: 'qtom', t: 'صف‌های فردا', d: 'صف احتمالی خرید یا فروش', c: 'bg-brand', n: 0, on: true },
  { k: 'holders', t: 'سهامداران عمده', d: 'تغییرات سهامداران عمده', c: 'bg-down', n: 2697, on: true },
  { k: 'capital', t: 'افزایش سرمایه', d: 'گزارش‌های افزایش سرمایه', c: 'bg-brand', n: 8, on: true },
  { k: 'rights', t: 'حق تقدم', d: 'عرضه حق تقدم و حاشیه سود', c: 'bg-brand', n: 7, on: true },
  { k: 'agm', t: 'مجمع', d: 'تاریخ و دستور مجامع پیش رو', c: 'bg-brand', n: 45, on: true },
  { k: 'funds', t: 'صندوق‌های قابل معامله', d: 'صندوق‌ها و جریان پول آن‌ها', c: 'bg-brand', on: true },
  { k: 'fx', t: 'ارز، سکه، طلا، فلزات', d: 'قیمت ارز، سکه، طلا و فلز', c: 'bg-brand', on: true },
  { k: 'crypto', t: 'کریپتو و فارکس', d: 'قیمت ارز دیجیتال و فارکس', c: 'bg-amber-400', on: true },
  { k: 'option', t: 'آپشن', d: 'زنجیره و نقشه بازار آپشن', c: 'bg-violet-500' },
  { k: 'news', t: 'اخبار', d: 'آخرین اخبار منابع معتبر', c: 'bg-brand', on: true },
]
// merged tools: one menu item, members shown as tabs
export const TOOL_GROUPS = [
  { k: 'pdiffUp', t: 'اختلاف قیمت', d: 'اختلاف قیمت مثبت و منفی با روز بعد', m: [['pdiffUp', 'مثبت'], ['pdiffDn', 'منفی']] },
  { k: 'qbuy', t: 'صف‌ها', d: 'صف خرید، صف فروش و صف‌های فردا', m: [['qbuy', 'صف خرید'], ['qsell', 'صف فروش'], ['qtom', 'صف‌های فردا']] },
  { k: 'capital', t: 'افزایش سرمایه و حق تقدم', d: 'گزارش افزایش سرمایه و عرضه حق تقدم', m: [['capital', 'افزایش سرمایه'], ['rights', 'حق تقدم']] },
]
export const toolGroup = (k) => TOOL_GROUPS.find((g) => g.m.some(([x]) => x === k))
export const toolTitle = (k) => toolGroup(k)?.t || TOOLS.find((x) => x.k === k)?.t
export const MENU_TOOLS = TOOLS.filter((x) => !TOOL_GROUPS.some((g) => g.m.some(([m]) => m === x.k) && g.k !== x.k)).map((x) => { const g = TOOL_GROUPS.find((g) => g.k === x.k); return g ? { ...x, t: g.t, d: g.d } : x })
export const TOOL_KEYS = new Set(TOOLS.filter((x) => x.on).map((x) => x.k))

// shared state: chosen tool (right panel list) and chosen row (left panel detail)
let st = { tool: null, item: null, ind: 'macd' }
const subs = new Set()
const set = (v) => { st = { ...st, ...v }; subs.forEach((f) => f()) }
export const selectTool = (tool) => { if (tool !== st.tool) set({ tool, item: null }) }
const pick = (item) => set({ item })
export const restoreTool = (tool, item) => set({ tool, item })
const setInd = (ind) => set({ ind })
// a small node a tool can show at the end of the app bar (e.g. forex market status)
export const setToolBar = (bar) => set({ bar })
export const useTools = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)

// card title: the symbol is the strongest text on every tool card; market and details stay small
const Sym = ({ s, m }) => <span className="inline-flex items-baseline gap-1.5"><b className="text-[15px] font-extrabold text-ink transition-colors group-hover:text-brand-light">{s}</b><span className="text-[11px] text-muted">{m}</span></span>
const Seg = ({ opts, v, set, id }) => (
  <div className="seg !h-9 w-full">{opts.map(([k, t]) => (
    <button key={k} onClick={() => set(k)} className="seg-item flex-1 justify-center">
      {v === k && <motion.span layoutId={id} className="absolute inset-0 rounded-lg bg-brand shadow-glow" />}
      <span className={`relative ${v === k ? 'font-bold text-white' : ''}`}>{t}</span>
    </button>
  ))}</div>
)
const Tabs = ({ opts, v, set, id }) => (
  <div className="sticky -top-3 z-10 -mx-3 -mt-3 mb-3 grid border-b border-line bg-surface" style={{ gridTemplateColumns: `repeat(${opts.length}, 1fr)` }}>{opts.map(([k, t]) => (
    <button key={k} onClick={() => set(k)} className={`relative h-12 text-sm ${v === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>
      {t}{v === k && <motion.span layoutId={id} className={`absolute ${opts.length > 3 ? "inset-x-3" : "inset-x-8"} -bottom-px h-0.5 rounded-full bg-brand-light`} />}
    </button>
  ))}</div>
)
const IndChips = () => {
  const { ind } = useTools()
  return <div className="-mx-4 mb-4 flex border-b border-line px-2" dir="ltr">{IND.map(([k, t]) => (
    <button key={k} onClick={() => setInd(k)} className={`relative flex-1 py-3 text-sm transition-colors ${ind === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>
      {t}{ind === k && <motion.span layoutId="ind-tab" className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand-light" />}
    </button>
  ))}</div>
}
// empty state: icon, title, hint. Its top is set so the content sits at the same height in
// both panels, whatever is above it.
function Empty({ t = 'اخیراً نمادی ثبت نشده است!', d = 'به‌محض ثبت مورد جدید، اینجا نمایش داده می‌شود' }) {
  return <EmptyState t={t} d={d} />
}
const MK = ['بورس', 'فرابورس', 'فرابورس پایه']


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
export const CAP = [['بزندگی', 'بیمه زندگی آگاه', 3, '۰۹:۴۵:۳۵', '۱۴۰۵/۰۹/۲۱'], ['کباده', 'تهیه و تولید خاک نسوز استقلال آباده', 6, '۰۹:۲۲:۴۱', '۱۴۰۵/۰۹/۲۱'], ['خزر', 'فنرسازی زر', 6, '۰۸:۲۰:۱۱', '۱۴۰۵/۰۹/۲۱'], ['فولای', 'صنایع فولاد آلیاژی یزد', 6, '۰۸:۱۹:۵۹', '۱۴۰۵/۰۹/۲۱'], ['دسبحان', 'سبحان دارو', 6, '۰۸:۱۹:۲۶', '۱۴۰۵/۰۹/۲۱'], ['ولقمان', 'گروه سرمایه‌گذاری لقمان', 6, '۰۸:۱۹:۰۹', '۱۴۰۵/۰۹/۲۱'], ['بکابل', 'سیم و کابل ابهر', 6, '۰۸:۱۹:۰۰', '۱۴۰۵/۰۹/۲۱'], ['شیراز', 'پتروشیمی شیراز', 8, '۱۹:۳۵:۳۴', '۱۴۰۵/۰۹/۱۹']]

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
const HOLD = [
  ['ابتکار', 1, 'شخص حقیقی', 21.2e9, -500000, -0.25, 3.0e6, 1.524, 2.5e6, 1.274],
  ['اپرداز', 1, 'صندوق س.ا.بازارگردانی تاک ترنج BFM', 14.4e9, 1.8e6, 0.081, 125.3e6, 5.568, 127.1e6, 5.649],
  ['اتکاسا', 1, 'صندوق سرمایه گذاری ا.ب.معاملات سرآمد BFM', 17.3e9, -2.5e6, -0.05, 79.8e6, 1.596, 77.3e6, 1.546],
  ['اتکام', 0, 'صندوق سرمایه گذاری ا.ب.اکسیرسودا BFM', 5.2e9, -1.8e6, -0.009, 282.2e6, 1.411, 280.4e6, 1.402],
  ['اتکای', 1, 'شرکت آینده سازان دانش گسترتوسن-سهامی خاص', 494.6e9, 113.7e6, 0.422, 877.2e6, 3.248, 990.9e6, 3.67],
  ['البرز', 0, 'شرکت سرمایه گذاری صندوق بازنشستگی', 38.1e9, 6.4e6, 0.12, 410.5e6, 7.84, 416.9e6, 7.96],
  ['بترانس', 0, 'صندوق سرمایه گذاری بخشی صنایع مفید', 9.7e9, -3.1e6, -0.07, 142.0e6, 3.12, 138.9e6, 3.05],
]
const HOLD_HELP = [
  ['سهامدار عمده کیست؟', 'هر نهاد یا شخصی که دارای بیش از یک درصد سهام شرکتی باشد، سهامدار عمده نامیده می‌شود. سهامداران عمده می‌توانند شامل اشخاص حقیقی و حقوقی باشند.'],
  ['این بخش شامل چه اطلاعات و امکاناتی می‌باشد؟', 'در این صفحه آخرین تغییرات سهامداران عمده نمادها به همراه دارایی فعلی و قبلی آن‌ها قابل مشاهده می‌باشد. در صورتی که سهامدار اقدام به خرید سهام شرکت مورد نظر نماید حجم معامله با رنگ سبز و در صورت فروش با رنگ قرمز نمایش داده می‌شود.\n\nنکته: به روز رسانی این اطلاعات پس از اتمام بازار و اعلام آن از طرف سازمان بورس، حدوداً ساعت ۷ صبح صورت می‌گیرد.'],
  ['تغییر سهامدار عمده چه زمانی اتفاق می‌افتد؟', 'یکی از موارد مهمی که ممکن است با آن رو به رو شوید و برای شما سوال پیش آید این است که بین حجم معاملات صفحه نماد با حجم معاملات سهامدار عمده در یک روز معاملاتی مشخص تفاوت وجود داشته باشد. علت این است که تغییر دارایی سهامداران عمده فقط ناشی از معاملات نیست و سایر نقل و انتقالات را نیز در بر دارد. درواقع تغییر سهام لزوماً از طریق معاملات آنلاین نیست و می‌تواند به صورت بلوکی نیز باشد، حتی زمانی که نماد بسته است می‌تواند تغییر سهام رخ دهد.'],
]
const RIGHTS = [['بزندگیح', 2, 1537, 6370, 3833, 151.08, 0], ['تپسیح', 1, 5800, 6140, null, null, 1], ['تجلیح', 1, 2714, 4050, 336, 9.05, 1], ['راپاح', 2, 4050, 4830, null, null, 0], ['ساپاح', 1, 3910, 5620, 710, 14.46, 1], ['شبندرح', 0, 1000, 13710, 11710, 585.5, 0], ['فروسح', 0, 1000, 1926, null, null, 0], ['کنورح', 0, 6600, 8190, 590, 7.76, 1]]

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


/* ---------- list plumbing ---------- */
const pctS = (v) => `${v > 0 ? '+' : ''}${fa(v, 2)}٪`
const SymM = ({ s, m }) => (m < 0 || m == null ? <b className="text-[15px] font-extrabold text-ink transition-colors group-hover:text-brand-light">{s}</b> : <Sym s={s} m={MK[m]} />)
const Pc = ({ v }) => <span className={`num ${v >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">({pctS(v)})</span>

// keep a row selected: the first one when the tool opens or the current row leaves the list
function useAuto(items) {
  const { tool, item } = useTools()
  useEffect(() => { if (!items.some((x) => x.key === item?.key)) pick(items[0] || null) }, [tool, items.map((x) => x.key).join()])
}
function Item({ it, children }) {
  const { item } = useTools(), on = item?.key === it.key
  return (
    <button onClick={() => pick(it)} className={`group block w-full rounded-2xl border p-3.5 text-right transition-colors ${on ? 'border-brand/70 bg-brand/10' : 'border-line bg-surface2/25 dark:bg-card hover:border-brand/40'}`}>{children}</button>
  )
}
const Head = ({ s, m, t }) => <div className="flex items-center justify-between gap-2 text-xs"><SymM s={s} m={m} /><span className="num shrink-0 text-[11px] text-muted">{t}</span></div>
const List = ({ items, render, empty }) => { useAuto(items); return items.length ? <div className="space-y-2">{items.map((it) => <Item key={it.key} it={it}>{render(it)}</Item>)}</div> : (empty || <Empty />) }

/* ---------- right panel: tools, then the chosen tool's rows ---------- */
export function ToolsList({ open }) {
  const { tool } = useTools(), T = TOOLS.find((x) => x.k === tool)
  if (!T) return (
    <div className="space-y-2 p-3">
      {TOOLS.map((x) => (
        <button key={x.k} disabled={!x.on} onClick={() => { selectTool(x.k); open?.() }} title={x.on ? '' : 'به‌زودی'}
          className={`block w-full rounded-2xl border p-3 text-right transition-colors ${!x.on ? 'cursor-not-allowed border-line opacity-40' : 'border-line bg-surface2/25 dark:bg-card hover:border-brand/40'}`}>
          <div className="flex items-center gap-2">
            <b className="flex-1 truncate text-sm">{x.t}</b>
            {!x.on ? <span className="rounded-md bg-surface2 px-1.5 py-0.5 text-[10px] text-muted">به‌زودی</span>
              : x.n != null && <span className="num rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-bold text-brand-light">{fa(x.n)}</span>}
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{x.d}</p>
        </button>
      ))}
    </div>
  )
  const G = toolGroup(tool)
  return (
    <div className="flex h-full flex-col">
      {G && <div className="grid shrink-0 border-b border-line" style={{ gridTemplateColumns: `repeat(${G.m.length}, 1fr)` }}>{G.m.map(([k, t]) => (
        <button key={k} onClick={() => selectTool(k)} className={`relative h-12 text-sm ${tool === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>{t}{tool === k && <motion.span layoutId="tool-group" className="absolute inset-x-6 -bottom-px h-0.5 rounded-full bg-brand-light" />}</button>))}</div>}
      <div className="scroll-y min-h-0 flex-1 p-3">
        {tool === 'pdiffUp' || tool === 'pdiffDn' ? <PriceDiff rows={tool === 'pdiffUp' ? DIFF_UP : DIFF_DN} />
          : tool === 'pullback' ? <Pullback />
          : tool === 'diverge' ? <Diverge />
          : tool === 'growth' ? <Growth />
          : tool === 'sr' ? <SupRes />
          : tool === 'vol' ? <SusVol />
          : tool === 'qbuy' ? <Queue rows={QBUY} buy />
          : tool === 'qsell' ? <Queue rows={QSELL} />
          : tool === 'filters' ? <Filters />
          : tool === 'qtom' ? <QTomorrow />
          : tool === 'patterns' ? <Patterns />
          : tool === 'rights' ? <Rights />
          : tool === 'holders' ? <Holders />
          : tool === 'crypto' ? <Crypto />
          : tool === 'fx' ? <Commodities />
          : tool === 'agm' ? <Agm />
          : tool === 'funds' ? <Funds />
          : tool === 'news' ? <NewsList />
          : <Capital />}
      </div>
    </div>
  )
}

/* ---------- charts ---------- */
// compact range picker: one button showing the current range, the list opens below it
function FilterMenu({ f, set }) {
  const [open, setOpen] = useState(false), ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const off = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', off); return () => document.removeEventListener('pointerdown', off)
  }, [open])
  const grp = FILTERS.find(([, x]) => x.some(([t]) => t === f))?.[0]
  return (
    <div ref={ref} className="relative min-w-0 flex-1">
      <button onClick={() => setOpen(!open)} className={`flex h-10 w-full items-center gap-2 rounded-xl border bg-surface2/40 px-3 text-sm transition-colors ${open ? 'border-brand/60' : 'border-line hover:border-brand/40'}`}>
        <span className="min-w-0 flex-1 truncate text-right"><span className="text-xs text-muted">{grp} · </span><b>{f}</b></span>
        <svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}><path d={GL['chevron-down']} /></svg>
      </button>
      {open && (
        <div className="glass-2 scroll-y absolute inset-x-0 top-11 z-30 max-h-[60vh] rounded-xl border border-line bg-surface2 py-1 shadow-2xl">
          {FILTERS.map(([g, x]) => (
            <div key={g}>
              <div className="px-3 pb-1 pt-2 text-[11px] font-bold text-muted">{g}</div>
              {x.map(([t]) => (
                <button key={t} onClick={() => { set(t); setOpen(false) }} className={`flex w-full items-center justify-between px-3 py-1.5 text-xs transition-colors hover:bg-surface ${f === t ? 'font-bold text-brand-light' : 'text-ink'}`}>
                  {t}{f === t && <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={GL.check} /></svg>}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function RangeMenu({ v, set }) {
  const [open, setOpen] = useState(false), ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const off = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', off); return () => document.removeEventListener('pointerdown', off)
  }, [open])
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className={`flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs transition-colors ${open ? 'border-brand/60 text-ink' : 'border-line text-ink hover:border-brand/40'}`}>
        <svg strokeLinejoin="round" strokeLinecap="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted"><path d={GL.calendar} /></svg>
        <b>{RANGES.find((x) => x[0] === v)[1]}</b>
        <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}><path d={GL['chevron-down']} /></svg>
      </button>
      {open && (
        <div className="glass-2 absolute right-0 top-9 z-30 w-28 overflow-hidden rounded-xl border border-line bg-surface2 py-1 shadow-2xl">
          {RANGES.map(([k, t]) => (
            <button key={k} onClick={() => { set(k); setOpen(false) }} className={`flex w-full items-center justify-between px-3 py-1.5 text-xs transition-colors hover:bg-surface ${v === k ? 'font-bold text-brand-light' : 'text-ink'}`}>
              {t}{v === k && <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={GL.check} /></svg>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
const RANGES = [['1m', '۱ ماه', 22], ['2m', '۲ ماه', 44], ['3m', '۳ ماه', 66], ['6m', '۶ ماه', 130], ['9m', '۹ ماه', 190], ['1y', '۱ سال', 250], ['2y', '۲ سال', 500]]
const LABEL = { pull: 'مقاومت شکسته‌شده', sr: 'خطوط حمایت و مقاومت', grow: 'خط حمایت', plain: 'نمودار قیمت' }
// candle drawn on a [low, high] range bar: wick over the full range, body between open and close
const Candle = ({ x, y, width, height, payload: d }) => {
  if (!d || height == null) return null
  const py = (v) => y + ((d.h - v) / ((d.h - d.l) || 1)) * height, up = d.c >= d.o, col = up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  const t = py(Math.max(d.o, d.c)), bh = Math.max(1, py(Math.min(d.o, d.c)) - t), w = Math.max(1, width * .7)
  return <g><line x1={x + width / 2} x2={x + width / 2} y1={y} y2={y + height} stroke={col} /><rect x={x + (width - w) / 2} y={t} width={w} height={bh} fill={col} /></g>
}
const Pill = ({ opts, v, set }) => (
  <div className="flex h-8 overflow-hidden rounded-lg border border-line text-xs">{opts.map(([k, t]) => (
    <button key={k} onClick={() => set(k)} className={`px-3 transition-colors ${v === k ? 'bg-surface2 font-bold text-ink' : 'text-muted hover:text-ink'}`}>{t}</button>
  ))}</div>
)
const IconBtn = ({ label, on, onClick, children }) => (
  <button onClick={onClick} aria-label={label} className={`grid h-8 w-8 place-items-center rounded-lg border transition-colors ${on ? 'border-brand/60 bg-brand/15 text-brand-light' : 'border-line text-muted hover:text-ink'}`}>
    {children}<Tooltip2 title={label} />
  </button>
)

// Jalali yy/mm/dd for `back` days before today, for chart hover cards
const jfmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' })
const tipDate = (back) => jfmt.format(new Date(Date.now() - back * 864e5))

function ToolChart({ s, base, mode, initRange = '6m', initType = 'line', noAdj, fill }) {
  const [r, setR] = useState(initRange), [type, setType] = useState(initType), [log, setLog] = useState(false), [adj, setAdj] = useState('adj'), [post, setPost] = useState(null), [text, setText] = useState('')
  const box = useRef(null)
  const n = RANGES.find((x) => x[0] === r)[2]
  const data = useMemo(() => {
    const R = rnd(s.length * 97 + n); let v = base * 0.7
    // unadjusted prices sit higher before a capital raise in the first part of the range
    const k = (i) => (adj === 'raw' && i < n * .4 ? 1.6 : 1)
    return Array.from({ length: n }, (_, i) => {
      const o = v; v *= 1 + (R() - .46) * .035
      const c = v, h = Math.max(o, c) * (1 + R() * .012), l = Math.min(o, c) * (1 - R() * .012), f = k(i)
      return { i, v: base < 1000 ? c * f : Math.round(c * f), o: o * f, c: c * f, h: h * f, l: l * f, vol: Math.round(R() * 100), up: c >= o }
    })
  }, [s, n, base, adj])
  const vs = data.flatMap((d) => (type === 'candle' ? [d.h, d.l] : [d.v])), lo = Math.min(...vs), hi = Math.max(...vs)
  // decimals for small prices (crypto / forex); share prices stay whole
  const dp = hi < .001 ? 8 : hi < 1 ? 5 : hi < 10 ? 4 : hi < 1000 ? 2 : 0, nf = (v) => fa(dp ? v : Math.round(v), dp)
  // pullback: broken resistance through two peaks; sr: resistance through peaks + support through troughs
  const shown = useMemo(() => {
    if (adj === 'raw' || data.length < 4 || (mode !== 'pull' && mode !== 'sr') || (mode === 'sr' && data.length < 40)) return null
    const h = Math.floor(data.length / 2), A = data.slice(0, h), B = mode === 'pull' ? data.slice(h, -5) : data.slice(h)
    const mx = (a) => a.reduce((m, d) => (d.v > m.v ? d : m)), mn = (a) => a.reduce((m, d) => (d.v < m.v ? d : m))
    const fit = (a, b) => (i) => a.v + ((b.v - a.v) * (i - a.i)) / ((b.i - a.i) || 1)
    const pa = mx(A), r = fit(pa, mx(B)), u = fit(mn(A), mn(B))
    return data.map((d) => ({ ...d, res: mode === 'pull' && d.i < pa.i ? null : r(d.i), sup: mode === 'sr' ? u(d.i) : null }))
  }, [data, mode, adj])
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())
  return (
    <div ref={box} className={`[&:fullscreen]:bg-surface [&:fullscreen]:p-6 ${fill ? 'flex min-h-0 flex-1 flex-col' : ''}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <RangeMenu v={r} set={setR} />
        <Pill opts={[['line', 'خطی'], ['candle', 'شمعی']]} v={type} set={setType} />
        <button onClick={() => setLog(!log)} className={`h-8 rounded-lg border px-3 text-xs transition-colors ${log ? 'border-brand/60 bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`} dir="ltr">log</button>
        {!noAdj && <Pill opts={[['adj', 'تعدیل‌شده'], ['raw', 'تعدیل‌نشده']]} v={adj} set={setAdj} />}
        <span className="flex-1" />
        <IconBtn label="انتشار تحلیل جدید" onClick={() => { setText(''); setPost('edit') }}>
          <svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={GL['file-add']} /></svg>
        </IconBtn>
        <IconBtn label="تمام‌صفحه" onClick={full}>
          <svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={GL.expand} /></svg>
        </IconBtn>
      </div>
      <div className={`${fill ? 'min-h-[200px] flex-1' : 'h-[380px]'} [:fullscreen_&]:h-[calc(100vh-140px)]`} dir="ltr">
        <ResponsiveContainer>
          <ComposedChart data={shown || data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" />
            <XAxis dataKey="i" hide />
            <YAxis yAxisId="p" orientation="right" scale={log ? 'log' : 'linear'} domain={[lo * .97, hi * 1.02]} allowDataOverflow width={dp > 2 ? 84 : 64} tick={{ fill: 'rgb(var(--muted))', fontSize: 12 }} tickFormatter={nf} tickLine={false} axisLine={false} />
            <YAxis yAxisId="v" hide domain={[0, 400]} />
            <Tooltip cursor={{ stroke: 'rgb(var(--muted))', strokeDasharray: '3 3' }} content={<ChartTip title={(d) => tipDate(n - 1 - d.i)} rows={(d) => [
              type === 'candle' ? ['آخرین', nf(d.c), '#2E62FF'] : ['قیمت', nf(d.v), '#2E62FF'],
              type === 'candle' && ['کمترین - بیشترین', `${nf(d.l)} - ${nf(d.h)}`],
              ['حجم', fa(d.vol * 96731 + (d.i * 7919) % 99991)],
            ]} />} />
            <Bar yAxisId="v" dataKey="vol" isAnimationActive={false}>{data.map((d) => <Cell key={d.i} fill={d.up ? 'rgb(var(--up))' : 'rgb(var(--down))'} fillOpacity=".5" />)}</Bar>
            {type === 'line' ? <Line yAxisId="p" dataKey="v" stroke="#2E62FF" strokeWidth={2} dot={false} isAnimationActive={false} />
              : <Bar yAxisId="p" dataKey={(d) => [d.l, d.h]} shape={<Candle />} isAnimationActive={false} />}
            {shown && <Line yAxisId="p" dataKey="res" stroke="rgb(var(--down))" strokeWidth={1.5} dot={false} isAnimationActive={false} />}
            {shown && mode === 'sr' && <Line yAxisId="p" dataKey="sup" stroke="rgb(var(--up))" strokeWidth={1.5} dot={false} isAnimationActive={false} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {adj === 'raw' && (mode === 'pull' || mode === 'sr') ? <p className="mt-2 text-center text-xs text-muted">خطوط {mode === 'pull' ? 'مقاومت' : 'حمایت و مقاومت'} روی نمودار تعدیل‌شده نمایش داده می‌شوند</p>
        : (mode === 'grow' || (mode === 'sr' && !shown)) && <p className="mt-2 text-center text-xs text-down">خط حمایت و مقاومت در بازه انتخابی وجود ندارد!</p>}
      <Modal side open={!!post} onClose={() => setPost(null)} title="انتشار تحلیل جدید"
        actions={post === 'sent' ? null : <>
          <button disabled={!text.trim()} onClick={() => setPost('sent')} className="h-11 flex-1 rounded-xl bg-brand font-bold text-white transition-opacity disabled:opacity-40">ارسال</button>
          <button onClick={() => setPost(null)} className="h-11 flex-1 rounded-xl border border-line bg-surface2/50 font-bold hover:border-brand/40">انصراف</button>
        </>}>
        {post === 'sent' ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-up/15 text-up"><svg strokeLinejoin="round" strokeLinecap="round" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={GL.check} /></svg></div>
            <b>تحلیل ارسال شد</b>
            <p className="mt-1 text-xs text-muted">پس از تایید ناظر نمایش داده می‌شود.</p>
          </div>
        ) : (<>
          <p className="mb-3 text-center text-xs text-muted">تحلیل‌های ارسالی پس از تایید توسط ناظر، نمایش داده می‌شوند.</p>
          <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-line bg-surface2/30 p-3 focus-within:border-brand/60">
            <div className="mb-3 h-44 w-full shrink-0 overflow-hidden rounded-xl border border-line bg-surface" dir="ltr">
              <ResponsiveContainer><ComposedChart data={shown || data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                <YAxis hide domain={[lo * .97, hi * 1.02]} /><XAxis dataKey="i" hide />
                <Line dataKey="v" stroke="#2E62FF" strokeWidth={1} dot={false} isAnimationActive={false} />
                {shown && <Line dataKey="res" stroke="rgb(var(--down))" strokeWidth={1} dot={false} isAnimationActive={false} />}
                {shown && mode === 'sr' && <Line dataKey="sup" stroke="rgb(var(--up))" strokeWidth={1} dot={false} isAnimationActive={false} />}
              </ComposedChart></ResponsiveContainer>
            </div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={1000} autoFocus placeholder="متن تحلیل را وارد کنید..." className="min-h-[120px] w-full flex-1 resize-none bg-transparent text-sm leading-7 outline-none placeholder:text-muted" />
          </div>
          <div className="mt-3 flex shrink-0 justify-between text-[11px] text-muted"><span>حمایت، مقاومت، هدف و حد ضرر را مشخص کنید.</span><span className="num">{fa(text.length)} / ۱۰۰۰</span></div>
        </>)}
      </Modal>
    </div>
  )
}

/* pattern: price wandering between two trend lines, then breaking out */
function PatternChart({ base, kind, seed, h = 'h-40', ticks = 10 }) {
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
    <div className={h} dir="ltr">
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" />
          <XAxis dataKey="i" hide />
          <YAxis orientation="right" domain={[Math.min(...vs) * .98, Math.max(...vs) * 1.02]} width={56} tick={{ fill: 'rgb(var(--muted))', fontSize: ticks }} tickFormatter={(v) => fa(Math.round(v))} tickLine={false} axisLine={false} />
          <Line dataKey="v" stroke="#2E62FF" strokeWidth={2} dot={false} isAnimationActive={false} type="monotone" />
          <Line dataKey="t" stroke="rgb(var(--down))" strokeWidth={1.3} dot={false} isAnimationActive={false} />
          <Line dataKey="b" stroke="rgb(var(--down))" strokeWidth={1.3} dot={false} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ---------- left panel: detail of the chosen row ---------- */
export function ToolView() {
  const { tool, item } = useTools(), T = TOOLS.find((x) => x.k === tool)
  if (!T) return <div className="grid h-full place-items-center text-sm text-muted">یک ابزار را از پنل راست انتخاب کنید</div>
  return (
    <div className="scroll-y flex h-full flex-col p-4">
      {!item ? <>{<>
        {/* keep the header's height so the tabs do not jump when the list is empty */}
        <div className="mb-4 flex items-center gap-3 opacity-40" aria-hidden="true">
          <span className="h-14 w-14 shrink-0 rounded-2xl border border-dashed border-line bg-surface2/40" />
          <span className="h-6 w-28 rounded-md bg-surface2/60" />
        </div>
        {tool === 'diverge' && <IndChips />}</>}<Empty t={tool === 'filters' ? 'یک فیلتر را از پنل راست انتخاب کنید' : tool === 'news' ? 'خبری انتخاب نشده است' : 'نمادی برای نمایش نیست'} d={tool === 'news' ? 'با انتخاب یک خبر از پنل راست، متن آن اینجا نمایش داده می‌شود' : 'با انتخاب یک مورد از پنل راست، جزئیات آن اینجا نمایش داده می‌شود'} /></> : (
        <>
          {item.mode === 'news' ? <motion.div key={item.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .16 }}><NewsView n={item} /></motion.div> :
          item.mode === 'funds' ? <motion.div key={item.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .16 }} className="flex min-h-0 flex-1 flex-col"><FundsTable t={item.t} sum={item.sum} /></motion.div> :
          item.mode === 'patterns' ? <motion.div key={item.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .16 }}><PatternGrid kind={item.kind} t={item.t} /></motion.div> :
          <motion.div key={item.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .16 }} className="flex min-h-[460px] flex-1 flex-col">
            {/* header like the symbol page: tile, name and market; date on the far side */}
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <SymTile s={item.s} />
                <div>
                  <div className="flex items-center gap-2"><h2 className="text-2xl font-extrabold">{item.s}</h2>
                    {item.m != null && item.m >= 0 && <span className="rounded-md bg-surface2 px-2 py-0.5 text-[11px] text-muted">{MK[item.m]}</span>}</div>
                  {item.name && <div className="mt-1 text-xs text-muted">{item.name}</div>}
                </div>
              </div>
              {item.date && <span className="num mt-1 flex items-center gap-1.5 text-xs text-muted"><svg strokeLinejoin="round" strokeLinecap="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={GL.clock} /></svg>{item.date}</span>}
            </div>
            {tool === 'diverge' && <IndChips />}
            {item.note && <p className="mb-4 rounded-xl bg-surface2/50 px-4 py-3 text-sm leading-7">{item.note}</p>}
            {item.bar && <div className="mb-2 rounded-xl border border-line px-4">{item.bar}</div>}
            <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-line bg-surface2/20 p-4"><ToolChart key={item.key} s={item.s} base={item.base} mode={item.mode} initRange={item.range} fill /></div>
          </motion.div>}
        </>
      )}
    </div>
  )
}

/* ---------- tool lists (right panel) ---------- */
// right: card with the current vs next-day bar · left: the symbol page, as if the symbol was clicked
function PriceDiff({ rows }) {
  const items = useMemo(() => rows.map(([s, m, now, next, t]) => ({ key: 'pd' + s, s, m, mode: 'symbol', now, next, t,
    sym: { s, n: s, p: now, c: +((now / next - 1) * 100).toFixed(2), ind: MK[m], pe: +(4 + (s.length * 37 % 90) / 10).toFixed(1), mc: `${fa(5 + (s.charCodeAt(0) * 13) % 180)} همت` } })), [rows])
  return <List items={items} render={(x) => (<>
    <Head s={x.s} m={x.m} t={`${x.t} · ۱۴۰۵/۰۹/۲۱`} />
    <div className="mt-2 flex justify-between text-xs text-muted"><span>قیمت در حال معامله: <b className="num text-sm text-ink">{fa(x.now)}</b></span><span>قیمت روز بعد: <b className="num text-sm text-ink">{fa(x.next)}</b></span></div>
    <DiffBar now={x.now} next={x.next} />
  </>)} />
}

function Pullback() {
  const [mode, setMode] = useState('now')
  const items = useMemo(() => (mode === 'now' ? PULL : PULL_OLD).map(([s, m, p]) => ({ key: mode + s, s, m, base: p, mode: 'pull', date: mode === 'now' ? '۱۴۰۵/۰۹/۱۸' : '۱۴۰۵/۰۹/۱۷', info: [['قیمت', fa(p)], ['بازه پولبک', '۶ ماه']] })), [mode])
  return (
    <>
      <Tabs id="pb-m" v={mode} set={setMode} opts={[['now', 'پولبک‌های فعلی'], ['old', 'پولبک‌های گذشته']]} />
      <List items={items} render={(x) => (<>
        <Head s={x.s} m={x.m} t={x.date} />
        <div className="mt-2 text-xs text-muted">{mode === 'old' && <>قیمت: <b className="num ml-3 font-semibold text-ink">{fa(x.base)}</b></>}بازه پولبک: <b className="font-semibold text-ink">۶ ماه</b></div>
      </>)} />
    </>
  )
}

function Diverge() {
  const { ind } = useTools(), [side, setSide] = useState(0)
  const [pos, neg] = DIV[ind], I = IND.find((x) => x[0] === ind)[1]
  const items = useMemo(() => (side === 0 ? pos : neg).map(([s, m, hidden], i) => ({ key: ind + side + s, s, m, base: 3000 + i * 1700, mode: 'plain', date: '۱۴۰۵/۰۹/۱۸', hidden,
    info: [['اندیکاتور', I], ['نوع', `واگرایی ${hidden ? 'مخفی ' : ''}${side === 0 ? 'مثبت' : 'منفی'}`]] })), [ind, side])
  return (
    <>
      <Tabs id="dv-s" v={side} set={setSide} opts={[[0, `واگرایی مثبت`], [1, `واگرایی منفی`]]} />
      <List items={items} render={(x) => (<>
        <SymM s={x.s} m={x.m} />
        <p className="mt-2 text-xs text-muted"><span dir="ltr">{I}</span>: مشاهده <b className="text-ink">واگرایی {x.hidden ? 'مخفی ' : ''}</b><b className={side === 0 ? 'text-up' : 'text-down'}>{side === 0 ? 'مثبت' : 'منفی'}</b> در تاریخ <span className="num text-ink">۱۴۰۵/۰۹/۱۸</span></p>
      </>)} />
    </>
  )
}

function Growth() {
  const [t, setT] = useState('div')
  const items = useMemo(() => GROW[t].map(([s, m, r]) => ({ key: t + s, s, m, base: 76000, mode: 'grow', range: '1m', date: '۱۴۰۵/۰۹/۱۸', r, info: [['بازه حمایت استفاده‌شده', r]] })), [t])
  return (
    <>
      <Tabs id="gr-t" v={t} set={setT} opts={[['hammer', `چکش`], ['maru', `ماروبوزو`], ['div', `واگرایی`]]} />
      <List items={items} render={(x) => (<>
        <Head s={x.s} m={x.m} t={x.date} />
        <div className="mt-2 text-xs text-muted">بازه حمایت استفاده‌شده: <b className="font-semibold text-ink">{x.r}</b></div>
      </>)} />
    </>
  )
}

// app-bar search: a search icon that opens a field in the app bar itself
function BarSearch({ q, setQ, ph, extra = null }) {
  const [open, setOpen] = useState(!!q)
  useEffect(() => {
    setToolBar(open ? (
      <div className="flex items-center gap-1">
        <label className="flex h-9 w-44 items-center gap-1.5 rounded-xl border border-brand/60 bg-surface2/40 px-2.5">
          <svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="shrink-0 text-muted"><path d={GL.search} /></svg>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && (setQ(''), setOpen(false))} placeholder={ph} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        <button onClick={() => { setQ(''); setOpen(false) }} title="بستن جستجو" aria-label="بستن جستجو" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><CloseSquare set="light" size={20} primaryColor="currentColor" /></button>
      </div>
    ) : (<>
      <button onClick={() => setOpen(true)} title="جستجو" aria-label="جستجو" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><Search set="light" size={20} primaryColor="currentColor" /></button>
      {extra}</>))
  }, [open, q, ph, extra])
  useEffect(() => () => setToolBar(null), [])
  return null
}

function Capital() {
  const [type, setType] = useState(0), [q, setQ] = useState('')
  const items = useMemo(() => CAP.filter(([s, n, ti]) => (!type || ti === type) && (!q.trim() || s.includes(q.trim()) || n.includes(q.trim())))
    .map(([s, n, ti, t, d], i) => ({ key: 'cp' + s + t, s, name: n, base: 2000 + i * 3100, mode: 'plain', date: `${d} · ${t}`, ti, note: <Hi t={CAP_TYPES[ti]} /> })), [type, q])
  return (
    <>
      <BarSearch q={q} setQ={setQ} ph="نماد یا نام شرکت" />
      <div className="mb-3">
        <div><Dropdown full value={type} onChange={setType} options={CAP_TYPES.map((t, i) => [i, t])}
          icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL.filter} /></svg>} /></div>
      </div>
      {items.length ? <List items={items} render={(x) => (<>
        <div className="flex items-center justify-between gap-2 text-xs"><span className="truncate"><b className="text-ink transition-colors group-hover:text-brand-light">{x.s}</b> <span className="text-muted">({x.name})</span></span></div>
        <div className="num mt-1 text-[11px] text-muted">{x.date}</div>
        <p className="mt-1.5 text-sm leading-6"><Hi t={CAP_TYPES[x.ti]} /></p>
      </>)} /> : <Empty t="اطلاعیه‌ای با این شرایط پیدا نشد" />}
    </>
  )
}

function SupRes() {
  const [side, setSide] = useState('sup'), [r, setR] = useState('1m')
  const items = useMemo(() => (side === 'sup' ? SR_SUP : SR_RES).map(([s, m, p]) => ({ key: side + s, s, m, base: p, mode: 'sr', range: '9m', date: '۱۴۰۵/۰۹/۱۸', p,
    info: [[side === 'sup' ? 'قیمت حمایت' : 'قیمت مقاومت', <span className={side === 'sup' ? 'text-up' : 'text-down'}>{fa(p)}</span>]] })), [side])
  return (
    <>
      <Tabs id="sr-s" v={side} set={setSide} opts={[['sup', 'حمایت'], ['res', 'مقاومت']]} />
      <div className="mb-3"><Seg id="sr-r" v={r} set={setR} opts={SR_RANGES} /></div>
      <List items={items} render={(x) => (<>
        <Head s={x.s} m={x.m} t={x.date} />
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted"><span>قیمت {side === 'sup' ? 'حمایت' : 'مقاومت'}: <b className={`num font-semibold ${side === 'sup' ? 'text-up' : 'text-down'}`}>{fa(x.p)}</b></span>
          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${side === 'sup' ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`}>نزدیک خط {side === 'sup' ? 'حمایت' : 'مقاومت'} {SR_RANGES.find((o) => o[0] === r)[1]}ه</span></div>
      </>)} />
    </>
  )
}

function SusVol() {
  const items = useMemo(() => VOL.map(([s, m, p, c, v, avg]) => ({ key: 'sv' + s, s, m, base: p, mode: 'plain', date: '۱۰:۳۴:۲۴ · ۱۴۰۵/۰۹/۲۱', p, c, v, avg,
    info: [['قیمت', <>{fa(p)} <Pc v={c} /></>], ['حجم معامله', fa(v)], ['م. حجم ۱ ماهه', fa(avg)], ['نسبت به میانگین', <span className={c >= 0 ? 'text-up' : 'text-down'}>{fa(v / avg, 1)}</span>]] })), [])
  return <List items={items} render={(x) => (<>
    <Head s={x.s} m={x.m} t={x.date} />
    <div className="mt-2 grid grid-cols-2 gap-y-1.5 text-xs text-muted">
      <span>قیمت: <b className="num text-sm text-ink">{fa(x.p)}</b> <Pc v={x.c} /></span>
      <span className="text-left">حجم: <b className="num text-sm text-ink">{fa(x.v)}</b></span>
      <span>نسبت به میانگین: <b className={`num text-base ${x.c >= 0 ? 'text-up' : 'text-down'}`}>{fa(x.v / x.avg, 1)}</b></span>
      <span className="text-left">م. ۱ ماهه: <b className="num text-ink">{fa(x.avg)}</b></span>
    </div>
  </>)} />
}

function Queue({ rows, buy }) {
  const items = useMemo(() => rows.map(([s, m, v, t], i) => ({ key: (buy ? 'qb' : 'qs') + s, s, m, base: 2000 + i * 2300, mode: 'plain', date: `${t} · ۱۴۰۵/۰۹/۲۱`, v,
    info: [['حجم صف', fa(v)], ['صف', <span className={buy ? 'text-up' : 'text-down'}>{buy ? 'خرید' : 'فروش'}</span>]] })), [rows, buy])
  return <List items={items} render={(x) => (<>
    <Head s={x.s} m={x.m} t={x.date} />
    <div className="mt-2 flex items-center justify-between text-xs text-muted">
      <span>حجم: <b className="num text-sm text-ink">{fa(x.v)}</b></span>
      <span>صف: <b className={`text-sm ${buy ? 'text-up' : 'text-down'}`}>{buy ? 'خرید' : 'فروش'}</b></span>
    </div>
  </>)} />
}

function FilterRows({ f }) {
  const up = FILTERS.flatMap(([, x]) => x).find((x) => x[0] === f)?.[1]
  const items = useMemo(() => {
    const R = rnd(f.length * 31)
    return F_SYMS.map(([s, m], i) => {
      const c = (up ? 10 : -10) * (1 - i * .08) * (.85 + R() * .15), p = Math.round(500 + R() * 130000), cl = Math.round(p * (1 - (R() - .5) * .02)), cc = c * (.85 + R() * .15)
      return { key: f + s, s, m, base: p, mode: 'plain', date: '۱۰:۳۵:۵۰ · ۱۴۰۵/۰۹/۲۱', p, c, cl, cc, info: [['فیلتر', f], ['آخرین', <>{fa(p)} <Pc v={c} /></>], ['پایانی', <>{fa(cl)} <Pc v={cc} /></>]] }
    })
  }, [f])
  return <List items={items} render={(x) => (<>
    <Head s={x.s} m={x.m} t={x.date} />
    <div className="mt-2 flex items-center justify-between text-xs text-muted">
      <span>آخرین: <b className="num text-sm text-ink">{fa(x.p)}</b> <Pc v={x.c} /></span>
      <span>پایانی: <b className="num text-sm text-ink">{fa(x.cl)}</b> <Pc v={x.cc} /></span>
    </div>
  </>)} />
}

function Filters() {
  const [f, setF] = useState(FILTERS[0][1][0][0])
  useEffect(() => { if (!f) pick(null) }, [f])
  if (f) return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <FilterMenu f={f} set={setF} />

      </div>
      <FilterRows f={f} />
    </>
  )
  return <div className="space-y-4">{FILTERS.map(([g, x]) => (
    <section key={g}>
      <h3 className="mb-2 text-sm font-bold">{g}</h3>
      <div className="grid grid-cols-2 gap-2">{x.map(([t, up]) => (
        <button key={t} onClick={() => setF(t)} className="flex items-center gap-2 rounded-xl border border-line bg-surface2/25 dark:bg-card px-2.5 py-2.5 text-right text-xs leading-5 transition-colors hover:border-brand/50 hover:bg-brand/10">
          <span className="flex-1">{t}</span>
        </button>
      ))}</div>
    </section>
  ))}</div>
}

const QTOM = { buy: [['آبین', 2, 19430, 1.04, 19750, 2.7, '۱۲:۲۹:۵۶']], sell: [] }
function QTomorrow() {
  const [side, setSide] = useState('buy')
  const items = useMemo(() => QTOM[side].map(([s, m, last, lp, close, cp, t]) => ({ key: 'qt' + s, s, m, base: last, mode: 'plain', date: `${t} · ۱۴۰۵/۰۹/۲۱`, last, lp, close, cp,
    info: [['آخرین', <>{fa(last)} <Pc v={lp} /></>], ['پایانی', <>{fa(close)} <Pc v={cp} /></>], ['صف احتمالی', side === 'buy' ? <span className="text-up">خرید</span> : <span className="text-down">فروش</span>]] })), [side])
  return (
    <>
      <Tabs id="qt-s" v={side} set={setSide} opts={[['buy', `صف خرید`], ['sell', `صف فروش`]]} />
      <List items={items} render={(x) => (
        <>
          <Head s={x.s} m={x.m} t={x.date} />
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
            <span>آخرین: <b className="num text-sm text-ink">{fa(x.last)}</b> <Pc v={x.lp} /></span>
            <span>پایانی: <b className="num text-sm text-ink">{fa(x.close)}</b> <Pc v={x.cp} /></span>
          </div>
        </>
      )} />
    </>
  )
}

// right: pattern types · left: every symbol that formed the chosen pattern
// mini sketch per pattern: price path + the two pattern lines, and its usual bias
const PAT_ART = {
  pennant: { p: 'M2 30 L10 8 L14 20 L19 12 L22 18 L25 14 L28 16 L38 4', l: ['M10 8 L28 15', 'M14 21 L28 17'], up: true, h: 'ادامه‌دهنده صعودی' },
  flag: { p: 'M2 30 L10 6 L14 12 L17 9 L21 15 L24 12 L28 18 L38 6', l: ['M10 6 L26 14', 'M13 13 L29 20'], up: true, h: 'ادامه‌دهنده صعودی' },
  fwedge: { p: 'M2 4 L8 14 L12 10 L17 20 L21 16 L25 22 L28 20 L38 8', l: ['M2 4 L28 18', 'M8 15 L28 23'], up: true, h: 'برگشتی صعودی' },
  rwedge: { p: 'M2 30 L8 20 L12 24 L17 14 L21 18 L25 12 L28 14 L38 28', l: ['M8 20 L28 11', 'M2 30 L28 16'], up: false, h: 'برگشتی نزولی' },
  tri: { p: 'M2 6 L8 26 L13 10 L18 24 L22 13 L26 21 L29 16 L38 6', l: ['M2 6 L29 15', 'M8 27 L29 18'], up: null, h: 'خنثی، منتظر شکست' },
}
function PatArt({ k }) {
  const a = PAT_ART[k], c = a.up == null ? '#60A5FA' : a.up ? 'rgb(var(--up))' : 'rgb(var(--down))'
  return (
    <svg width="64" height="40" viewBox="0 0 40 34" className="shrink-0 rounded-lg bg-surface2/60 p-1" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {a.l.map((d) => <path key={d} d={d} stroke="rgb(var(--down))" strokeWidth="1.2" strokeDasharray="2 1.5" opacity=".8" />)}
      <path d={a.p} stroke={c} strokeWidth="1.6" />
    </svg>
  )
}
function Patterns() {
  const items = useMemo(() => PATTERNS.map(([k, t]) => { const [fa_, en] = t.split(' ('); return { key: 'pt' + k, kind: k, t, fa: fa_, en: en.slice(0, -1), mode: 'patterns', n: PAT_SYMS[k].length } }), [])
  return <List items={items} render={(x) => { const a = PAT_ART[x.kind]; return (
    <div className="flex items-center gap-3">
      <PatArt k={x.kind} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2"><b className="text-sm">{x.fa}</b><span className="text-[11px] text-muted" dir="ltr">{x.en}</span></div>
        <span className={`mt-1.5 inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-bold ${a.up == null ? 'bg-brand/15 text-brand-light' : a.up ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`}>{a.h}</span>
      </div>
      <span className="num grid shrink-0 place-items-center text-center"><b className="text-lg leading-none">{fa(x.n)}</b><span className="mt-0.5 text-[10px] text-muted">نماد</span></span>
    </div>
  ) }} />
}

function PatternGrid({ kind, t }) {
  return (
    <>
      <div className="mb-3 flex items-center justify-between"><b>{t}</b><span className="num text-xs text-muted">۱۴۰۵/۰۹/۱۸</span></div>
      <div className="grid gap-3 xl:grid-cols-2">{PAT_SYMS[kind].map(([s, n, b], i) => (
        <div key={s} className="rounded-2xl border border-line bg-surface2/20 p-4">
          <div className="mb-2 text-xs"><b className="text-brand-light">{s}</b> <span className="text-[11px] text-muted">({n})</span></div>
          <PatternChart base={b} kind={kind} seed={i * 7 + kind.length} h="h-56" ticks={11} />
        </div>
      ))}</div>
    </>
  )
}

function Rights() {
  const { item } = useTools()
  const cols = [['نماد', 's'], ['قیمت حق تقدم', 'rp'], ['قیمت سهم', 'sp'], ['حاشیه سود', 'mp']]
  const base = useMemo(() => RIGHTS
    .map(([s, m, rp, sp, mg, mp, up]) => ({ key: 'rt' + s, s, m, base: rp, mode: 'plain', rp, sp, mg, mp, up,
      info: [['قیمت حق تقدم', fa(rp)], ['قیمت سهم', fa(sp)], ['حاشیه سود', mg == null ? '-' : <>{fa(mg)} <span className="text-xs text-up">({fa(mp, 2)}٪)</span></>], ['بازار', MK[m]]] })), [])
  const [rows, so, tg] = useSort(base, { s: (r) => r.s, rp: (r) => r.rp, sp: (r) => r.sp, mp: (r) => r.mp })
  useAuto(rows)
  return (
    <div className="-mx-3 -mt-3">
      <table className="w-full text-xs">
        <thead className="bg-surface2/50 text-[11px] text-muted"><tr>{cols.map(([t, k]) => (
          <th key={t} className="whitespace-nowrap px-2 py-2.5 font-medium"><SortHead label={t} k={k} s={so} toggle={tg} align="start" /></th>
        ))}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.key} onClick={() => pick(r)} className={`cursor-pointer border-t border-line/60 ${item?.key === r.key ? 'bg-brand/10' : 'hover:bg-surface2/30'}`}>
            <td className="px-2 py-2.5"><span className="flex items-center gap-1.5"><i className={`h-2 w-2 shrink-0 rounded-sm ${r.up ? 'bg-up' : 'bg-down'}`} /><span><b className="block font-bold">{r.s}</b><span className="text-[10px] text-muted">{MK[r.m]}</span></span></span></td>
            <td className="num px-2 py-2.5">{fa(r.rp)}</td>
            <td className="num px-2 py-2.5">{fa(r.sp)}</td>
            <td className="num px-2 py-2.5">{r.mg == null ? '-' : <>{fa(r.mg)} <span className="block text-[10px] text-up">({fa(r.mp, 2)}٪)</span></>}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

const big = (v) => { const a = Math.abs(v); return a >= 1e9 ? `${fa(v / 1e9, 1)} B` : a >= 1e6 ? `${fa(v / 1e6, 1)} M` : fa(v) }
function Holders() {
  const [sort, setSort] = useState('name'), [q, setQ] = useState(''), [help, setHelp] = useState(false), [open, setOpen] = useState(0)
  const items = useMemo(() => HOLD.filter(([s, , h]) => !q.trim() || s.includes(q.trim()) || h.includes(q.trim()) || (SYMBOLS.find((x) => x.s === s)?.n || '').includes(q.trim()))
    .sort((a, b) => (sort === 'name' ? a[0].localeCompare(b[0], 'fa') : sort === 'value' ? b[3] - a[3] : Math.abs(b[5]) - Math.abs(a[5])))
    .map(([s, m, h, val, vol, vp, oldV, oldP, newV, newP], i) => ({ key: 'ho' + s, s, m, h, val, vol, vp, oldV, oldP, newV, newP, base: 1500 + i * 2700, mode: 'plain', date: '۱۴۰۵/۰۹/۲۱',
      info: [['سهامدار', h], ['ارزش معامله', big(val)], ['حجم معامله', <span className={vol >= 0 ? 'text-up' : 'text-down'}>{big(vol)} <span dir="ltr">({pctS(vp)})</span></span>], ['حجم قدیم', <>{big(oldV)} <span className="text-xs text-muted">({fa(oldP, 3)}٪)</span></>], ['حجم جدید', <>{big(newV)} <span className="text-xs text-muted">({fa(newP, 3)}٪)</span></>]] })), [sort, q])
  const helpBtn = useMemo(() => <button onClick={() => setHelp(true)} title="راهنما" aria-label="راهنما" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><InfoSquare set="light" size={20} primaryColor="currentColor" /></button>, [])
  return (
    <>
      <BarSearch q={q} setQ={setQ} ph="نماد، شرکت یا سهامدار" extra={helpBtn} />
      <div className="mb-3">
        <div><Dropdown full value={sort} onChange={setSort} options={[['name', 'نام سهم'], ['value', 'ارزش معامله'], ['pct', 'درصد معامله']]}
          icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL['sort-arrows']} /></svg>} /></div>
      </div>
      {items.length ? <List items={items} render={(x) => (<>
        <Head s={x.s} m={x.m} t={x.date} />
        <p className="mt-1 truncate text-xs text-muted">{x.h}</p>
        {/* the change itself is the headline: buy/sell tag + volume, then holding before → after */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${x.vol >= 0 ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`}>{x.vol >= 0 ? 'خرید' : 'فروش'}</span>
            <b className={`num text-sm ${x.vol >= 0 ? 'text-up' : 'text-down'}`}>{big(Math.abs(x.vol))}</b>
            <span className="num text-[11px] text-muted">· ارزش {big(x.val)}</span>
          </span>
          <span className="num flex items-center gap-1 text-xs" dir="ltr">
            <span className="text-muted">{fa(x.oldP, 2)}٪</span>
            <svg strokeLinejoin="round" strokeLinecap="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted"><path d={GL['arrow-right']} /></svg>
            <b className="text-ink">{fa(x.newP, 2)}٪</b>
          </span>
        </div>
      </>)} /> : <Empty t="نتیجه‌ای پیدا نشد" />}
      <Modal side open={help} onClose={() => setHelp(false)} title="راهنما" closeText="متوجه شدم">
        <div className="space-y-2">{HOLD_HELP.map(([t, b], i) => (
          <div key={t} className="rounded-xl border border-line">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-right text-sm font-bold">
              {t}<svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`shrink-0 text-muted transition-transform ${open === i ? 'rotate-180' : ''}`}><path d={GL['chevron-down']} /></svg>
            </button>
            {open === i && <p className="whitespace-pre-line px-4 pb-3 text-xs leading-6 text-muted">{b}</p>}
          </div>
        ))}</div>
      </Modal>
    </>
  )
}

/* ---------- کریپتو و فارکس ---------- */
export const CRYPTO = [['BTC', 'Bitcoin', 48231.45, 606, 1.27], ['ETH', 'Ethereum', 1485.74, 27, 1.88], ['XRP', 'XRP', 0.7868, 0.009, 1.18], ['SOL', 'Solana', 57.91, 0.8, 1.4], ['BNB', 'BNB', 453.17, 3, 0.75], ['DOGE', 'Dogecoin', 0.04877, 0.001, 2.5], ['ADA', 'Cardano', 0.1249, 0.001, 1.13], ['TRX', 'TRON', 0.2755, 0.003, 0.99], ['AVAX', 'Avalanche', 5.843, 0.124, 2.17], ['LINK', 'Chainlink', 7.236, 0.108, 1.52], ['SHIB', 'Shiba Inu', 0.00000326, 0.00000004, 1.24], ['TON', 'Toncoin', 1.6, 0, 0], ['SUI', 'Sui', 0.5874, 0.009, 1.52], ['DOT', 'Polkadot', 0.557, 0.018, 3.34], ['XLM', 'Stellar', 0.1259, 0.003, 2.27], ['HBAR', 'Hedera', 0.04795, 0.001, 2.26], ['BCH', 'Bitcoin Cash', 187.4, 2, 0.81], ['UNI', 'Uniswap', 3.985, 0.198, 5.23], ['PEPE', 'Pepe', 0.00000362, 0.00000009, 2.55], ['LTC', 'Litecoin', 40.55, 0.71, 1.78], ['NEAR', 'NEAR', 2.51, 0.035, 1.41], ['APT', 'Aptos', 0.3409, 0.004, 1.22], ['ICP', 'Internet Computer', 1.521, 0.027, 1.81], ['AAVE', 'Aave', 90.72, 2, 1.81], ['POL', 'Polygon', 0.06287, 0.0009, 1.44], ['ETC', 'Ethereum Classic', 4.85, 0.21, 4.53], ['RENDER', 'Render', 1.067, 0.014, 1.33], ['VET', 'VeChain', 0.004002, 0.00008, 2.04], ['FET', 'Fetch.ai', 0.0856, 0.0005, 0.59], ['TAO', 'Bittensor', 150.3, 3, 1.69], ['ARB', 'Arbitrum', 0.0997, 0.002, 2.15], ['FIL', 'Filecoin', 0.4019, 0.01, 2.58], ['OM', 'MANTRA', 0.0622, 0, 0], ['ATOM', 'Cosmos', 0.998, 0.001, 0.1], ['ALGO', 'Algorand', 0.0924, -0.0003, -0.32], ['STX', 'Stacks', 0.2022, 0.005, 2.28], ['IMX', 'Immutable', 0.0702, 0.0005, 0.72], ['OP', 'Optimism', 0.0623, 0.001, 1.96], ['FLOKI', 'Floki', 0.00001418, 0.00000007, 0.5], ['SAND', 'The Sandbox', 0.02812, 0.0005, 1.74], ['GALA', 'Gala', 0.001141, 0.00003, 2.52], ['EOS', 'EOS', 0.7799, 0, 0], ['NEO', 'Neo', 1.369, 0.023, 1.71], ['MANA', 'Decentraland', 0.05, 0.0004, 0.81]]
export const FOREX = [['EURUSD', 1.07836, 0.002, 0.18], ['GBPUSD', 1.29186, 0.0007, 0.06], ['USDJPY', 161.384, -0.259, -0.16], ['USDCHF', 0.86272, -0.003, -0.3], ['USDCAD', 1.43826, -0.002, -0.12], ['AUDUSD', 0.65245, 0.002, 0.31], ['NZDUSD', 0.53832, 0.003, 0.52]]
const CUR_FLAG = { EUR: 'EU', USD: 'US', GBP: 'GB', JPY: 'JP', CHF: 'CH', CAD: 'CA', AUD: 'AU', NZD: 'NZ' }
const FX_HOURS = [['سیدنی', 'دوشنبه ۰۰:۳۰', 'دوشنبه ۰۹:۳۰'], ['توکیو', 'دوشنبه ۰۲:۳۰', 'دوشنبه ۱۱:۳۰'], ['لندن', 'دوشنبه ۱۰:۳۰', 'دوشنبه ۱۹:۳۰'], ['نیویورک', 'دوشنبه ۱۵:۳۰', 'سه‌شنبه ۰۰:۳۰']]
const dec = (v) => { const t = String(v); return t.includes('e') ? 8 : (t.split('.')[1] || '').length }
const svgUri = (svg) => 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
// logos sit on a white disc with a hairline ring, so dark marks (XLM) and light ones both read in either theme
// a logo drawn only in white (HBAR) gets a dark disc instead
const whiteOnly = (svg) => { const f = [...svg.matchAll(/fill="([^"]+)"/g)].map((m) => m[1].toLowerCase()).filter((c) => c !== 'none'); return f.length > 0 && f.every((c) => c === '#fff' || c === '#ffffff' || c === 'white') }
export const Disc = ({ svg, size }) => (
  <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-line ${whiteOnly(svg) ? 'bg-[#222]' : 'bg-white'}`} style={{ width: size, height: size }}>
    <img src={svgUri(svg)} alt="" width={size} height={size} className="h-full w-full rounded-full object-cover" />
  </span>
)
export function CoinIcon({ s, size = 32 }) {
  const svg = COIN_ICONS[s]
  return svg ? <Disc svg={svg} size={size} />
    : <span className="grid shrink-0 place-items-center rounded-full bg-surface2 text-[10px] font-bold text-muted" style={{ width: size, height: size }}>{s.slice(0, 3)}</span>
}
export function PairIcon({ s, size = 32 }) {
  const a = FLAGS[CUR_FLAG[s.slice(0, 3)]], b = FLAGS[CUR_FLAG[s.slice(3)]], k = size * .7
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <img src={svgUri(a)} alt="" width={k} height={k} className="absolute right-0 top-0 rounded-full bg-white ring-2 ring-surface" />
      <img src={svgUri(b)} alt="" width={k} height={k} className="absolute bottom-0 left-0 rounded-full bg-white ring-2 ring-surface" />
    </span>
  )
}
const Chg = ({ c, p, d }) => (
  <span className={`num flex items-center gap-1 text-xs ${c > 0 ? 'text-up' : c < 0 ? 'text-down' : 'text-muted'}`} dir="ltr">
    {c !== 0 && <span className="text-[10px]">{c > 0 ? '▲' : '▼'}</span>}{fa(c, d)} ({pctS(p)})
  </span>
)

const cs = (s, n, p, c, pc, mk, img) => ({ s, n, p, c: pc, chg: c, dp: dec(p), cdp: dec(c), ind: mk, mk, img, tabs: ['تکنیکال', 'نظرات و تحلیل‌ها'] })
export const GOODS = {
  cur: [['دلار', 2895000, 25600, 0.89, '۱۳:۳۲:۵۸'], ['تتر', 2580970, 0, 0, '۱۰:۵۲:۴۸', '۱۴۰۵/۰۷/۲۱'], ['یورو', 3178100, 45200, 1.44, '۱۳:۳۲:۵۵'], ['پوند', 3801800, 54200, 1.45, '۱۳:۳۲:۵۶'], ['درهم', 802150, 11430, 1.45, '۱۳:۳۲:۵۶'], ['یوان', 440400, 6200, 1.43, '۱۳:۲۷:۳۴'], ['لیر', 57400, 800, 1.41, '۱۳:۳۲:۳۲']],
  coin: [['سکه امامی', 2599600128, 27900160, 1.08, '۱۳:۳۲:۵۷'], ['سکه بهار آزادی', 2529700096, 5950208, 0.24, '۱۳:۳۲:۵۸'], ['نیم سکه', 1364899968, 4999936, 0.37, '۱۲:۴۴:۱۷'], ['ربع سکه', 744400000, 17200000, 2.37, '۱۳:۲۹:۲۷']],
  gold: [['طلای ۲۴ عیار', 344976992, 3637984, 1.07, '۱۳:۳۲:۵۰'], ['طلای ۱۸ عیار', 258735008, 2728000, 1.07, '۱۳:۳۲:۵۰'], ['انس طلا', 3729.88, 47, 1.27, '۱۳:۳۲:۴۲']],
  metal: [['نقره', 43.817, 0.711, 1.65, '۱۳:۳۲:۴۸'], ['آلومینیوم', 2738.6, -9, -0.33, '۱۳:۳۳:۰۱'], ['مس', 11984.1, -252, -2.06, '۱۳:۳۲:۵۸'], ['روی', 3485.19, 64, 1.88, '۱۳:۳۲:۳۶']],
  oil: [['نفت برنت', 86.244, -5, -5.78, '۱۳:۳۲:۵۵'], ['نفت سبک', 77.309, -4, -5.49, '۱۳:۳۲:۵۲'], ['گاز طبیعی', 3.773, -0.017, -0.45, '۱۳:۳۲:۳۹'], ['اتانول', 2.175, 0, 0, '۰۱:۲۸:۰۹', '۱۴۰۵/۰۸/۱۲']],
}
const GOODS_T = [['cur', 'ارز'], ['coin', 'سکه'], ['gold', 'طلا'], ['metal', 'فلزات'], ['oil', 'نفت']]
// every coin, currency pair and commodity as search rows; `tool` and `item` open its page through restoreTool
export const searchMarkets = () => [
  ...CRYPTO.map(([s, n, p, c, pc]) => ({ id: 'cr' + s, kind: 'crypto', tag: 'کریپتو', s, n, p, c: pc, d: dec(p), tool: 'crypto', item: { key: 'cr' + s, s, name: n, p, c, pc, d: dec(p), cd: dec(c), fx: false, mode: 'symbol', sym: { ...cs(s, n, p, c, pc, 'کریپتو', COIN_ICONS[s] && svgUri(COIN_ICONS[s])), disc: COIN_ICONS[s] } } })),
  ...FOREX.map(([s, p, c, pc]) => { const n = `${s.slice(0, 3)} / ${s.slice(3)}`; return { id: 'fx' + s, kind: 'forex', tag: 'فارکس', s, n, p, c: pc, d: dec(p), tool: 'crypto', item: { key: 'fx' + s, s, name: n, p, c, pc, d: dec(p), cd: dec(c), fx: true, mode: 'symbol', sym: { ...cs(s, n, p, c, pc, 'فارکس'), pair: s } } } }),
  ...GOODS_T.flatMap(([g, label]) => GOODS[g].map(([n, p, c, pc]) => { const svg = goodsSvg(n); return { id: 'g' + n, kind: 'goods', tag: label, s: n, n, p, c: pc, d: dec(p), svg, tool: 'fx', item: { key: 'g' + n, s: n, name: n, p, c, pc, d: dec(p), cd: dec(c), mode: 'symbol', sym: { ...cs(n, n, p, c, pc, label, svg && svgUri(svg)), disc: svg } } } })),
]
export const goodsSvg = (n) => GOODS_ICONS[n] || (GOODS_FLAG[n] ? FLAGS[GOODS_FLAG[n]] : n === 'تتر' ? COIN_ICONS.USDT : null)
function GoodsIcon({ n, size = 32 }) {
  const svg = goodsSvg(n)
  return svg ? <Disc svg={svg} size={size} /> : <span className="h-8 w-8 shrink-0 rounded-full bg-surface2" />
}
function Commodities() {
  const [t, setT] = useState('cur')
  const label = GOODS_T.find((x) => x[0] === t)[1]
  const items = useMemo(() => GOODS[t].map(([n, p, c, pc, tm, dt]) => ({ key: 'g' + n, s: n, name: n, p, c, pc, d: dec(p), cd: dec(c), mode: 'symbol', time: tm, date: dt || '۱۴۰۵/۰۹/۲۲', sym: { ...cs(n, n, p, c, pc, label, goodsSvg(n) && svgUri(goodsSvg(n))), disc: goodsSvg(n) } })), [t, label])
  return (
    <>
      <Tabs id="gd-t" v={t} set={setT} opts={GOODS_T} />
      <List items={items} render={(x) => (
        <div className="flex items-center gap-3">
          <GoodsIcon n={x.name} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2"><b className="text-sm text-ink transition-colors group-hover:text-brand-light">{x.name}</b><span className="num text-[11px] text-muted">{x.time} · {x.date}</span></div>
            <div className="mt-1 flex items-center justify-between gap-2"><b className="num text-sm" dir="ltr">{fa(x.p, x.d)}</b><Chg c={x.c} p={x.pc} d={x.cd} /></div>
          </div>
        </div>
      )} />
    </>
  )
}

export const AGM = `تعتما|فرابورس پایه|۰۹/۲۱|عادی فوق‌العاده|تصویب صورت‌های مالی و انتخاب هیئت مدیره|-|-52|0
دکوثر|بورس|۰۹/۲۱|عمومی فوق‌العاده|افزایش سرمایه|13.12|2117|0
ومعلم|فرابورس پایه|۰۹/۲۱|عمومی فوق‌العاده|افزایش سرمایه|5.96|1002|0
دعبید|بورس|۰۹/۲۱|عمومی فوق‌العاده|افزایش سرمایه|12.82|2006|0
فجام|بورس|۰۹/۲۲|عمومی فوق‌العاده|تطابق اساسنامه شرکت با نمونه اساسنامه|9.27|3249|0
بزندگی|فرابورس پایه|۰۹/۲۲|عادی فوق‌العاده|سایر موارد|12.18|524|0
آ س پ|فرابورس|۰۹/۲۲|عادی سالیانه|تصویب صورت‌های مالی و انتخاب هیئت مدیره|9.88|2148|0
شرنگی|فرابورس|۰۹/۲۲|عادی فوق‌العاده|انتخاب هیئت مدیره|71.05|722|0
وسرمد|فرابورس پایه|۰۹/۲۲|عادی فوق‌العاده|انتخاب هیئت مدیره|6.12|395|0
دسینا|بورس|۰۹/۲۳|عمومی فوق‌العاده|افزایش سرمایه|12.42|12733|0
چفیبر|فرابورس پایه|۰۹/۲۳|عادی سالیانه|تصویب صورت‌های مالی و انتخاب هیئت مدیره|69.03|144|0
شپدیس|بورس|۰۹/۲۴|عادی سالیانه|تصویب صورت‌های مالی|11.21|1468|1
فبستم|فرابورس پایه|۰۹/۲۴|عمومی فوق‌العاده|تطابق اساسنامه شرکت با نمونه اساسنامه|38.52|628|1
ثالوند|فرابورس|۰۹/۲۴|عادی سالیانه|تصویب صورت‌های مالی و انتخاب هیئت مدیره|49.2|462|1
شمس|فرابورس|۰۹/۲۵|عمومی فوق‌العاده|افزایش سرمایه|14.18|1150|1
ولشرق|فرابورس|۰۹/۲۵|عمومی فوق‌العاده|افزایش سرمایه|23.22|485|0
ثرود|فرابورس|۰۹/۲۵|عادی سالیانه|تصویب صورت‌های مالی و انتخاب هیئت مدیره|15.57|528|1
حپارسا|فرابورس|۰۹/۲۵|عادی سالیانه|تصویب صورت‌های مالی و انتخاب هیئت مدیره|11.62|3120|1
فسبزوار|بورس|۰۹/۲۵|عمومی فوق‌العاده|افزایش سرمایه|8.98|17503|1
ثزاگرس|فرابورس پایه|۰۹/۲۵|عمومی فوق‌العاده|تغییر نام شرکت|172.89|712|1
آینده|فرابورس پایه|۰۹/۲۶|عادی فوق‌العاده|تصویب صورت‌های مالی و انتخاب هیئت مدیره|-|-619|0
پیزد|فرابورس|۰۹/۲۸|عمومی فوق‌العاده|تطابق اساسنامه شرکت با نمونه اساسنامه|10.55|2978|1
توسن|فرابورس|۰۹/۲۸|عمومی فوق‌العاده|افزایش سرمایه|8.93|3744|1
دجابر|بورس|۰۹/۲۸|عادی فوق‌العاده|انتخاب هیئت مدیره|12.33|5960|1
ساراب|بورس|۰۹/۲۸|عادی فوق‌العاده|انتخاب حسابرس و بازرس قانونی|8.83|2963|1
آکو|بورس|۰۹/۲۸|عادی سالیانه|تصویب صورت‌های مالی|15.62|3742|1
زاگرس|فرابورس|۰۹/۲۸|عمومی فوق‌العاده|افزایش سرمایه|17.17|13266|1
شلیا|فرابورس پایه|۰۹/۲۹|عمومی فوق‌العاده|افزایش سرمایه|21.67|1538|1
بمیلا|فرابورس پایه|۰۹/۲۹|عادی فوق‌العاده|تصویب صورت‌های مالی|-|-30|1
بگیلان|فرابورس|۰۹/۲۹|عادی سالیانه|تصویب صورت‌های مالی و انتخاب هیئت مدیره|14.85|2910|1
آریان|فرابورس|۰۹/۲۹|عادی فوق‌العاده|انتخاب هیئت مدیره|15.84|526|0
شهر|بورس|۰۹/۳۰|عمومی فوق‌العاده|افزایش سرمایه|10.54|390|1
داتام|فرابورس پایه|۰۹/۳۰|عمومی فوق‌العاده|افزایش سرمایه|5.16|1429|1
انتخاب|فرابورس|۰۹/۳۰|عمومی فوق‌العاده|افزایش سرمایه|12.82|326|0
وفیروزه|فرابورس|۰۹/۳۰|عمومی فوق‌العاده|افزایش سرمایه|19.1|468|1
کروی|فرابورس پایه|۰۹/۳۰|عمومی فوق‌العاده|تطابق اساسنامه شرکت با نمونه اساسنامه|-|-|1
دالبر|فرابورس|۰۹/۳۰|عمومی فوق‌العاده|افزایش سرمایه|7.56|2992|1
کاما|بورس|۱۰/۰۱|عمومی فوق‌العاده|افزایش سرمایه|6.98|1307|1
نوین|فرابورس|۱۰/۰۵|عمومی فوق‌العاده|افزایش سرمایه|20.0|486|1
گلدیرا|فرابورس|۱۰/۰۵|عادی فوق‌العاده|انتخاب حسابرس و بازرس قانونی|-|-188|0
پدرخش|بورس|۱۰/۰۷|عمومی فوق‌العاده|افزایش سرمایه|11.39|880|1
کسرام|بورس|۱۰/۲۰|عادی فوق‌العاده|انتخاب هیئت مدیره|18.83|1303|1`.split('\n').map((l) => l.split('|'))
function Agm() {
  const [q, setQ] = useState('')
  const items = useMemo(() => AGM.filter((r) => !q || r[0].includes(q) || r[4].includes(q)).map(([s, m, dt, type, ag, pe, eps, up], i) => {
    const p = 1000 + (s.charCodeAt(0) * 97 + i * 131) % 9000, c = (up === '1' ? 1 : -1) * +(((s.length * 7 + i) % 40) / 10 + .3).toFixed(2)
    return { key: 'agm' + i, s, m, dt: '۱۴۰۵/' + dt, type, ag, pe, eps, up: up === '1', mode: 'symbol', sym: { s, n: s, p, c, ind: m, mk: m, pe: pe === '-' ? undefined : +pe, mc: `${fa(5 + (s.charCodeAt(0) * 13) % 180)} همت` } }
  }), [q])
  const n = (v) => v === '-' ? '-' : fa(+v, v.includes('.') ? 2 : 0)
  return (
    <>
      <BarSearch q={q} setQ={setQ} ph="نماد یا دستور جلسه" />
      <List items={items} render={(x) => (
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2"><i className={`h-2 w-2 rounded-sm ${x.up ? 'bg-up' : 'bg-down'}`} /><b className="text-sm text-ink transition-colors group-hover:text-brand-light">{x.s}</b><span className="text-[11px] text-muted">{x.m}</span></span>
            <span className="num text-xs text-muted">{x.dt}</span>
          </div>
          <div className="mt-2 text-sm font-bold leading-6">{x.ag}</div>
          <div className="num mt-3 grid grid-cols-[1.4fr_1fr_1fr] divide-x divide-x-reverse divide-line/60 rounded-xl bg-surface2/40 py-2 text-center">
            {[['نوع مجمع', x.type, 'text-ink'], ['P/E', n(x.pe), 'text-ink'], ['EPS', n(x.eps), +x.eps < 0 ? 'text-down' : 'text-ink']].map(([k, v, c]) => (
              <div key={k} className="min-w-0 px-2"><div className="text-[10px] text-muted">{k}</div><div className={`mt-0.5 truncate text-xs font-bold ${c}`} dir={k === 'نوع مجمع' ? undefined : 'ltr'}>{v}</div></div>
            ))}
          </div>
        </div>
      )} />
    </>
  )
}

const FUND_T = ['سهامی', 'اهرمی', 'فراصندوق', 'مختلط', 'درآمد ثابت', 'طلا', 'نقره', 'فلزات', 'سیمان', 'املاک', 'پتروشیمی', 'نفت', 'نیروگاه', 'خودرو', 'حمل و نقل', 'بانک', 'بیمه', 'دارو', 'غذایی', 'کشاورزی', 'شاخصی', 'هم‌وزن', 'ارزی', 'جسورانه', 'سایر']
// name, last, last%, close, close%, nav, bubble%, 1m%, 1y%
const FUNDS = {
  'سهامی': { sum: ['۶۸۹٫۸۷ M', '۴۲,۲۷۵ B', '۹,۹۹۰ B'], rows: [['ابتکار', 42799, .71, 42515, .04, 42069, 1.7, 36.13, 239.67], ['ارزش', 77999, 2.04, 77475, 1.35, 77402, .8, 23.75, 164.31], ['اطلس', 239115, 3, 238599, 2.78, 233728, 2.3, 26.25, 195.11], ['اعتبارسهام', 192400, 2.55, 192498, 2.61, 192696, -.2, 26.91, 220.83], ['افق ملت', 942000, 2.36, 937967, 1.92, 931732, 1.1, 21.86, 186.71], ['اکستریم', 19409, 2.37, 19376, 2.19, 19421, -.1, 28.96, 94.09], ['اکسیژن', 58400, 1.6, 58396, 1.6, 58238, .3, 25.59, 149.57], ['الماس', 69907, 1.36, 69416, .65, 69900, 0, 21.79, 172.58], ['امتیاز', 33644, 3, 33583, 2.81, 33085, 1.7, 39.09, 236.44], ['انار', 47123, .18, 47122, .18, 47044, .2, 6.98, 58.02], ['انرژیک', 13310, .6, 13230, 0, 10118, 31.5, 33.1, 33.1], ['انرژینو', 13310, 1.68, 13090, 0, 10142, 31.2, 33.1, 33.1]] },
  'اهرمی': { sum: ['۸۶۸٫۱۱ M', '۹۵,۰۶۸ B', '۸,۱۷۴ B'], rows: [['اهرم', 123753, 6, 122652, 5.06, 128852, -4, 40.45, 307.22], ['بیدار', 110953, 6, 110165, 5.25, 113563, -2.3, 52.69, 486.12], ['پیشران', 57039, 6, 56694, 5.36, 56097, 1.7, 32.87, 260.78], ['توان', 142310, 6, 141031, 5.05, 130756, 8.8, 69.36, 390.2], ['جهش', 84865, 6, 84315, 5.31, 86045, -1.4, 47.59, 461.28], ['دوایکس', 68481, 6, 67589, 4.62, 66223, 3.4, 34.8, 556.77], ['شتاب', 96745, 6, 96258, 5.47, 96430, .3, 45.4, 429.53], ['موج', 170548, 6, 169196, 5.16, 170928, -.2, 47.88, 413.2], ['نارنج اهرم', 120444, 6, 119695, 5.34, 122274, -1.5, 51.66, 465.62]] },
  'فراصندوق': { sum: ['۲۵٫۸۰ M', '۱,۸۱۳ B', '۵۵۸ B'], rows: [['تمشک', 56302, .17, 56282, .14, 56455, -.3, 3.9, 66.72], ['خوشه', 37429, 1.21, 37192, .57, 37236, .5, 10.01, 89.98], ['صنم', 93500, 2.2, 93721, 2.44, 92881, .7, 37.97, 232.56]] },
  'مختلط': { sum: ['۹۶٫۷۵ M', '۴,۱۳۹ B', '−۶۴ B'], rows: [['آسام', 81300, .33, 80785, -.3, 81114, .2, 15.61, 101.88], ['آفرین', 27256, 1.99, 26973, .94, 27660, -1.5, 27.36, 99.53], ['زیتون', 48548, .15, 48540, .15, 48586, -.1, 3.52, 46.1], ['شیلد', 23839, .4, 23785, .18, 23537, 1.3, 10.88, 63.95], ['صوین', 772798, 1.41, 768218, .81, 750615, 3, 19.44, 125.72], ['ضمان', 63809, 1.56, 63682, 1.36, 63480, .5, 21.67, 125.08], ['کارانتی', 32350, .74, 32264, .48, 32322, .1, 14.51, 44.11], ['مختلط', 59540, -2.16, 59777, -1.77, 58604, 1.6, 6.74, 56.27], ['هیبرید', 25585, .36, 25578, .33, 26429, -3.2, 4.36, 50.32]] },
  'درآمد ثابت': { sum: ['۱۰٫۴۷ M', '۳۰۰,۱۲۶ B', '−۴۹,۶۸۸ B'], rows: [['ارکیده', 21003, .13, 21002, .12, 21032, -.1, 2.79, 38.31], ['ارمغان', 10060, .12, 10060, .12, 10099, -.4, -.12, .02], ['اصیل', 23447, .15, 23446, .14, 23501, -.2, 2.85, 37.73], ['اطمینان', 19825, .15, 19824, .14, 20196, -1.8, 2.79, 37.09], ['اعتبار', 31799, .13, 31798, .13, 31755, .1, 2.74, 38.12], ['اعتماد', 151304, .13, 151303, .13, 151264, 0, 2.76, 38.46], ['افران', 58402, .12, 58402, .12, 58444, -.1, 2.54, 39.64], ['امین یکم', 10205, .13, 10204, .12, 10304, -1, -.01, .28], ['اندوخته', 10464, .14, 10464, .14, 10462, 0, 2.1, 4.64], ['اندوخته داریوش', 10193, .13, 10193, .13, 10192, 0, .08, .31], ['اوصتا', 75701, .13, 75701, .13, 75700, 0, 2.75, 37.26], ['اونیکس', 26860, .13, 26859, .13, 26842, .1, 2.84, 38.65]] },
  'طلا': { sum: ['۱٫۱۷ B', '۸۳,۷۲۱ B', '−۶,۲۹۴ B'], rows: [['امرالد', 33214, .81, 33282, 1.02, 33626, -1.2, 1.41, 89.09], ['آتش', 44230, .55, 44370, .87, 44602, -.8, 1.45, 88.62], ['آلتون', 78300, .25, 78373, .35, 79432, -1.4, 1.26, 86.42], ['تابش', 98860, .35, 98795, .28, 100262, -1.4, 1.51, 86.04], ['تاج', 10002, .01, 9998, -.03, 9928, .7, -1.9, .02], ['جام', 22485, .16, 22574, .55, 22487, 0, 1.88, 80], ['جواهر', 91425, .25, 91660, .51, 92385, -1, 1.45, 87.58], ['درخشان', 44530, .38, 44580, .5, 45269, -1.6, 1.88, 88.2], ['درنا', 28301, .54, 28259, .39, 28350, -.2, 2.54, 88.23], ['دفینه', 15310, .08, 15332, .22, 15578, -1.7, .77, 53.1], ['رز', 30721, .1, 30825, .44, 30754, -.1, 2.1, 83.61], ['رزگلد', 22744, -.57, 22849, -.11, 22966, -1, 1.01, 84.46]] },
  'نقره': { sum: ['۳۴۴٫۹۳ M', '۳,۵۳۳ B', '۵۷ B'], rows: [['آرژان', 10050, .06, 10069, .25, 10103, -.5, -1.26, .5], ['پلاتا', 10256, 1.18, 10217, .8, 10256, 0, -2.83, 2.56], ['سیان', 8626, .82, 8618, .72, 8609, .2, -5.47, -13.74], ['سیگلو', 10697, .93, 10640, .4, 10807, -1, -4.21, 6.97], ['سیلوا', 8454, .7, 8430, .42, 8509, -.6, -3.8, -15.46], ['سیلور', 10952, 1.13, 10906, .7, 10976, -.2, -4.72, 9.52], ['سیمین', 10716, .71, 10687, .44, 10757, -.4, -3.94, 7.16], ['سیوان', 10000, 0, 10000, 0, 0, 0, 0, 0], ['ماه', 10001, -.02, 10009, .06, 10114, -1.1, -1.96, .01], ['نقرا', 8135, .86, 8113, .58, 8123, .1, -3.53, -18.65], ['نقرابی', 10991, .46, 11003, .57, 10995, 0, -5.55, 9.91], ['نقراتی', 8913, .28, 8853, -.39, 8912, 0, -3.53, -10.87]] },
  'جسورانه': { sum: ['۲,۰۰۰', '۴۸۴ M', '۰'], rows: [['ارغوان', 300000, -50, 600000, 0, 0, 0, 0, 0], ['استارز', 95499, 0, 95499, 0, 0, 0, 0, 0], ['افق نگر', 200000, 0, 200000, 0, 0, 0, 0, 0], ['آتی۱', 1980000, 0, 1980000, 0, 0, 0, 0, 0], ['آرمانی', 2483333, 0, 2483333, 0, 0, 0, 0, 0], ['آشناتک', 1213500, 0, 1213500, 0, 0, 0, 0, 0], ['بامداد', 242000, 10, 242000, 10, 0, 0, 21, 21], ['پارتین', 1720000, 0, 1720000, 0, 0, 0, 0, 0], ['پویا', 653121, 0, 653121, 0, 0, 0, 0, 0], ['پیشرفت', 629200, 0, 629200, 0, 0, 0, 0, 0], ['پیشگام', 1600000, 0, 1600000, 0, 0, 0, 0, 2.01], ['تدبیریکم', 326700, 8.88, 300063, 0, 0, 0, 0, 0]] },
  'سایر': { sum: ['۱۵٫۸۵ M', '۱۷۷ B', '۱۳۵ B'], rows: [['اکسیر', 966000, 0, 966000, 0, 0, 0, 0, 3.32], ['ثروت', 2036408, 0, 2036408, 0, 0, 0, 0, 124.21], ['دیوان', 600000, 0, 600000, 0, 1.3e6, -54.4, 0, 0], ['راهکار', 894689, 10, 894689, 10, 0, 0, 10, 122.38], ['سیمکس', 10000, 0, 10000, 0, 0, 0, 0, 0], ['کمان', 902000, 10, 901384, 9.92, 1.1e6, -18.1, 48.6, 64], ['نوآور', 810000, 0, 810000, 0, 0, 0, 0, -7.93]] },
}
const fundSum = (k, i) => FUNDS[k]?.sum || [`${fa(3 + (i * 37) % 90, 1)} M`, `${fa(40 + (i * 613) % 4000)} B`, `${(i * 7) % 3 ? '' : '−'}${fa(5 + (i * 149) % 900)} B`]
const FUND_ITEMS = FUND_T.map((k, i) => ({ key: 'fc' + k, t: k, mode: 'funds', sum: fundSum(k, i), n: FUNDS[k]?.rows.length }))
export const NEWS = [
  ['اظهارات معاون وزارت اقتصاد درباره فروش نفت در بورس انرژی', 'اقتصادنیوز', '۱۴۰۵/۱۰/۰۳', '۱۴:۳۹', 'اقتصادنیوز: معاون سیاست‌گذاری و راهبری اقتصادی وزارت اقتصاد گفت: فروش نفت در بورس در ردیف‌های بودجه سال آینده هم به‌طور مشخص پیش‌بینی شده تا این شیوه فروش به‌صورت نهادی دنبال شود.'],
  ['۴۰۸ شرکت دولتی و وابسته به دولت تعیین تکلیف می‌شوند', 'تجارت نیوز', '۱۴۰۵/۱۰/۰۳', '۱۳:۱۳', 'سازمان بازرسی کل کشور در جریان بررسی وضعیت شرکت‌های دولتی و وابسته به دولت، برای ساماندهی ۴۰۸ شرکت شناسایی‌شده چهار راهکار ادامه فعالیت، ادغام، انحلال و واگذاری را پیشنهاد کرده است.'],
  ['شاخص کل بورس ظرفیت رشد تا محدوده ۱۵ میلیون واحد را دارد / بورس با رشد تورم حرکت می‌کند', 'تجارت نیوز', '۱۴۰۵/۱۰/۰۳', '۱۰:۰۰', 'روند صعودی بورس و چشم‌انداز شاخص کل در ماه‌های آینده، موضوعی است که کامل ابراهیمیان، کارشناس بازار سرمایه، در گفت‌وگو با تجارت‌نیوز به آن پرداخته است. او معتقد است شاخص کل با توجه به وضعیت ارزش‌گذاری شرکت‌ها و چشم‌انداز سودآوری آن‌ها، ظرفیت رشد تا محدوده ۱۲ تا ۱۵ میلیون واحد را دارد.'],
  ['بورس در هفته نیمه تعطیل؛ از رکوردشکنی ارزش معاملات تا بازگشت خریداران | نمادهای کوچک و متوسط متفاوت ظاهر شدند', 'اقتصادنیوز', '۱۴۰۵/۱۰/۰۳', '۰۴:۰۹', 'اقتصادنیوز: یکی از ویژگی‌های مهم بورس در هفته جاری، گردش بالای نقدینگی و ثبت ارزش قابل توجه معاملات بود. مجموع ارزش معاملات سهام، حق تقدم و صندوق‌های سهامی در سه روز معاملاتی به ۲۶۰ هزار و ۳۹۸ میلیارد تومان رسید.'],
  ['آپشن برای تازه‌کارها؛ هفت مفهومی که پیش از اولین قرارداد اختیار معامله باید بدانید', 'اقتصادنیوز', '۱۴۰۵/۱۰/۰۲', '۲۲:۱۵', 'پیش از ورود به بازار اختیار معامله باید با مفاهیمی مانند قیمت اعمال، سررسید، صرف، ارزش ذاتی و ارزش زمانی آشنا بود. این گزارش هفت مفهوم پایه را به زبان ساده توضیح می‌دهد.'],
].map(([t, src, d, h, body], i) => ({ key: 'nw' + i, mode: 'news', t, src, d, h, body }))
const NEWS_SRC = ['تجارت نیوز', 'پایگاه خبری بازار سرمایه ایران', 'بورس نیوز', 'اقتصاد آنلاین', 'اقتصادنیوز', 'دنیای اقتصاد', 'با اقتصاد', 'بورس اوراق بهادار تهران', 'فرابورس ایران']
function NewsList() {
  const [cfg, setCfg] = useState({ src: NEWS_SRC, sum: false }), [open, setOpen] = useState(false), [draft, setDraft] = useState(cfg)
  const items = useMemo(() => NEWS.filter((x) => cfg.src.includes(x.src)), [cfg])
  useEffect(() => {
    setToolBar(<button onClick={() => setOpen(true)} title="تنظیمات اخبار" aria-label="تنظیمات اخبار" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><Setting set="light" size={20} primaryColor="currentColor" /></button>)
    return () => setToolBar(null)
  }, [])
  useEffect(() => { if (open) setDraft(cfg) }, [open])
  const tog = (k) => setDraft((d) => ({ ...d, src: d.src.includes(k) ? d.src.filter((x) => x !== k) : [...d.src, k] }))
  return (
    <>
      <List items={items} empty={<Empty t="خبری برای نمایش نیست" d="منابع خبری را از تنظیمات اخبار انتخاب کنید" />} render={(x) => (
        <>
          <b className="line-clamp-2 text-sm leading-6">{x.t}</b>
          {cfg.sum && <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{x.body}</p>}
          <div className="mt-2 flex items-center justify-between text-[11px]"><span className="font-semibold text-brand-light">{x.src}</span><span className="num text-muted">{x.d} · {x.h}</span></div>
        </>
      )} />
      <Modal side open={open} onClose={() => setOpen(false)} title="تنظیمات اخبار"
        actions={<>
          <button disabled={!draft.src.length} onClick={() => { setCfg(draft); setOpen(false) }} className="h-11 flex-1 rounded-xl bg-brand font-bold text-white transition-opacity disabled:opacity-40">تایید</button>
          <button onClick={() => setOpen(false)} className="h-11 flex-1 rounded-xl border border-line bg-surface2/50 font-bold hover:border-brand/40">انصراف</button>
        </>}>
        <div className="mb-2 flex items-center justify-between text-xs"><b className="text-muted">منابع خبری</b>
          <button onClick={() => setDraft((d) => ({ ...d, src: d.src.length === NEWS_SRC.length ? [] : NEWS_SRC }))} className="text-brand-light">{draft.src.length === NEWS_SRC.length ? 'برداشتن همه' : 'انتخاب همه'}</button></div>
        <div className="grid grid-cols-2 gap-1.5">
          {NEWS_SRC.map((k) => (
            <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors ${draft.src.includes(k) ? 'border-brand/50 bg-brand/10' : 'border-line hover:border-brand/30'}`}>
              <input type="checkbox" checked={draft.src.includes(k)} onChange={() => tog(k)} className="h-4 w-4 accent-[#2E62FF]" /><span className="truncate">{k}</span>
            </label>
          ))}
        </div>
        <div className="my-4 h-px bg-line" />
        <button type="button" role="switch" aria-checked={draft.sum} onClick={() => setDraft({ ...draft, sum: !draft.sum })} className="flex w-full items-center justify-between rounded-xl border border-line px-3 py-3 text-sm hover:bg-surface2/50">
          <span>نمایش خلاصه خبر در فهرست</span>
          <span className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${draft.sum ? 'bg-brand' : 'bg-line'}`}><span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${draft.sum ? '-translate-x-5' : ''}`} /></span>
        </button>
      </Modal>
    </>
  )
}
function NewsView({ n }) {
  return (
    <article className="py-1">
      <div className="flex items-center gap-2 text-xs"><span className="rounded-md bg-brand/15 px-2 py-0.5 font-semibold text-brand-light">{n.src}</span><span className="num text-muted">{n.d} · {n.h}</span></div>
      <h1 className="mt-3 text-xl font-extrabold leading-9">{n.t}</h1>
      <p className="mt-4 text-[15px] leading-8 text-ink/90">{n.body}</p>
      <div className="mt-6 flex items-center justify-between rounded-2xl border border-line bg-surface2/25 p-4 dark:bg-card">
        <span className="text-xs text-muted">متن کامل این خبر در سایت {n.src} منتشر شده است</span>
        <button onClick={() => toast('در نسخه نهایی صفحه خبر در سایت منبع باز می‌شود', 'info')} className="btn btn-on">مشاهده در منبع</button>
      </div>
    </article>
  )
}

function Funds() {
  return <List items={FUND_ITEMS} render={(x) => (
    <>
      <div className="flex items-center justify-between gap-2"><b className="text-sm">صندوق‌های {x.t}</b>{x.n ? <span className="num text-[11px] text-muted">{fa(x.n)} صندوق</span> : null}</div>
      <div className="num mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-line/60 rounded-xl bg-surface2/40 py-2 text-center text-[10px] text-muted">
        {[['حجم معاملات', x.sum[0]], ['ارزش معاملات', x.sum[1]], ['ورود پول', x.sum[2]]].map(([k, v], i) => (
          <span key={k} className="min-w-0 px-1">{i === 2 && v.startsWith('−') ? 'خروج پول' : k}<b className={`mt-0.5 block text-xs ${i === 2 ? (v.startsWith('−') ? 'text-down' : v === '۰' ? 'text-ink' : 'text-up') : 'text-ink'}`} dir="ltr">{v.replace('−', '')}</b></span>
        ))}
      </div>
    </>
  )} />
}
// left panel for a fund category, in the industry page's look: title + summary line, then a
// full-width sortable list (sticky head, row per fund, value with its percent beside it)
const fpc = (v) => <span className={`text-[11px] ${v > 0 ? 'text-up' : v < 0 ? 'text-down' : 'text-muted'}`} dir="ltr">({v < 0 ? '−' : ''}{fa(Math.abs(v), 2)}٪)</span>
const FUND_GRID = 'grid-cols-[1fr_130px_130px_130px_120px]'
function FundsTable({ t, sum }) {
  const F = FUNDS[t]
  const rows = useMemo(() => (F ? F.rows.map(([s, last, lp, close, cp, nav, bub, m1, y1]) => ({ s, last, lp, close, cp, nav, bub, m1, y1 })) : []), [F])
  const [sorted, st, toggle] = useSort(rows, { s: (x) => x.s, last: (x) => x.last, close: (x) => x.close, bub: (x) => x.bub, m1: (x) => x.m1 })
  const up = rows.filter((x) => x.lp >= 0).length, out = String(sum?.[2] || '').startsWith('−')
  return (
    <div className="-m-4 flex h-[calc(100%+2rem)] min-h-0 flex-col">
      <div className="shrink-0 px-5 py-4">
        <h2 className="text-lg font-extrabold">صندوق‌های {t}</h2>
        {sum && <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span>{out ? 'خروج' : 'ورود'} پول <b className={`num ${out ? 'text-down' : 'text-up'}`}>{String(sum[2]).replace('−', '')}</b></span>
          <span>حجم <b className="num text-ink">{sum[0]}</b></span><span>ارزش <b className="num text-ink">{sum[1]}</b></span>
          {F && <span><b className="num text-ink">{fa(rows.length)}</b> صندوق · <b className="num text-up">{fa(up)}</b> مثبت · <b className="num text-down">{fa(rows.length - up)}</b> منفی</span>}
        </div>}
      </div>
      {!F ? <Empty t="داده نمونه برای این دسته اضافه نشده است" /> : <>
        <div className={`grid shrink-0 ${FUND_GRID} gap-2 border-y border-line bg-surface2 px-5 py-2 text-[11px] text-muted`}>
          <SortHead label="نماد" k="s" s={st} toggle={toggle} align="start" /><SortHead label="آخرین قیمت" k="last" s={st} toggle={toggle} /><SortHead label="قیمت پایانی" k="close" s={st} toggle={toggle} />
          <SortHead label="NAV ابطال / حباب" k="bub" s={st} toggle={toggle} /><SortHead label="بازده ۱ ماهه / ۱ ساله" k="m1" s={st} toggle={toggle} />
        </div>
        <div className="scroll-y min-h-0 flex-1">{sorted.map((x) => (
          <div key={x.s} className={`grid ${FUND_GRID} items-center gap-2 border-b border-line/60 px-5 py-2.5 text-sm transition-colors hover:bg-surface2/50`}>
            <span className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-sm ${x.lp >= 0 ? 'bg-up' : 'bg-down'}`} /><b>{x.s}</b></span>
            <span className="num text-center"><b className="text-xs">{fa(x.last)}</b> {fpc(x.lp)}</span>
            <span className="num text-center"><b className="text-xs">{fa(x.close)}</b> {fpc(x.cp)}</span>
            <span className="num text-center">{x.nav ? <><b className="text-xs">{big(x.nav)}</b> {fpc(x.bub)}</> : <span className="text-muted">-</span>}</span>
            <span className="num text-center">{fpc(x.m1)} {fpc(x.y1)}</span>
          </div>
        ))}</div>
      </>}
    </div>
  )
}

function Crypto() {
  const [t, setT] = useState('crypto'), [hours, setHours] = useState(false)
  // forex: market status lives in the app bar as a compact chip that opens the hours table
  useEffect(() => {
    setToolBar(t === 'forex' ? (
      <button onClick={() => setHours(true)} title="ساعات بازار فارکس" className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-down/30 bg-down/10 px-2.5 text-xs text-down transition-colors hover:border-down/60 hover:bg-down/20"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-down" />بسته<svg strokeLinejoin="round" strokeLinecap="round" viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2"><path d={GL['chevron-left']} /></svg></button>
    ) : null)
    return () => setToolBar(null)
  }, [t])
  const items = useMemo(() => (t === 'crypto'
    ? CRYPTO.map(([s, n, p, c, pc], i) => ({ key: 'cr' + s, s, name: n, p, c, pc, d: dec(p), cd: dec(c), fx: false, mode: 'symbol', sym: { ...cs(s, n, p, c, pc, 'کریپتو', COIN_ICONS[s] && svgUri(COIN_ICONS[s])), disc: COIN_ICONS[s] }, time: `۱۲:${fa(40 + i % 20)}:${fa(10 + (i * 7) % 50)}` }))
    : FOREX.map(([s, p, c, pc], i) => ({ key: 'fx' + s, s, name: `${s.slice(0, 3)} / ${s.slice(3)}`, p, c, pc, d: dec(p), cd: dec(c), fx: true, mode: 'symbol', sym: { ...cs(s, `${s.slice(0, 3)} / ${s.slice(3)}`, p, c, pc, 'فارکس'), pair: s }, time: `۱۲:${fa(47 + i % 9)}:${fa(10 + (i * 7) % 50)}` }))), [t])
  return (
    <>
      <Tabs id="cf-t" v={t} set={setT} opts={[['crypto', 'کریپتو'], ['forex', 'فارکس']]} />
      <List items={items} render={(x) => (
        <div className="flex items-center gap-3">
          {x.fx ? <PairIcon s={x.s} /> : <CoinIcon s={x.s} />}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2"><b className="text-sm text-brand-light" dir="ltr">{x.s}</b><span className="num text-[11px] text-muted">{x.time} · ۱۴۰۵/۰۹/۲۲</span></div>
            <div className="mt-1 flex items-center justify-between gap-2"><b className="num text-sm" dir="ltr">{fa(x.p, x.d)}</b><Chg c={x.c} p={x.pc} d={x.cd} /></div>
          </div>
        </div>
      )} />
      <Modal side open={hours} onClose={() => setHours(false)} title="ساعات بازار فارکس">
        <table className="w-full overflow-hidden rounded-xl text-sm">
          <thead className="bg-surface2/60 text-xs text-muted"><tr>{['شهر', 'شروع', 'پایان', 'وضعیت'].map((h) => <th key={h} className="px-3 py-2.5 text-right font-medium">{h}</th>)}</tr></thead>
          <tbody>{FX_HOURS.map(([c, a, b]) => (
            <tr key={c} className="border-t border-line/60"><td className="px-3 py-2.5">{c}</td><td className="num px-3 py-2.5">{a}</td><td className="num px-3 py-2.5">{b}</td><td className="px-3 py-2.5 text-down">بسته</td></tr>
          ))}</tbody>
        </table>
      </Modal>
    </>
  )
}


