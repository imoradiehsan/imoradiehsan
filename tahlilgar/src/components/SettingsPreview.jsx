import GL from './glyphs'
import { motion } from 'framer-motion'
import { fa } from '../data/market'
import { fp, fv, unitName } from '../data/display'

// The live sample at the top of a settings page: one low strip that scrolls with the options below it.
// Its height is in px, so it never moves while the text size changes.
function Preview({ children }) {
  return (
    <section aria-label="نمونه" className="flex h-[156px] shrink-0 flex-col overflow-hidden rounded-2xl border border-brand/30 bg-brand/[.06]">
      <div className="flex h-[34px] shrink-0 items-center gap-2.5 border-b border-brand/20 px-5 text-[11px]">
        <b className="text-brand-light">نمونه</b><i aria-hidden className="h-3 w-px bg-brand/30" /><span className="truncate text-muted">فقط برای پیش‌نمایش است و با تغییر گزینه‌های پایین عوض می‌شود</span>
      </div>
      <div className="relative flex min-h-0 flex-1 items-stretch">{children}</div>
    </section>
  )
}
const S = ({ d, size = 16 }) => <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={d} /></svg>

/* appearance: real text and numbers, so size, weight, digits and theme show by themselves */
export function LookPreview({ zoom = 1 }) {
  return (
    <Preview>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-4 px-5">
        <div className="min-w-0" style={{ zoom }}>
          <b className="block truncate text-base">فولاد</b>
          <span className="block truncate text-xs text-muted">فولاد مبارکه اصفهان</span>
          <span className="mt-1.5 block truncate text-xs">حجم معاملات <span className="num">{fa(142.6, 1)}</span> میلیون</span>
        </div>
        <div className="shrink-0 text-left" style={{ zoom }}>
          <b className="num block text-xl">{fp(6420)}</b>
          <span dir="ltr" className="num mt-1.5 block text-xs text-up">+{fa(2.84, 2)}٪</span>
        </div>
      </div>
    </Preview>
  )
}

/* notifications: what arrives, how, and the quiet hours */
const NOTES = [['alert', 'هشدار قیمت', GL.bell], ['inbox', 'پشتیبانی', GL.comment], ['ipo', 'عرضه اولیه', GL.growth], ['news', 'اخبار', GL.news]]
export function NotifPreview({ n }) {
  const a = +n.from, b = +n.to, silent = n.quiet && a !== b
  const quiet = (h) => silent && (a < b ? h >= a && h < b : h >= a || h < b)
  const how = ['اعلان', n.sms && 'پیامک', n.sound && 'صدا'].filter(Boolean).join('، ')
  return (
    <Preview>
      <div className="flex min-w-0 flex-1 flex-col justify-between px-5 py-3">
        <div className="grid grid-cols-4 gap-3">
          {NOTES.map(([k, t, d]) => (
            <div key={k} className={`flex h-[46px] min-w-0 items-center gap-2.5 rounded-xl border px-3 transition-all duration-200 ${n[k] ? 'border-brand/30 bg-surface dark:bg-card' : 'border-line opacity-50'}`}>
              <span className={n[k] ? 'text-brand-light' : 'text-muted'}><S d={d} /></span>
              <span className="min-w-0"><b className="block truncate text-[11px] leading-4">{t}</b><span className="block truncate mt-0.5 text-[10px] leading-4 text-muted">{n[k] ? 'می‌رسد' : 'خاموش'}</span></span>
            </div>
          ))}
        </div>
        <div>
          <div className="mb-1 flex justify-between gap-3 whitespace-nowrap text-[11px] leading-4 text-muted">
            <span className="truncate">{n.alert ? <>هشدار با: <b className="text-ink">{how}</b></> : 'هشدار قیمت خاموش است'}</span>
            <span>{silent ? <>سکوت از <span className="num">{fa(a)}:۰۰</span> تا <span className="num">{fa(b)}:۰۰</span></> : 'بدون ساعت سکوت'}</span>
          </div>
          <div aria-hidden className="flex gap-[3px]">{Array.from({ length: 24 }, (_, h) => <i key={h} className={`h-1.5 flex-1 rounded-sm transition-colors duration-300 ${quiet(h) ? 'bg-muted/25' : 'bg-brand'}`} />)}</div>
        </div>
      </div>
    </Preview>
  )
}

/* data display: one rising and one falling symbol, and a chart, in the chosen format */
const PATHS = {
  '1d': ['امروز', 'M0 46 L20 40 L40 44 L60 30 L80 36 L100 24 L120 28 L140 18 L160 24 L180 14 L200 18'],
  '1w': ['یک هفته', 'M0 30 L33 44 L66 26 L100 34 L133 16 L166 24 L200 10'],
  '1m': ['یک ماه', 'M0 50 L15 42 L30 46 L45 34 L60 40 L75 28 L90 32 L105 20 L120 30 L135 24 L150 14 L165 20 L180 10 L200 14'],
  '1y': ['یک سال', 'M0 54 L12 48 L24 52 L36 38 L48 44 L60 30 L72 42 L84 50 L96 36 L108 26 L120 34 L132 18 L144 28 L156 14 L168 22 L180 8 L200 12'],
}
export function DataPreview({ d }) {
  const [rt, path] = PATHS[d.range] || PATHS['1m']
  return (
    <Preview>
      <div className="grid min-w-0 flex-1 grid-cols-3 grid-rows-[minmax(0,1fr)] divide-x divide-x-reverse divide-line">
        {[['فولاد', 6420, 2.84, 142.6], ['خودرو', 2864, -3.12, 310.2]].map(([s, p, c, v], i) => (
          <div key={s} className="relative flex min-w-0 flex-col justify-center gap-0.5 px-4">
            {d.flash && i === 0 && <motion.i aria-hidden className="absolute inset-0 bg-up" initial={{ opacity: 0 }} animate={{ opacity: [0, .18, 0] }} transition={{ duration: .9, repeat: Infinity, repeatDelay: 1.6 }} />}
            <div className="relative flex items-center justify-between gap-2"><b className="truncate text-[13px]">{s}</b><span dir="ltr" className={`num text-[11px] ${c > 0 ? 'text-up' : 'text-down'}`}>{c > 0 ? '+' : ''}{fa(c, 2)}٪</span></div>
            <div className="relative flex items-baseline gap-1 whitespace-nowrap"><b className="num text-lg">{fp(p)}</b><span className="text-[11px] text-muted">{unitName()}</span></div>
            <span className="relative truncate text-[11px] text-muted">حجم <span className="num">{fv(v * 1e6)}</span></span>
          </div>
        ))}
        <div className="flex min-w-0 flex-col px-4 py-2">
          <span className="truncate text-[11px] text-muted">نمودار {rt}</span>
          <motion.svg aria-hidden key={d.range} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .25 }} viewBox="0 0 200 60" preserveAspectRatio="none" className="mt-1 h-0 min-h-0 w-full flex-1 text-up">
            <path d={path + ' V60 H0Z'} fill="currentColor" opacity=".14" /><path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          </motion.svg>
        </div>
      </div>
    </Preview>
  )
}
