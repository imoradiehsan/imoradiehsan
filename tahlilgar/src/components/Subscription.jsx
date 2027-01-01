import { useState, useSyncExternalStore } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa } from '../data/market'
import { Modal } from './SitePanel'
import { COMPARE, TIERS } from '../data/compare'
import { toast } from './Toast'
import { useSession } from '../data/session'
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
const DAYS = 74
export const currentPlan = (s) => s.guest || s.plan === 'free' ? null : { k: s.plan, days: DAYS, expires: new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(Date.now() + DAYS * 864e5) }
export const useCurrent = () => currentPlan(useSession())
const price = (pl, per) => { if (pl.no?.includes(per)) return null; const [, , m, o] = PERIODS.find((p) => p[0] === per); const full = pl.monthly * m, off = pl.fixed?.[per] ? Math.round((1 - pl.fixed[per] / full) * 100) : o; if (pl.fixed?.[per]) return { full, off, pay: pl.fixed[per], save: full - pl.fixed[per] }; return { full, off, pay: Math.round(full * (1 - off / 100)), save: full - Math.round(full * (1 - off / 100)) } }
const T = (n) => fa(n) + ' تومان'
const Check = ({ c = 'text-up' }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={`mt-0.5 shrink-0 ${c}`}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>

/* plan under the pointer, shown in the app panel's «اشتراک من» view */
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

function PlanCard({ pl, per, onBuy, i }) {
  const [open, setOpen] = useState(false)
  const CURRENT = useCurrent(), p = price(pl, per), cur = CURRENT?.k === pl.k
  return (
    <motion.div onMouseEnter={() => setHoverPlan(pl.k)} onMouseLeave={() => setHoverPlan(null)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06, y: { type: 'spring', stiffness: 400, damping: 28 } }} whileHover={{ y: -6 }}
      className={`relative flex flex-col overflow-hidden rounded-3xl border bg-surface2/20 transition-[box-shadow,border-color,background-color] duration-200 hover:bg-surface2/40 hover:shadow-[0_18px_40px_-12px_rgba(46,98,255,.45)] ${pl.popular ? 'border-transparent ring-2 ' + pl.ring : 'border-line hover:border-brand/60'}`}>
      {pl.popular && <span className="absolute left-3 top-3 z-10 rounded-full bg-black/30 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">پرطرفدار</span>}
      <div className={`bg-gradient-to-l ${pl.grad} px-5 pb-4 pt-5 text-white`}>
        <div className="text-xs opacity-80">{pl.separate ? 'اشتراک جداگانه' : 'اشتراک'}</div>
        <b className="text-xl font-black">{pl.t}</b>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={per} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: 4 }} transition={{ duration: .15 }}>
            {!p ? <><div className="flex items-baseline gap-1.5"><span className="num text-2xl font-black">{fa(pl.monthly)}</span><span className="text-xs text-muted">تومان</span></div><div className="mt-1 flex h-5 items-center text-[11px] text-muted">این بازه ندارد؛ ماهانه یا سالانه</div></> : <>
            <div className="flex items-baseline gap-1.5"><span className="num text-2xl font-black">{fa(p.pay)}</span><span className="text-xs text-muted">تومان</span></div>
            <div className="mt-1 flex h-5 items-center gap-2 text-[11px]">
              {p.off ? <><span className="num text-muted line-through">{fa(p.full)}</span><span className="num rounded-md bg-down px-1.5 font-bold text-white">٪{fa(p.off)}</span><span className="text-up">سود <b className="num">{fa(p.save)}</b></span></>
                : <span className="text-muted">ماهانه، بدون تخفیف</span>}
            </div></>}
          </motion.div>
        </AnimatePresence>
        <div className="my-4 h-px bg-line" />
        {pl.inherits && <div className="mb-2 flex gap-2 text-xs font-bold"><Check c="text-brand-light" />همه امکانات {pl.inherits}، به‌علاوه:</div>}
        <ul className="space-y-2 text-xs">{[...pl.top, ...(open ? pl.more : [])].map((f) => <li key={f} className="flex gap-2"><Check />{f}</li>)}</ul>
        {pl.more.length > 0 && <button onClick={() => setOpen(!open)} className="mt-2 self-start text-[11px] text-brand-light">{open ? 'کمتر' : `+${fa(pl.more.length)} امکان دیگر`}</button>}
        <div className="flex-1" />
        <motion.button whileTap={{ scale: .97 }} disabled={!p} onClick={() => onBuy(pl)}
          className={`mt-5 h-11 rounded-xl text-sm font-bold transition-colors ${cur ? 'border border-brand/50 bg-brand/10 text-brand-light hover:bg-brand/20' : 'bg-gradient-to-l from-brand-light to-brand-dark text-white shadow-glow'} disabled:opacity-40`}>
          {cur ? 'تمدید اشتراک فعلی' : 'خرید'}
        </motion.button>
      </div>
    </motion.div>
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
          <span className={`relative ${per === k ? 'font-bold text-white' : ''}`}>{t}{off ? <span className="num mr-1 text-[10px] text-up">٪{fa(off)}−</span> : null}</span>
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
  ['warn', 'تکمیل خرید قبلی', 'مبلغ از حسابتان کسر شده ولی اشتراک فعال نشده؟', 'bg-down/10 text-down', <path key="w" d="M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01" />],
  ['gift', 'اشتراک رایگان', 'با دعوت دوستان اشتراک رایگان بگیرید', 'bg-up/10 text-up', <path key="g" d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10 3 7.5 4 9 7 12 7Zm0 0s2-4 4.5-3S15 7 12 7Z" />],
  ['code', 'کد معرف یا تخفیف', 'اگر کد معرف یا تخفیف دارید وارد کنید', 'bg-brand/10 text-brand-light', <path key="c" d="M3 6h18v12H3zM3 10h18M7 15h4" />],
  ['broker', 'اشتراک پیشرو', 'با معامله در کارگزاری پیشرو اشتراک رایگان بگیرید', 'bg-amber-400/10 text-amber-400', <path key="b" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />],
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
          <summary className="flex cursor-pointer list-none items-center justify-between text-muted hover:text-ink group-open:text-ink [&::-webkit-details-marker]:hidden">نمونه محاسبه<svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="text-brand-light transition-transform duration-200 group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg></summary>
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
  ? <span className="mx-auto grid h-5 w-5 place-items-center rounded-full bg-up/15 text-up"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg></span>
  : v === false
    ? <span className="mx-auto grid h-5 w-5 place-items-center rounded-full bg-down/10 text-down/80"><svg strokeLinejoin="round" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg></span>
    : <span className="num">{v}</span>
const TIER_DOT = { free: 'border border-dashed border-muted bg-transparent', adfree: 'bg-gradient-to-br from-[#5E8B3A] to-[#A8D483]', bronze: 'bg-gradient-to-br from-[#8B5E4A] to-[#C08B6F]', silver: 'bg-gradient-to-br from-[#6B7280] to-[#B8BFCC]', gold: 'bg-gradient-to-br from-[#C9922E] to-[#F2C55C]', option: 'bg-gradient-to-br from-[#2E62FF] to-[#5BC0F8]' }
export function CompareTable() {
  const CURRENT = useCurrent()
  const [open, setOpen] = useState(() => new Set([COMPARE[0][0]]))
  const hk = useHoverPlan()
  const cols = 'grid grid-cols-[minmax(0,1.5fr)_repeat(6,minmax(0,1fr))] items-center'
  // hovered plan's column stands out, the others fade back
  const focus = TIERS.some(([k]) => k === hk) ? hk : null
  const colCls = (k) => `transition-[opacity,background-color] duration-200 ${focus ? (k === focus ? 'bg-brand/10 opacity-100' : 'opacity-30') : k === CURRENT?.k ? 'bg-brand/[.06]' : ''}`
  const groups = COMPARE.map(([g, rows]) => [g, rows]).filter(([, r]) => r.length)
  const toggle = (g) => setOpen((o) => { const n = new Set(o); n.has(g) ? n.delete(g) : n.add(g); return n })
  const allOpen = groups.every(([g]) => open.has(g))
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2 px-1"><b className="text-xs text-muted">مقایسه کامل اشتراک‌ها</b>
        <button onClick={() => setOpen(allOpen ? new Set() : new Set(COMPARE.map(([g]) => g)))} className="text-[11px] text-brand-light">{allOpen ? 'بستن همه' : 'باز کردن همه'}</button></div>
      <div className="overflow-clip rounded-2xl border border-line">
        <div className={`${cols} sticky -top-3 z-10 border-b border-line bg-surface shadow-[0_-12px_0_rgb(var(--surface))]`}>
          <span className="px-3 py-2 text-[11px] text-muted">امکان</span>
          {TIERS.map(([k, t]) => (
            <span key={k} className={`flex flex-col items-center gap-1 py-2 text-[11px] ${colCls(k)} ${k === 'option' ? 'border-r border-line/60' : ''}`}>
              <i className={`h-5 w-5 rounded-full ${TIER_DOT[k]}`} /><b>{t}</b>{k === 'option' && <span className="-mt-0.5 text-[10px] text-muted">جداگانه</span>}
            </span>
          ))}
        </div>
        {groups.map(([g, rows]) => {
          const on = open.has(g)
          return (
            <div key={g} className="border-b border-line last:border-0">
              <button onClick={() => toggle(g)} className="flex w-full items-center justify-between bg-surface2/30 px-3 py-2.5 text-right hover:bg-surface2/60">
                <b className="text-xs text-brand-light">{g} <span className="num text-[11px] font-normal text-muted">({fa(rows.length)})</span></b>
                <motion.span animate={{ rotate: on ? 180 : 0 }} className="text-brand-light"><svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m6 9 6 6 6-6" /></svg></motion.span>
              </button>
              <AnimatePresence initial={false}>{on && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ pointerEvents: 'none', height: 0 }} transition={{ duration: .2 }} className="overflow-hidden">
                  {rows.map((r) => (
                    <div key={r[0]} className={`${cols} border-t border-line/60 text-center`}>
                      <span className="px-3 py-2 text-right text-[11px] leading-5">{r[0]}</span>
                      {TIERS.map(([tk], i) => { const v = r[i + 1]; return <span key={tk} className={`grid self-stretch place-items-center px-0.5 py-2 text-[10px] leading-4 ${colCls(tk)} ${tk === 'option' ? 'border-r border-line/60' : ''}`}>{v === undefined ? <span title="جزو اشتراک آپشن نیست؛ از اشتراک اصلی شما می‌آید" className="text-muted/60">—</span> : <Mark v={v} />}</span> })}
                    </div>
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

export default function Subscription() {
  const CURRENT = useCurrent()
  const [per, setPer] = useState('3m'), [buy, setBuy] = useState(null), [extra, setExtra] = useState(null)
  return (
    <div className="scroll-y h-full">
      <div className="w-full space-y-6 px-6 pb-6 pt-2">
        {/* current plan: one slim line */}
        {CURRENT ? <div className="flex items-center gap-3 rounded-2xl border border-[#F2C55C]/25 bg-[#F2C55C]/5 px-4 py-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#C9922E] to-[#F2C55C] text-white"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5Zm0 2h14v2H5z" /></svg></span>
          <span className="min-w-0 flex-1 truncate text-sm">اشتراک <b>طلایی</b> <span className="text-xs text-muted">· تا <span className="num">{CURRENT.expires}</span></span></span>
          <span className="shrink-0 text-xs text-muted"><b className="num text-sm text-ink">{fa(CURRENT.days)}</b> روز مانده</span>
        </div> : <div className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-surface2 text-muted"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5ZM5 20h14" /></svg></span>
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
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">{PLANS.map((pl, i) => <PlanCard key={pl.k} pl={pl} per={per} onBuy={setBuy} i={i} />)}</div>
        <p className="-mt-2 flex items-center justify-center gap-1 text-[11px] text-muted"><svg strokeLinejoin="round" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>قیمت‌ها بدون ۱۰٪ مالیات بر ارزش افزوده است · پرداخت از درگاه امن بانکی</p>

        {/* other options */}
        <div>
          <h3 className="mb-3 font-bold">سایر امکانات</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {EXTRAS.map(([k, t, d, tone, icon]) => (
              <button key={k} onClick={() => setExtra(k)}
                className="group flex items-center gap-3 rounded-2xl border border-line bg-surface2/20 p-4 text-right transition-colors hover:border-brand/40">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{icon}</svg></span>
                <span className="min-w-0 flex-1"><b className="block text-sm">{t}</b><span className="text-xs text-muted">{d}</span></span>
                <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="text-muted transition-transform group-hover:-translate-x-1"><path d="m15 6-6 6 6 6" /></svg>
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
