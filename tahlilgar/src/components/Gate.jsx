import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Modal } from './SitePanel'
import { useSession, NEED_AUTH, NEED_PLAN } from '../data/session'

const Lock = ({ s = 28 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="3" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5" /></svg>
const Crown = ({ s = 28 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8l4 3.5L12 5l4.5 6.5 4-3.5-2 10.5h-13z" /><path d="M6 21h12" /></svg>

// full-height card shown instead of a page the user may not open
export function GateCard({ kind, name, compact, noCta, plans }) {
  const guest = kind === 'auth'
  return (
    <div className={`grid h-full place-items-center p-6 text-center ${compact ? '' : 'min-h-[320px]'}`}>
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
  if (s.guest && NEED_AUTH.has(k)) return <GateCard kind="auth" name={name} compact={compact} />
  if (!s.guest && s.plan === 'free' && NEED_PLAN.has(k)) return <GateCard kind="plan" name={name} compact={compact} noCta={k in FEAT} plans={FEAT[k]?.plans.join(' یا ')} />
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
  alert: {
    tag: 'هشدار هوشمند', title: 'بازار را لحظه‌به‌لحظه نپایید؛', accent: 'ما خبرتان می‌کنیم',
    d: 'برای هر نماد شرط بسازید؛ از بین رفتن صف، عبور قیمت از یک عدد یا حجم مشکوک. همان لحظه اعلان یا پیامک می‌گیرید.',
    pts: ['هشدار قیمت، صف و حجم', 'اعلان داخل برنامه و پیامک', 'بدون محدودیت در تعداد نماد'],
    plans: ['طلایی'],
    demo: { head: 'هشدارهای امروز', rows: [['فولاد', 'قیمت از ۶٬۵۰۰ گذشت'], ['خودرو', 'صف خرید از بین رفت'], ['شپنا', 'حجم ۳ برابر میانگین']] },
  },
}
export function FeatureLanding({ k, name }) {
  const f = FEAT[k]
  if (!f) return <GateCard kind="plan" name={name} />
  const fade = (d) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: .45, ease: [.2, .8, .2, 1] } })
  const go = () => window.dispatchEvent(new CustomEvent('open-feature', { detail: 'sub' }))
  return (
    <div className="relative h-full overflow-hidden">
      <motion.div aria-hidden className="pointer-events-none absolute -left-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand/15 blur-3xl" animate={{ x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[24rem] w-[24rem] rounded-full bg-amber-400/10 blur-3xl" animate={{ x: [0, -30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
      <div className="relative grid h-full items-center gap-10 px-8 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.span {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-500 dark:text-amber-400"><Crown s={14} />{f.tag} · مخصوص اشتراک {f.plans.join(' و ')}</motion.span>
          <motion.h2 {...fade(.08)} className="mt-5 text-[clamp(26px,3vw,38px)] font-black leading-[1.35]">{f.title}<br /><span className="bg-gradient-to-l from-brand-light to-up bg-clip-text text-transparent">{f.accent}</span></motion.h2>
          <motion.p {...fade(.16)} className="mt-4 max-w-lg text-sm leading-8 text-muted">{f.d}</motion.p>
          <motion.ul {...fade(.22)} className="mt-5 space-y-2.5">
            {f.pts.map((t) => <li key={t} className="flex items-center gap-2.5 text-sm"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-up/15 text-up"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></span>{t}</li>)}
          </motion.ul>
          <motion.div {...fade(.3)} className="mt-7 flex flex-wrap items-center gap-3">
            <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: .97 }} onClick={go} className="group inline-flex h-12 items-center gap-2 rounded-2xl bg-gradient-to-l from-brand-light to-brand-dark px-7 font-bold text-white shadow-glow">
              مشاهده اشتراک‌ها
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-translate-x-1"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            </motion.button>
            <span className="text-xs text-muted">۵ روز استفاده رایگان</span>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .2, duration: .6 }} className="relative hidden lg:block">
          <div className="rounded-3xl border border-line bg-surface2/50 p-5 shadow-2xl backdrop-blur">
            <div className="mb-3 flex items-center justify-between"><b className="text-sm">{f.demo.head}</b><span className="flex items-center gap-1.5 text-[11px] text-up"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-up opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-up" /></span>زنده</span></div>
            {f.demo.curve && <svg viewBox="0 0 320 90" preserveAspectRatio="none" className="mb-3 h-24 w-full overflow-visible">
              <motion.path d="M0 80 L40 72 L80 76 L120 58 L160 62 L200 40 L240 44 L280 20 L320 12" fill="none" stroke="rgb(var(--up))" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .5, duration: 1.6, repeat: Infinity, repeatDelay: 2.4 }} />
            </svg>}
            <div className="divide-y divide-line/70">
              {f.demo.rows.map(([a, b], i) => <motion.div key={a} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .5 + i * .15 }} className="flex items-center justify-between gap-3 py-2.5 text-xs"><span className="text-muted">{a}</span><b className="num">{b}</b></motion.div>)}
            </div>
            {f.demo.out && <div className="mt-3 border-t border-line pt-3"><div className="mb-2 text-[11px] text-muted">نمادهای پیدا شده</div><div className="flex flex-wrap gap-1.5">
              {f.demo.out.map((s, i) => <motion.span key={s} initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 + i * .12 }} className="rounded-lg bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand-light">{s}</motion.span>)}</div></div>}
          </div>
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <motion.span animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} className="grid h-14 w-14 place-items-center rounded-2xl border border-amber-400/40 bg-surface text-amber-400 shadow-2xl"><Lock s={24} /></motion.span>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

// one dialog for every in-page action that needs a paid plan
const S16 = (d) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
const PERKS = [
  [S16(<path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />), 'همه ابزارهای تحلیل', 'پولبک، واگرایی، الگوها و حمایت و مقاومت'],
  [S16(<path d="M6 9a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4" />), 'هشدار لحظه‌ای', 'قیمت، صف و حجم، بدون نیاز به چک کردن بازار'],
  [S16(<path d="M4 5h16l-6 7v6l-4 2v-8z" />), 'فیلتر و استراتژی', 'ساخت، اجرا و اعتبارسنجی روی داده‌ی گذشته'],
]
// the three features orbiting the crown
const ORBIT = [PERKS[0][0], PERKS[1][0], PERKS[2][0]]
export function PlanDialog() {
  const [ask, setAsk] = useState(null)
  useEffect(() => { const f = (e) => setAsk(e.detail); window.addEventListener('need-plan', f); return () => window.removeEventListener('need-plan', f) }, [])
  const go = () => { setAsk(null); window.dispatchEvent(new CustomEvent('open-feature', { detail: 'sub' })) }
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
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>{ask.name}</span>
          <h3 className="mt-3 text-lg font-black leading-7 text-ink">این امکان در اشتراک {ask.plans} است</h3>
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
          شروع ۵ روز رایگان
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m14 6-6 6 6 6" /></svg>
        </motion.button>
        <p className="mt-3 text-center text-xs text-muted">
          سپس از <b className="num text-ink">۱۴۰٬۰۰۰</b> تومان در ماه<span className="mx-2 text-line">|</span><button onClick={go} className="font-bold text-brand-light hover:underline">مقایسه اشتراک‌ها</button>
        </p>
      </div>}
    </Modal>
  )
}
