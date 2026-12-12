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
  { k: 'sr', t: 'حمایت و مقاومت', d: 'نمادهایی که قیمتشان نزدیک خطوط حمایت یا مقاومت است', c: 'bg-brand', n: 1318 },
  { k: 'vol', t: 'حجم معاملات مشکوک', d: 'حجم معامله امروز بیش از ۴ برابر میانگین ماهانه', c: 'bg-amber-400', n: 11 },
  { k: 'qbuy', t: 'از بین رفتن صف خرید', d: 'نمادهایی که صف خریدشان در حال از بین رفتن است', c: 'bg-up', n: 17 },
  { k: 'qsell', t: 'جمع شدن صف فروش', d: 'نمادهایی که صف فروششان در حال از بین رفتن است', c: 'bg-down', n: 4 },
  { k: 'filters', t: 'فیلترها', d: 'فیلترهای متنوع مانند بیشترین صف فروش یا بیشترین خرید حقوقی', c: 'bg-brand' },
  { k: 'qtom', t: 'صف‌های فردا', d: 'نمادهایی که احتمالاً فردا صف خرید یا فروش می‌شوند', c: 'bg-brand', n: 0 },
  { k: 'patterns', t: 'الگوها', d: 'نمادهایی که الگوهایی مانند پرچم، کنج و مثلث داده‌اند', c: 'bg-amber-400', n: 118 },
  { k: 'rights', t: 'حق تقدم', d: 'نمادهایی که پذیره‌نویسی حق تقدم عرضه کرده‌اند', c: 'bg-brand', n: 7 },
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
function ToolChart({ open, close, s, base, line, initRange = '6m' }) {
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
  return (
    <Modal open={open} onClose={close} title={s ? `${line ? 'پولبک' : 'نمودار'} ${s}` : ''} visible>
      <div className="h-72" dir="ltr">
        <ResponsiveContainer>
          <ComposedChart data={res || data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" />
            <XAxis dataKey="i" hide />
            <YAxis yAxisId="p" orientation="right" domain={[lo * .97, hi * 1.02]} width={60} tick={{ fill: 'rgb(var(--muted))', fontSize: 11 }} tickFormatter={(v) => fa(Math.round(v))} tickLine={false} axisLine={false} />
            <YAxis yAxisId="v" hide domain={[0, 400]} />
            <Tooltip contentStyle={{ background: 'rgb(var(--surface2))', border: '1px solid rgb(var(--line))', borderRadius: 12, fontSize: 12 }} formatter={(v, k) => [fa(Math.round(v)), k === 'v' ? 'قیمت' : k === 'vol' ? 'حجم' : 'مقاومت']} labelFormatter={() => ''} />
            <Bar yAxisId="v" dataKey="vol" isAnimationActive={false}>{data.map((d) => <Cell key={d.i} fill={d.up ? 'rgb(var(--up))' : 'rgb(var(--down))'} fillOpacity=".5" />)}</Bar>
            <Line yAxisId="p" dataKey="v" stroke="#2E62FF" strokeWidth={2} dot={false} isAnimationActive={false} />
            {res && <Line yAxisId="p" dataKey="res" stroke="rgb(var(--down))" strokeWidth={1.5} dot={false} isAnimationActive={false} connectNulls />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {!line && <p className="mt-2 text-center text-xs text-down">خط حمایت و مقاومت در بازه انتخابی وجود ندارد!</p>}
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
