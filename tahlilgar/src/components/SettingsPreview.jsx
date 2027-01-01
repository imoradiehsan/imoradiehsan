import { AnimatePresence, motion } from 'framer-motion'
import { fa } from '../data/market'
import { PLAN_NAMES } from '../data/session'
import DeviceLogo from './DeviceLogo'

// one fixed sample area for every settings page: same place, same height (px, so it never moves while the text size changes)
export default function Preview({ hint, children }) {
  return (
    <section aria-label="نمونه" className="flex h-[272px] shrink-0 flex-col overflow-hidden rounded-2xl border border-dashed border-brand/40 bg-brand/[.04] p-4">
      <div className="mb-3 flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-brand-light"><i className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-brand-light" /><span className="truncate">نمونه: {hint}</span></div>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  )
}

const box = 'min-w-0 overflow-hidden rounded-xl border border-line bg-surface dark:bg-card'
const S = ({ size = 16, children }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{children}</svg>
const BELL = <path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2ZM10 20a2 2 0 0 0 4 0" />
const CHECK = <path d="m5 12.5 4.5 4.5L19 7.5" />
const pop = { initial: { opacity: 0, y: 8, scale: .97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, scale: .97 }, transition: { duration: .2 } }

/* ---------- notifications: what arrives, how, and when it stays quiet ---------- */
const NOTES = [
  ['alert', 'هشدار قیمت', 'فولاد از ۶٬۴۰۰ ریال بالاتر رفت', 'text-brand-light bg-brand/15', BELL],
  ['inbox', 'پاسخ پشتیبانی', 'به درخواست شما پاسخ داده شد', 'text-up bg-up/15', <path key="i" d="M4 5h16v11H9l-5 4V5Z" />],
  ['ipo', 'عرضه اولیه', 'عرضه جدید، فردا ساعت ۱۱', 'text-amber-400 bg-amber-400/15', <path key="p" d="M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6ZM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5Z" />],
  ['news', 'خبر مهم بازار', 'خلاصه امروز بازار آماده است', 'text-violet-400 bg-violet-400/15', <path key="n" d="M5 4h11v16H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1ZM16 9h4v9a2 2 0 0 1-4 0M8 9h4M8 13h4" />],
]
export function NotifPreview({ n }) {
  const on = NOTES.filter(([k]) => n[k]), a = +n.from, b = +n.to
  const quiet = (h) => n.quiet && (a === b ? false : a < b ? h >= a && h < b : h >= a || h < b)
  return (
    <Preview hint="با این تنظیمات، این پیام‌ها به شما می‌رسد">
      <div className="flex h-full flex-col gap-3">
        <div className="grid min-h-0 flex-1 grid-cols-[1.7fr_1fr] gap-3">
          <div className="grid min-h-0 grid-cols-2 grid-rows-2 gap-2">
            {on.length === 0 && <div className={`${box} col-span-2 row-span-2 grid place-items-center text-xs text-muted`}>همه اعلان‌ها خاموش است؛ چیزی به شما نمی‌رسد</div>}
            <AnimatePresence initial={false} mode="popLayout">{on.map(([k, t, d, c, ic]) => (
              <motion.div key={k} layout {...pop} className={`${box} flex items-center gap-2.5 px-3`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${c}`}><S>{ic}</S></span>
                <span className="min-w-0 flex-1"><b className="block truncate text-xs">{t}</b><span className="block truncate text-[10px] text-muted">{d}</span></span>
              </motion.div>
            ))}</AnimatePresence>
          </div>
          <div className="grid min-h-0 grid-rows-2 gap-2">
            {[['پیامک', n.sms && n.alert, n.sms && !n.alert ? 'هشدار قیمت خاموش است' : 'هشدار قیمت پیامک می‌شود', 'پیامکی نمی‌آید', <path key="s" d="M4 5h16v11H9l-5 4V5ZM8 10.5h.01M12 10.5h.01M16 10.5h.01" />],
              ['صدا', n.sound, 'با صدا خبر می‌دهد', 'بی‌صدا می‌رسد', n.sound ? <path key="v" d="M4 9v6h4l5 4V5L8 9H4ZM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" /> : <path key="m" d="M4 9v6h4l5 4V5L8 9H4ZM17 10l4 4M21 10l-4 4" />]].map(([t, v, y, no, ic]) => (
              <div key={t} className={`${box} flex items-center gap-2.5 px-3`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${v ? 'bg-brand/15 text-brand-light' : 'bg-surface2 text-muted'}`}><S>{ic}</S></span>
                <span className="min-w-0 flex-1"><b className="block text-xs">{t}</b><span className="block truncate text-[10px] text-muted">{v || (t === 'پیامک' && n.sms) ? y : no}</span></span>
              </div>
            ))}
          </div>
        </div>
        <div className="shrink-0">
          <div className="mb-1.5 flex justify-between text-[10px] text-muted"><span>{n.quiet && a !== b ? <>سکوت از <span className="num">{fa(a)}:۰۰</span> تا <span className="num">{fa(b)}:۰۰</span></> : 'در تمام ساعت‌ها اعلان می‌آید'}</span><span>۲۴ ساعت شبانه‌روز</span></div>
          <div className="flex gap-[3px]">{Array.from({ length: 24 }, (_, h) => <i key={h} className={`h-2.5 flex-1 rounded-sm transition-colors duration-300 ${quiet(h) ? 'bg-muted/25' : 'bg-brand'}`} />)}</div>
          <div className="num mt-1 flex justify-between text-[10px] text-muted">{[0, 6, 12, 18, 24].map((h) => <span key={h}>{fa(h)}</span>)}</div>
        </div>
      </div>
    </Preview>
  )
}

/* ---------- data display: a list and a chart in the chosen format ---------- */
const PATHS = {
  '1d': ['امروز', 'M0 46 L20 40 L40 44 L60 30 L80 36 L100 24 L120 28 L140 18 L160 24 L180 14 L200 18'],
  '1w': ['یک هفته', 'M0 30 L33 44 L66 26 L100 34 L133 16 L166 24 L200 10'],
  '1m': ['یک ماه', 'M0 50 L15 42 L30 46 L45 34 L60 40 L75 28 L90 32 L105 20 L120 30 L135 24 L150 14 L165 20 L180 10 L200 14'],
  '1y': ['یک سال', 'M0 54 L12 48 L24 52 L36 38 L48 44 L60 30 L72 42 L84 50 L96 36 L108 26 L120 34 L132 18 L144 28 L156 14 L168 22 L180 8 L200 12'],
}
export function DataPreview({ d }) {
  const up = d.colors === 'gr' ? '#22C58B' : '#4C8DFF', dn = d.colors === 'gr' ? '#F0616D' : '#F59E42', [rt, path] = PATHS[d.range] || PATHS['1m']
  const toman = d.unit !== 'rial', price = (p) => fa(toman ? p / 10 : p, toman ? 1 : 0), unit = toman ? 'تومان' : 'ریال'
  return (
    <Preview hint="قیمت‌ها، حجم و نمودار این‌طور نمایش داده می‌شوند">
      <div className="grid h-full grid-cols-[1.15fr_1fr] gap-3">
        <div className={`${box} flex flex-col`}>
          <div className="grid shrink-0 grid-cols-[1fr_1.3fr_1fr] gap-2 border-b border-line px-3 py-2 text-[10px] text-muted"><span>نماد</span><span>حجم</span><span className="text-left">قیمت ({unit})</span></div>
          {[['فولاد', 6420, 2.84, 142.6], ['خودرو', 2864, -3.12, 310.2], ['فملی', 7810, 1.15, 96.4]].map(([s, p, c, v], i) => (
            <div key={s} className="relative grid min-h-0 flex-1 grid-cols-[1fr_1.3fr_1fr] items-center gap-2 border-b border-line/60 px-3 last:border-0">
              {d.flash && i === 0 && <motion.i aria-hidden className="absolute inset-0" style={{ background: up }} animate={{ opacity: [0, .22, 0] }} transition={{ duration: .9, repeat: Infinity, repeatDelay: 1.6 }} />}
              <b className="relative truncate text-[13px]">{s}</b>
              <span className="num relative truncate text-[11px] text-muted">{d.vol === 'short' ? fa(v, 1) + ' M' : fa(Math.round(v * 1e6))}</span>
              <span className="relative text-left"><b className="num block text-[13px] leading-5">{price(p)}</b><span dir="ltr" className="num block text-[10px] leading-4 transition-colors" style={{ color: c > 0 ? up : dn }}>{c > 0 ? '+' : ''}{fa(c, 2)}٪</span></span>
            </div>
          ))}
        </div>
        <div className={`${box} flex flex-col p-3`}>
          <div className="flex items-center justify-between text-[11px]"><b>نمودار فولاد</b><span className="rounded-md bg-surface2 px-1.5 py-0.5 text-[10px] text-muted">{rt}</span></div>
          <div className="mt-1 flex items-baseline gap-1"><b className="num text-lg">{price(6420)}</b><span className="text-[10px] text-muted">{unit}</span></div>
          <motion.svg key={d.range} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .25 }} viewBox="0 0 200 60" preserveAspectRatio="none" className="mt-1 min-h-0 w-full flex-1">
            <path d={path + ' V60 H0Z'} fill={up} opacity=".14" /><path d={path} fill="none" stroke={up} strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          </motion.svg>
        </div>
      </div>
    </Preview>
  )
}

/* ---------- account: where the name and email show up ---------- */
const initials = (s) => s.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join(' ') || '؟'
export function AccountPreview({ f, plan, okMail }) {
  const name = f.name.trim() || 'بدون نام'
  const Av = ({ c }) => <span className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-light to-brand-dark font-bold text-white ${c}`}>{initials(f.name)}</span>
  return (
    <Preview hint="نام و ایمیل شما در این بخش‌ها دیده می‌شود">
      <div className="grid h-full grid-cols-3 gap-3">
        <div className={`${box} flex flex-col items-center justify-center p-3 text-center`}>
          <span className="mb-2 text-[10px] text-muted">کارت حساب</span>
          <Av c="h-14 w-14 text-base" /><b className="mt-2 w-full truncate text-sm">{name}</b>
          <span className={`mt-1.5 rounded-md px-2 py-0.5 text-[10px] ${plan === 'free' ? 'bg-brand/10 text-brand-light' : 'bg-amber-400/15 text-amber-400'}`}>{plan === 'free' ? 'بدون اشتراک' : 'اشتراک ' + PLAN_NAMES[plan]}</span>
        </div>
        <div className={`${box} flex flex-col p-3`}>
          <span className="mb-2 text-[10px] text-muted">نظر شما</span>
          <div className="flex items-center gap-2"><Av c="h-8 w-8 text-[10px]" /><span className="min-w-0"><b className="block truncate text-xs">{name}</b><span className="block text-[10px] text-muted">همین حالا</span></span></div>
          <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-muted">حجم معاملات فولاد امروز بالاتر از میانگین ماه بود.</p>
          <span className="mt-auto w-max rounded-md bg-brand/15 px-1.5 py-0.5 text-[10px] text-brand-light">فولاد</span>
        </div>
        <div className={`${box} flex flex-col p-3`}>
          <span className="mb-2 text-[10px] text-muted">فاکتور خرید</span>
          {[['خریدار', name], ['موبایل', '۰۹۱۲ ••• ۴۵۶۷', 1], ['ایمیل', !f.email ? 'ثبت نشده' : okMail ? f.email : 'نامعتبر', f.email && okMail]].map(([t, v, ltr]) => (
            <div key={t} className="flex min-h-0 flex-1 items-center justify-between gap-2 border-t border-line/60 text-[11px]"><span className="shrink-0 text-muted">{t}</span><span dir={ltr ? 'ltr' : undefined} className={`min-w-0 truncate ${v === 'نامعتبر' ? 'text-down' : v === 'ثبت نشده' ? 'text-muted' : ''}`}>{v}</span></div>
          ))}
        </div>
      </div>
    </Preview>
  )
}

/* ---------- security: the login path and the open sessions ---------- */
export function SecurityPreview({ twofa, devs }) {
  const steps = [['شماره موبایل'], ['کد یک‌بارمصرف'], ...(twofa ? [['کد پیامکی دوم', 1]] : []), ['ورود به حساب', 2]]
  return (
    <Preview hint="ورود به حساب شما این مرحله‌ها را دارد">
      <div className="grid h-full grid-cols-[1.6fr_1fr] gap-3">
        <div className={`${box} flex flex-col justify-between p-4`}>
          <div className="flex items-center justify-between gap-2">
            <b className="text-xs">مسیر ورود</b>
            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors ${twofa ? 'bg-up/15 text-up' : 'bg-amber-400/15 text-amber-400'}`}>{twofa ? 'امنیت بالا' : 'امنیت معمولی'}</span>
          </div>
          <div className="flex items-start">
            <AnimatePresence initial={false} mode="popLayout">{steps.map(([t, k], i) => (
              <motion.div key={t} layout {...pop} className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
                {i > 0 && <i className="absolute right-[calc(-50%+22px)] top-[18px] h-px w-[calc(100%-44px)] bg-line" />}
                <span className={`num grid h-9 w-9 place-items-center rounded-full text-xs font-bold ${k === 2 ? 'bg-up text-white' : k ? 'bg-brand text-white' : 'bg-surface2'}`}>{k === 2 ? <S>{CHECK}</S> : fa(i + 1)}</span>
                <span className="text-[11px] leading-4">{t}</span>
              </motion.div>
            ))}</AnimatePresence>
          </div>
          <p className="text-[11px] leading-5 text-muted">{twofa ? 'حتی اگر کسی کد اول را داشته باشد، بدون کد دوم وارد نمی‌شود.' : 'هر کسی کد یک‌بارمصرف را داشته باشد، وارد می‌شود.'}</p>
        </div>
        <div className={`${box} flex flex-col p-4`}>
          <b className="text-xs"><span className="num">{fa(devs.length)}</span> دستگاه وارد حساب است</b>
          <div className="mt-2 flex min-h-0 flex-1 flex-col justify-center gap-2">
            <AnimatePresence initial={false} mode="popLayout">{devs.map(([t, , , , , me]) => (
              <motion.div key={t} layout {...pop} className="flex items-center gap-2 text-[11px]"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2"><DeviceLogo name={t} size={16} /></span><span dir="ltr" style={{ fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif' }} className="min-w-0 flex-1 truncate text-right">{t}</span>{me && <i className="h-2 w-2 shrink-0 rounded-full bg-up" />}</motion.div>
            ))}</AnimatePresence>
          </div>
        </div>
      </div>
    </Preview>
  )
}
