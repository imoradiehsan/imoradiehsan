import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { fa } from '../data/market'
import GL from './glyphs'
import Segment from './Segment'
import EmptyState from './Empty'
import CloseIcon from './CloseIcon'
import { Marquee } from './OverviewExtra'

const KINDS = [['all', 'همه'], ['fin', 'صورت مالی'], ['month', 'ماهانه'], ['note', 'اطلاعیه']]
const TAG = { fin: 'صورت مالی', month: 'فعالیت ماهانه', note: 'اطلاعیه' }
const MONTHS = [['آذر', '۰۹/۳۰', '۱۰/۰۴', 9], ['آبان', '۰۸/۳۰', '۰۹/۰۳', 8], ['مهر', '۰۷/۳۰', '۰۸/۰۵', 7]]

// sample filings, the same every time for a given symbol. Amounts are in billions of tomans.
function reports(sym) {
  let x = [...sym.s].reduce((a, c) => a * 31 + c.charCodeAt(0), 11) % 2147483647
  const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
  const base = 300 + r() * 4200, cost = .62 + r() * .2
  const fin = (sales, prev) => {
    const gross = sales * (1 - cost), op = gross * .8, net = op * .88, pg = 1 + prev
    return [['درآمد عملیاتی', sales, sales / pg], ['بهای تمام‌شده', sales * cost, sales * cost / pg * .97], ['سود ناخالص', gross, gross / pg * 1.05], ['سود عملیاتی', op, op / pg * 1.04], ['سود خالص', net, net / pg * 1.02]]
  }
  const month = MONTHS.map(([m, , at, n]) => {
    const s = base * (.85 + r() * .3), last = s / (1 + (r() - .42) * .35), sum = base * n * (.95 + r() * .08)
    return { id: 'm' + n, k: 'month', t: `گزارش فعالیت ماهانه دوره ۱ ماهه منتهی به ${m} ۱۴۰۵`, code: 'ن-۳۰', at: '۱۴۰۵/' + at, cols: ['این دوره', 'دوره قبل'],
      rows: [['فروش ماه', s, last], ['فروش از ابتدای سال', sum, sum / (1.1 + r() * .3)]] }
  })
  return [
    month[0], month[1],
    { id: 'note1', k: 'note', t: 'شفاف‌سازی در خصوص نوسان قیمت سهام', code: 'ن-۲۳', at: '۱۴۰۵/۰۸/۱۹', b: `شرکت ${sym.n} اعلام کرد رویداد یا اطلاعات بااهمیت منتشرنشده‌ای که بر قیمت سهام اثر بگذارد وجود ندارد.` },
    month[2],
    { id: 'f6', k: 'fin', t: 'صورت‌های مالی میاندوره‌ای ۶ ماهه منتهی به ۱۴۰۵/۰۶/۳۱ (حسابرسی‌شده)', code: 'ن-۱۰', at: '۱۴۰۵/۰۸/۱۰', cols: ['این دوره', 'سال قبل'], rows: fin(base * 6.1, .1 + r() * .3) },
    { id: 'f3', k: 'fin', t: 'صورت‌های مالی میاندوره‌ای ۳ ماهه منتهی به ۱۴۰۵/۰۳/۳۱ (حسابرسی‌نشده)', code: 'ن-۱۰', at: '۱۴۰۵/۰۴/۳۰', cols: ['این دوره', 'سال قبل'], rows: fin(base * 2.9, .1 + r() * .3) },
    { id: 'note2', k: 'note', t: 'تصمیمات مجمع عمومی عادی سالیانه سال مالی ۱۴۰۴', code: 'ن-۵۲', at: '۱۴۰۵/۰۴/۲۴', b: 'صورت‌های مالی سال ۱۴۰۴ تصویب شد و حسابرس و روزنامه رسمی شرکت برای سال بعد انتخاب شدند.' },
    { id: 'f12', k: 'fin', t: 'صورت‌های مالی سال مالی منتهی به ۱۴۰۴/۱۲/۲۹ (حسابرسی‌شده)', code: 'ن-۱۰', at: '۱۴۰۵/۰۴/۱۰', cols: ['این دوره', 'سال قبل'], rows: fin(base * 10.8, .15 + r() * .3) },
  ]
}

const Chg = ({ a, b }) => { const c = (a / b - 1) * 100; return <span className={`num text-left text-xs font-bold ${c >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{c >= 0 ? '+' : '−'}{fa(Math.abs(c), 1)}٪</span> }

function Report({ r }) {
  return (
    <div className="scroll-y h-full p-4">
      <h3 className="text-sm font-bold leading-7">{r.t}</h3>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted"><span>{TAG[r.k]}</span><span>کد <b className="num font-medium text-ink">{r.code}</b></span><span>انتشار <b className="num font-medium text-ink" dir="ltr">{r.at}</b></span></div>
      {r.b ? <p className="mt-4 border-t border-line pt-4 text-sm leading-8">{r.b}</p> : <>
        <div className="mt-4 grid grid-cols-[1fr_76px_76px_60px] gap-2 border-y border-line bg-surface2/40 px-3 py-2.5 text-[11px] text-muted"><span>میلیارد تومان</span><span className="text-center">{r.cols[0]}</span><span className="text-center">{r.cols[1]}</span><span className="text-left">تغییر</span></div>
        <div className="divide-y divide-line/60">{r.rows.map(([t, a, b]) => (
          <div key={t} className="grid grid-cols-[1fr_76px_76px_60px] items-center gap-2 px-3 py-3 text-sm"><span>{t}</span><b className="num text-center text-xs">{fa(Math.round(a))}</b><span className="num text-center text-xs text-muted">{fa(Math.round(b))}</span><Chg a={a} b={b} /></div>))}</div>
      </>}
    </div>
  )
}

// the symbol's Codal filings inside the app: a list, and each filing opens in the same drawer (like «سهامداران»)
export default function Codal({ sym, close }) {
  const all = useMemo(() => reports(sym), [sym])
  const [kind, setKind] = useState('all'), [sel, setSel] = useState(null)
  const list = all.filter((r) => kind === 'all' || r.k === kind)
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3">
        <AnimatePresence initial={false}>{sel && (
          <motion.button key="back" onClick={() => setSel(null)} title="بازگشت" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 36 }} exit={{ pointerEvents: 'none', opacity: 0, width: 0 }} className="grid h-9 shrink-0 place-items-center overflow-hidden rounded-xl text-ink hover:bg-surface2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL['arrow-right']} /></svg>
          </motion.button>)}</AnimatePresence>
        <b className="min-w-0 flex-1 pr-1"><Marquee>{sel ? `${TAG[sel.k]} ${sym.s}` : `کدال ${sym.s}`}</Marquee></b>
        <button onClick={close} title="بستن" aria-label="بستن" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2"><CloseIcon /></button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {sel ? (
          <motion.div key="page" className="min-h-0 flex-1" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ pointerEvents: 'none', x: -40, opacity: 0 }} transition={{ duration: .22 }}><Report r={sel} /></motion.div>
        ) : (
          <motion.div key="list" className="flex min-h-0 flex-1 flex-col" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ pointerEvents: 'none', x: 40, opacity: 0 }} transition={{ duration: .22 }}>
            <div className="shrink-0 border-b border-line px-4 py-3"><Segment full label="نوع گزارش" value={kind} onChange={setKind} items={KINDS} /></div>
            <div className="scroll-y min-h-0 flex-1 space-y-2 p-4">
              {list.length ? list.map((r) => (
                <button key={r.id} onClick={() => setSel(r)} className="group block w-full rounded-2xl border border-line bg-surface2/25 px-3 py-3 text-right transition-colors hover:border-brand/40 dark:bg-card">
                  <span className="block text-sm font-medium leading-6 transition-colors group-hover:text-brand-light">{r.t}</span>
                  <span className="mt-1.5 flex items-center justify-between text-[11px] text-muted"><span>{TAG[r.k]} · <span className="num">{r.code}</span></span><span className="num" dir="ltr">{r.at}</span></span>
                </button>)) : <EmptyState compact t="گزارشی از این نوع نیست" />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
