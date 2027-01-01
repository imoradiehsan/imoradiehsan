import GL from './glyphs'
import PlanDisc from './PlanDisc'
import PlanBackdrop from './PlanBackdrop'
import { useState, useSyncExternalStore } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa } from '../data/market'
import { Modal } from './SitePanel'
import { COMPARE, TIERS } from '../data/compare'
import { toast } from './Toast'
import { useSession, PLAN_GRAD, PLAN_NAMES } from '../data/session'
import EmptyState from './Empty'

const PERIODS = [['1m', '۱ ماهه', 1, 0], ['3m', '۳ ماهه', 3, 10], ['1y', '۱ ساله', 12, 20]]
export const PLANS = [
  { k: 'adfree', t: 'حذف تبلیغات', monthly: 29000, grad: 'from-[#5E8B3A] to-[#A8D483]', ring: 'ring-[#A8D483]/60', fixed: { '1y': 299000 }, no: ['3m'],
    top: ['حذف تبلیغات داخل برنامه'], more: [] },
  { k: 'bronze', t: 'برنزی', monthly: 140000, grad: 'from-[#8B5E4A] to-[#C08B6F]', ring: 'ring-[#C08B6F]/60',
    top: ['مشاهده الگوها، واگرایی‌ها، پولبک‌ها، …', 'قابلیت شخصی‌سازی نقشه بازار', 'شخصی‌سازی هشدار پیام ناظر بازار'],
    more: ['۴ دیده‌بان و ۴ پرتفوی با ظرفیت ۱۰ نماد', '۱۰ هشدار و ۱۰ فیلتر قابل ذخیره', 'پشتیبانی در پیام‌رسان'] },
  { k: 'silver', t: 'نقره‌ای', monthly: 280000, grad: 'from-[#6B7280] to-[#B8BFCC]', ring: 'ring-[#B8BFCC]/60', inherits: 'برنزی',
    top: ['دسترسی کامل به روند بازار', 'تغییر پارامتر اندیکاتورها در فیلتر و استراتژی', 'کسب درآمد از فیلتر و استراتژی'],
    more: ['اجرای استراتژی زنده', 'نمودار ارزش دلاری نماد و کل بورس', 'پشتیبانی آموزشی'] },
  { k: 'gold', t: 'طلایی', monthly: 560000, grad: 'from-[#C9922E] to-[#F2C55C]', ring: 'ring-[#F2C55C]/70', inherits: 'نقره‌ای', popular: true,
    top: ['هشدار با پیامک', 'اجرای فیلتر زنده', 'دسترسی کامل به اطلاعات سهامداران عمده'],
    more: ['فیلتر و استراتژی در تایم‌فریم دقیقه‌ای', 'جزئیات نماد نامحدود', 'پشتیبانی تلفنی'] },
  { k: 'option', t: 'آپشن', monthly: 390000, grad: 'from-[#2E62FF] to-[#5BC0F8]', ring: 'ring-[#5BC0F8]/60', separate: true,
    top: ['دسترسی کامل به بخش آپشن', 'زنجیره و نمودار آپشن', 'پارامترها و استراتژی‌های آپشن'], more: [] },
]
export const REF = 'AAIAWPJ8'
// the signed-in user's plan follows the session: none on the free plan or as a guest
export const currentPlan = (s) => s.guest || s.plan === 'free' ? null : { k: s.plan, days: s.days, expires: new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(Date.now() + s.days * 864e5) }
export const useCurrent = () => currentPlan(useSession())
const price = (pl, per) => { if (pl.no?.includes(per)) return null; const [, , m, o] = PERIODS.find((p) => p[0] === per); const full = pl.monthly * m, off = pl.fixed?.[per] ? Math.round((1 - pl.fixed[per] / full) * 100) : o; if (pl.fixed?.[per]) return { full, off, pay: pl.fixed[per], save: full - pl.fixed[per] }; return { full, off, pay: Math.round(full * (1 - off / 100)), save: full - Math.round(full * (1 - off / 100)) } }
const T = (n) => fa(n) + ' تومان'
const Check = ({ c = 'text-up' }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`mt-0.5 shrink-0 ${c}`}><path d={GL.check} /></svg>

/* plan under the pointer, shown in the app panel's «مقایسه اشتراک‌ها» view */
let hov = null
const hsubs = new Set()
export const setHoverPlan = (k) => { if (hov !== k) { hov = k; hsubs.forEach((f) => f()) } }
export const useHoverPlan = () => useSyncExternalStore((f) => (hsubs.add(f), () => hsubs.delete(f)), () => hov)
// cumulative features: tiers inherit everything below them; separate plans stand alone
export const planFeatures = (k) => {
  const pl = PLANS.find((p) => p.k === k)
  if (pl.separate) return [...pl.top, ...pl.more]
  const tiers = PLANS.filter((p) => !p.separate)
  return tiers.slice(0, tiers.findIndex((p) => p.k === k) + 1).flatMap((p) => [...p.top, ...p.more])
}

const Crown = ({ s }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d={GL['crown-filled']} /></svg>
const PLAN_LINE = { adfree: 'برنامه بدون تبلیغ', bronze: 'الگوها و واگرایی‌ها', silver: 'روند کامل بازار', gold: 'پیامک و فیلتر زنده', option: 'همه ابزارهای آپشن' }

// one plan in its own colour, same look as the current-plan banner.
// The three main plans are tall cards side by side; the two single-purpose ones are slim rows under them
function PlanCard({ pl, per, onBuy, i, slim }) {
  const CURRENT = useCurrent(), p = price(pl, per), cur = CURRENT?.k === pl.k, months = PERIODS.find((x) => x[0] === per)[2]
  const note = !p ? 'فقط ماهانه و سالانه' : months > 1 ? <>ماهی <span className="num">{fa(Math.round(p.pay / months))}</span></> : 'ماهانه'
  const badge = cur ? 'فعال' : pl.popular ? 'پرطرفدار' : null
  const buy = <motion.button whileTap={{ scale: .97 }} onClick={() => onBuy(pl, p ? null : '1m')} aria-label={`${cur ? 'تمدید' : 'خرید'} اشتراک ${pl.t}`}
    className={`h-10 shrink-0 rounded-xl bg-white text-sm font-bold text-[#15171C] transition-colors hover:bg-white/85 ${slim ? 'w-20' : 'mt-4 w-full'}`}>{cur ? 'تمدید' : 'خرید'}</motion.button>
  const cost = (
    <motion.div key={per} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18 }} className={slim ? 'shrink-0 text-left' : 'mt-4'}>
      <div className={`flex items-baseline gap-1 whitespace-nowrap ${slim ? 'justify-end' : ''}`}><b className={`num font-black ${slim ? 'text-lg' : 'text-2xl'}`}>{fa(p ? p.pay : pl.monthly)}</b><span className="text-xs text-white/90">تومان</span></div>
      <div className={`flex h-5 items-center gap-1.5 whitespace-nowrap text-xs text-white/90 ${slim ? 'justify-end' : ''}`}>{!slim && p?.off > 0 && <s className="num text-white/75">{fa(p.full)}</s>}{note}</div>
    </motion.div>
  )
  return (
    <motion.article onMouseEnter={() => setHoverPlan(pl.k)} onMouseLeave={() => setHoverPlan(null)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }}
      className={`relative min-w-0 overflow-hidden rounded-2xl bg-gradient-to-bl text-white ${PLAN_GRAD[pl.k]} ${slim ? 'flex flex-[1_1_390px] items-center gap-3 px-4 py-3' : 'flex-[1_1_184px] p-4'}`}>
      <PlanBackdrop crown={slim ? 84 : 132} crownClass={slim ? '-bottom-6 left-1/2' : '-left-5 top-8'} />
      <div className={`relative flex min-w-0 items-center gap-3 ${slim ? 'flex-1' : ''}`}>
        <PlanDisc k={pl.k} size={40} flat className="relative shrink-0"><Crown s={20} /></PlanDisc>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2"><b className="truncate text-base font-black leading-6">{pl.t}</b>{badge && <span className="shrink-0 rounded-full bg-black/30 px-2.5 py-0.5 text-[11px] font-bold leading-4">{badge}</span>}</div>
          <span className="block truncate text-xs text-white/90">{PLAN_LINE[pl.k]}</span>
        </div>
      </div>
      <div className={`relative ${slim ? 'flex shrink-0 items-center gap-3' : ''}`}>{cost}{buy}</div>
    </motion.article>
  )
}

function Checkout({ plan, per, setPer, close }) {
  const [code, setCode] = useState(''), [applied, setApplied] = useState(0)
  if (!plan) return <Modal side open={false} onClose={close} />
  const p = price(plan, per) || price(plan, '1m'), disc = Math.round(p.pay * applied / 100), tax = Math.round((p.pay - disc) * .1), total = p.pay - disc + tax
  const row = (k, v, cls = '') => <div className="flex items-center justify-between py-1.5 text-sm"><span className="text-muted">{k}</span><b className={`num ${cls}`}>{v}</b></div>
  return (
    <Modal side open={!!plan} onClose={close} title={`خرید اشتراک ${plan.t}`}
      actions={<motion.button whileTap={{ scale: .97 }} onClick={() => { close(); toast(`به درگاه پرداخت منتقل می‌شوید · ${T(total)}`, 'info') }} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-glow">پرداخت {T(total)}</motion.button>}>
      <div className="seg mb-4 !h-10 w-full">{PERIODS.map(([k, t, , off]) => (
        <button key={k} onClick={() => setPer(k)} className="seg-item flex-1 justify-center">
          {per === k && <motion.span layoutId="co-per" className="absolute inset-0 rounded-lg bg-brand shadow-glow" />}
          <span className={`relative ${per === k ? 'font-bold text-white' : ''}`}>{t}{off ? <span className={`num mr-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${per === k ? 'bg-white/25 text-white' : 'bg-up/15 text-up'}`}>٪{fa(off)} تخفیف</span> : null}</span>
        </button>
      ))}</div>
      <div className="divide-y divide-line/60">
        {row('قیمت پایه', T(p.full))}
        {p.off > 0 && row(`تخفیف دوره (٪${fa(p.off)})`, '−' + T(p.save), 'text-up')}
        {applied > 0 && row(`کد تخفیف (٪${fa(applied)})`, '−' + T(disc), 'text-up')}
        {row('مالیات بر ارزش افزوده (٪۱۰)', T(tax))}
        {row('مبلغ قابل پرداخت', T(total), 'text-lg')}
      </div>
      <div className="mt-4 flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="کد معرف یا تخفیف" className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand/60" />
        <button onClick={() => { if (code.trim().length >= 4) { setApplied(15); toast('کد تخفیف ۱۵٪ اعمال شد') } else toast('کد وارد شده معتبر نیست', 'error') }} className="btn !h-10">اعمال</button>
      </div>
    </Modal>
  )
}

const EXTRAS = [
  ['warn', 'تکمیل خرید قبلی', 'مبلغ از حسابتان کسر شده ولی اشتراک فعال نشده؟', 'bg-down/10 text-down', <path key="w" d={GL.warning} />],
  ['gift', 'اشتراک رایگان', 'با دعوت دوستان اشتراک رایگان بگیرید', 'bg-up/10 text-up', <path key="g" d={GL.gift} />],
  ['code', 'کد معرف یا تخفیف', 'اگر کد معرف یا تخفیف دارید وارد کنید', 'bg-brand/10 text-brand-light', <path key="c" d={GL.card} />],
  ['broker', 'اشتراک پیشرو', 'با معامله در کارگزاری پیشرو اشتراک رایگان بگیرید', 'bg-amber-400/10 text-amber-400', <path key="b" d={GL['bar-chart']} />],
]

function Extras({ k, close }) {
  const [v, setV] = useState(''), [copied, setCopied] = useState(false), [info, setInfo] = useState(false)
  const primary = 'h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white shadow-glow disabled:opacity-40 disabled:shadow-none'
  const ghost = 'h-11 flex-1 rounded-xl border border-line text-sm hover:bg-surface2'
  const field = 'h-11 w-full rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none placeholder:text-muted focus:border-brand/60'
  const copy = async () => { try { await navigator.clipboard.writeText(REF); setCopied(true); setTimeout(() => setCopied(false), 1800); toast('کد معرف کپی شد') } catch { toast('کپی نشد؛ کد را دستی انتخاب کنید', 'warn') } }
  const nid = v.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '')
  const M = {
    warn: { t: 'تکمیل خرید قبلی', body: <div className="space-y-3 text-sm leading-7">
        <p>این گزینه فقط زمانی کاربرد دارد که مبلغ از حساب شما کسر شده ولی اشتراکتان هنوز فعال نشده است. آیا از کسر مبلغ از حسابتان اطمینان دارید؟</p>
        <p className="rounded-xl bg-surface2/50 p-3 text-xs text-muted">اگر پیام «خرید قبلی وجود ندارد» را دیدید، حداکثر تا ۷۲ ساعت دیگر مبلغ کسرشده به حسابتان بازگردانده می‌شود.</p></div>,
      act: <><button onClick={close} className={ghost}>خیر</button><button onClick={() => { close(); toast('در حال بررسی تراکنش… نتیجه را اعلان می‌کنیم', 'info') }} className={primary}>بله، بررسی کن</button></> },
    gift: { t: 'اشتراک رایگان با دعوت دوستان', body: <div className="space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-2">
          {[['دوست شما', '۳۰٪', 'تخفیف در اولین خرید', 'text-up bg-up/10'], ['شما', '۱۰٪', 'روزهای خرید او، رایگان', 'text-brand-light bg-brand/10']].map(([w, n, d, c]) => (
            <div key={w} className="rounded-2xl border border-line p-3 text-center">
              <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${c}`}>{w}</span>
              <b className="num mt-1.5 block text-2xl font-black">{n}</b>
              <span className="text-[11px] text-muted">{d}</span>
            </div>))}
        </div>
        <div className="rounded-2xl bg-surface2/40 p-3">
          <span className="text-[11px] text-muted">کد معرف شما</span>
          <div className="mt-1.5 flex items-center gap-2">
            <b className="flex-1 rounded-xl border border-dashed border-brand/40 bg-surface py-2.5 text-center font-mono text-xl font-black tracking-[.3em]" dir="ltr">{REF}</b>
            <button onClick={copy} className={`h-11 shrink-0 rounded-xl px-4 text-xs font-bold transition-colors ${copied ? 'bg-up/15 text-up' : 'border border-line hover:bg-surface2'}`}>{copied ? 'کپی شد ✓' : 'کپی'}</button>
          </div>
          <span className="mt-2 block text-[11px] text-muted">هر دوست فقط یک بار می‌تواند از این تخفیف استفاده کند.</span>
        </div>
        <ol className="space-y-2.5">
          {['کد را برای دوستتان بفرستید', 'دوستتان هنگام خرید کد را وارد می‌کند', 'روزهای رایگان خودکار به اشتراک شما اضافه می‌شود'].map((t, i) => (
            <li key={t} className="flex items-center gap-3 text-xs"><span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/15 text-[11px] font-bold text-brand-light">{fa(i + 1)}</span>{t}</li>))}
        </ol>
        <details className="group rounded-xl border border-line px-3 py-2 text-xs">
          <summary className="flex cursor-pointer list-none items-center justify-between text-muted hover:text-ink group-open:text-ink [&::-webkit-details-marker]:hidden">نمونه محاسبه<svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-brand-light transition-transform duration-200 group-open:rotate-180"><path d={GL['chevron-down']} /></svg></summary>
          <p className="mt-2 leading-6 text-muted">دوستتان ۳ ماه نقره‌ای می‌خرد، پس شما ۹ روز نقره‌ای می‌گیرید. اگر اشتراک شما برنزی باشد، این مدت به ۱۸ روز برنزی تبدیل می‌شود.</p>
        </details></div>,
      act: <button onClick={() => { navigator.share ? navigator.share({ text: `با کد ${REF} در تحلیل‌گر بورس ۳۰٪ تخفیف بگیر` }).catch(() => {}) : copy() }} className={primary}>ارسال کد برای دوستان</button> },
    code: { t: 'کد معرف یا تخفیف', body: <div className="space-y-2"><label className="text-sm text-muted">کد معرف یا تخفیف خود را وارد کنید</label>
        <input autoFocus value={v} onChange={(e) => setV(e.target.value.toUpperCase())} placeholder="مثلاً AAIAWPJ8" dir="ltr" className={field + ' text-center font-mono tracking-widest'} /></div>,
      act: <button disabled={v.trim().length < 4} onClick={() => { close(); toast('کد ثبت شد و در خرید بعدی اعمال می‌شود') }} className={primary}>ثبت</button> },
    broker: { t: 'اشتراک پیشرو', body: <div className="space-y-4 text-sm leading-7">
        <div className="flex items-center gap-3 rounded-2xl bg-surface2/40 p-4">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#0F9D58]/15 text-[#0F9D58]"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h18v4H3zm6 6h12v4H9zm6 6h6v4h-6z" /></svg></span>
          <div><b className="block">کارگزاری پیشرو</b><span className="text-xs text-muted">اندیشه و بینش پیشرو</span></div>
          <button onClick={() => setInfo(!info)} className="btn mr-auto">{info ? 'بستن' : 'آشنایی با طرح'}</button>
        </div>
        {info && <ul className="space-y-1.5 rounded-xl border border-line p-3 text-xs leading-6 text-muted"><li>• با ثبت‌نام در کارگزاری پیشرو، یک ماه اشتراک طلایی رایگان می‌گیرید.</li><li>• ثبت‌نام آنلاین است و حدود ۱۰ دقیقه طول می‌کشد.</li><li>• بعد از تأیید حساب، کد ملی را همین‌جا وارد کنید تا اشتراک فعال شود.</li></ul>}
        <p className="rounded-xl bg-brand/10 p-3 text-xs text-brand-light">برای فعال‌سازی، بعد از تکمیل ثبت‌نام در کارگزاری، کد ملی خود را وارد کنید و ثبت را بزنید.</p>
        <div><label className="mb-1.5 block text-xs font-bold">کد ملی</label>
          <input value={v} onChange={(e) => setV(e.target.value)} inputMode="numeric" maxLength={10} placeholder="۱۰ رقم" dir="ltr" className={field + ' num text-center tracking-widest'} />
          {v && nid.length !== 10 && <span className="mt-1 block text-[11px] text-down">کد ملی باید ۱۰ رقم باشد</span>}</div>
        <button onClick={() => toast('به سایت ثبت‌نام کارگزاری منتقل می‌شوید', 'info')} className="w-full rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-right text-xs text-amber-400">عضو کارگزاری پیشرو نیستید؟ از اینجا ثبت‌نام کنید</button></div>,
      act: <button disabled={nid.length !== 10} onClick={() => { close(); toast('درخواست فعال‌سازی ثبت شد') }} className={primary}>ثبت</button> },
  }
  const m = k && M[k]
  return <Modal side open={!!m} onClose={close} title={m?.t} actions={m?.act}>{m?.body}</Modal>
}

/* full plan comparison: sticky tier header, collapsible categories */
const Mark = ({ v }) => v === true
  ? <span className="mx-auto grid h-5 w-5 place-items-center rounded-full bg-up/15 text-up"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d={GL.check} /></svg></span>
  : v === false
    ? <span className="mx-auto grid h-5 w-5 place-items-center rounded-full bg-down/10 text-down/80"><svg strokeLinejoin="round" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d={GL.close} /></svg></span>
    : v === 'نامحدود'
      ? <span role="img" aria-label="نامحدود" title="نامحدود" className="mx-auto grid h-5 place-items-center text-up"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={GL.infinity} /></svg></span>
      : <span className="num">{v}</span>
let cOpen = new Set([COMPARE[0][0]]); const cSubs = new Set()
const setCOpen = (f) => { cOpen = typeof f === 'function' ? f(cOpen) : f; cSubs.forEach((x) => x()) }
const useCOpen = () => useSyncExternalStore((f) => (cSubs.add(f), () => cSubs.delete(f)), () => cOpen)
export function CompareToggle() {
  const open = useCOpen(), all = COMPARE.every(([g]) => open.has(g))
  return <button onClick={() => setCOpen(all ? new Set() : new Set(COMPARE.map(([g]) => g)))} className="h-9 shrink-0 rounded-lg px-3 text-xs text-brand-light hover:bg-surface2">{all ? 'بستن همه' : 'باز کردن همه'}</button>
}
export function CompareTable() {
  const CURRENT = useCurrent()
  const open = useCOpen(), setOpen = setCOpen
  const hk = useHoverPlan()
  // plan columns grow with the panel: 36px at the narrowest, about a tenth of the width each when it is wide
  const cols = 'grid grid-cols-[minmax(0,1.6fr)_repeat(6,minmax(36px,.4fr))] items-center gap-x-0 px-3'
  const SHORT = { adfree: 'بی‌تبلیغ' }
  // hovered plan's column stands out, the others fade back
  const focus = TIERS.some(([k]) => k === hk) ? hk : null
  const colCls = (k) => `transition-[opacity,background-color] duration-200 ${focus ? (k === focus ? 'bg-brand/10 opacity-100' : 'opacity-30') : k === CURRENT?.k ? 'bg-brand/[.06]' : ''}`
  const groups = COMPARE.map(([g, rows]) => [g, rows]).filter(([, r]) => r.length)
  const toggle = (g) => setOpen((o) => { const n = new Set(o); n.has(g) ? n.delete(g) : n.add(g); return n })
    return (
    <section className="-mx-3">
      <div>
        <div className={`${cols} sticky top-0 z-10 border-b border-line bg-surface2`}>
                    <span />{TIERS.map(([k, t]) => (
            <span key={k} onMouseEnter={() => setHoverPlan(k)} onMouseLeave={() => setHoverPlan(null)} className={`flex flex-col items-center gap-1 whitespace-nowrap py-2 text-[9px] transition-[opacity,background-color] duration-200 ${focus ? (k === focus ? 'bg-brand/10' : 'opacity-30') : ''} ${k === 'option' ? 'border-r border-line/60' : ''}`}>
              <PlanDisc k={k} flat /><b className={k === CURRENT?.k ? 'text-brand-light' : ''}>{SHORT[k] || t}</b>
            </span>
          ))}
        </div>
        {groups.map(([g, rows]) => {
          const on = open.has(g)
          return (
            <div key={g} className="border-b border-line last:border-0">
              <button onClick={() => toggle(g)} className="group/g flex w-full items-center justify-between px-4 py-2.5 text-right">
                <b className="text-xs text-brand-light transition-colors group-hover/g:text-ink">{g} <span className="num text-[11px] font-normal text-muted">({fa(rows.length)})</span></b>
                <motion.span animate={{ rotate: on ? 180 : 0 }} className="grid h-6 w-6 place-items-center rounded-full text-brand-light transition-colors group-hover/g:bg-brand/15"><svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={GL['chevron-down']} /></svg></motion.span>
              </button>
              <AnimatePresence initial={false}>{on && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ pointerEvents: 'none', height: 0 }} transition={{ duration: .2 }} className="overflow-hidden">
                  {rows.map((r) => (
                    <div key={r[0]} className="border-t border-line/40">
                      <div className={`${cols} text-center`}><span className="py-2 pl-2 pr-1 text-right text-[11px] leading-4 text-muted">{r[0]}</span>
                      {TIERS.map(([tk], i) => { const v = r[i + 1]; return <span key={tk} onMouseEnter={() => setHoverPlan(tk)} onMouseLeave={() => setHoverPlan(null)} className={`grid self-stretch place-items-center px-0.5 py-2 text-[10px] leading-4 ${colCls(tk)} ${tk === 'option' ? 'border-r border-line/60' : ''}`}>{v === undefined ? <span title="جزو اشتراک آپشن نیست؛ از اشتراک اصلی شما می‌آید" className="text-muted/60">—</span> : <Mark v={v} />}</span> })}
                    </div></div>
                  ))}
                </motion.div>
              )}</AnimatePresence>
            </div>
          )
        })}
        {!groups.length && <EmptyState t="امکانی پیدا نشد" d="عبارت دیگری را جستجو کنید" />}
      </div>
    </section>
  )
}

// current plan: woven line pattern and a large crown in the plan's colour, with the days left as a bar (of a 3-month period)
function PlanBanner({ c }) {
  const total = Math.max(90, c.days), left = Math.round(c.days / total * 100)
  return (
    <div className={`plan-banner relative overflow-hidden rounded-2xl bg-gradient-to-bl ${PLAN_GRAD[c.k]} px-5 py-4 text-white`}>
      <PlanBackdrop />
      <div className="relative flex items-center gap-3.5">
        <PlanDisc k={c.k} size={44} flat className="relative shrink-0"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={GL['crown-filled']} /></svg></PlanDisc>
        <div className="min-w-0 flex-1">
          <b className="block truncate text-base font-black">اشتراک {PLAN_NAMES[c.k]}</b>
          <span className="block truncate text-xs text-white/90">فعال تا <span className="num">{c.expires}</span></span>
        </div>
        <span className="shrink-0 text-left text-xs text-white/90"><b className="num block text-2xl font-black leading-7 text-white">{fa(c.days)}</b>روز مانده</span>
      </div>
      <div className="relative mt-3.5 h-1.5 overflow-hidden rounded-full bg-black/25" role="progressbar" aria-label="روزهای باقی‌مانده اشتراک" aria-valuenow={left} aria-valuemin={0} aria-valuemax={100}><i className="mr-auto block h-full rounded-full bg-white" style={{ width: `${left}%` }} /></div>
    </div>
  )
}

export default function Subscription() {
  const CURRENT = useCurrent()
  const [per, setPer] = useState('3m'), [buy, setBuy] = useState(null), [extra, setExtra] = useState(null)
  return (
    <div className="scroll-y h-full">
      <div className="w-full space-y-4 px-6 pb-6 pt-2">
        {/* current plan: one slim line */}
        {CURRENT ? <PlanBanner c={CURRENT} /> : <div className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-surface2 text-muted"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL.crown} /></svg></span>
          <span className="min-w-0 flex-1 text-sm">اشتراک فعالی ندارید <span className="text-xs text-muted">· یکی از پلن‌های زیر را انتخاب کنید</span></span>
        </div>}

        {/* billing period */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black">انتخاب پلن</h2>
          <div className="seg !h-10">{PERIODS.map(([k, t, , off]) => (
            <button key={k} onClick={() => setPer(k)} className="seg-item !px-4">
              {per === k && <motion.span layoutId="sub-per" className="absolute inset-0 rounded-lg bg-brand shadow-glow" />}
              <span className={`relative flex items-center gap-1.5 ${per === k ? 'font-bold text-white' : ''}`}>{t}{off ? <span className={`num rounded-md px-1.5 text-[10px] font-bold ${per === k ? 'bg-white/20 text-white' : 'bg-up/15 text-up'}`}>٪{fa(off)} تخفیف</span> : null}</span>
            </button>
          ))}</div>
        </div>

        {/* plans */}
        <div className="space-y-3">
          {[['bronze', 'silver', 'gold'], ['option', 'adfree']].map((ks, g) => (
            <div key={g} className="flex flex-wrap gap-3">
              {ks.map((k, i) => <PlanCard key={k} pl={PLANS.find((x) => x.k === k)} per={per} slim={!!g} i={g * 3 + i} onBuy={(pl, p) => { if (p) setPer(p); setBuy(pl) }} />)}
            </div>))}
        </div>
        <p className="flex items-center justify-center gap-1 text-[11px] text-muted"><svg strokeLinejoin="round" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={GL.info} /></svg>قیمت‌ها بدون ۱۰٪ مالیات بر ارزش افزوده است · پرداخت از درگاه امن بانکی</p>

        {/* other options */}
        <div>
          <h3 className="mb-2 text-sm font-bold">سایر امکانات</h3>
          <div className="grid gap-2 md:grid-cols-2">
            {EXTRAS.map(([k, t, d, tone, icon]) => (
              <button key={k} onClick={() => setExtra(k)}
                className="group flex items-center gap-3 rounded-2xl border border-line bg-surface2/20 px-3 py-2.5 text-right transition-colors hover:border-brand/40">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{icon}</svg></span>
                <span className="min-w-0 flex-1"><b className="block text-sm">{t}</b><span className="text-xs text-muted">{d}</span></span>
                <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-muted transition-transform group-hover:-translate-x-1"><path d={GL['chevron-left']} /></svg>
              </button>
            ))}
          </div>
        </div>
      </div>
      <Extras key={extra} k={extra} close={() => setExtra(null)} />
      <Checkout plan={buy} per={per} setPer={setPer} close={() => setBuy(null)} />
    </div>
  )
}
