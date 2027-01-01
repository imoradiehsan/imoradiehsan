import { motion } from 'framer-motion'
import { useSession, NEED_AUTH, NEED_PLAN } from '../data/session'

const Lock = ({ s = 28 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="3" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5" /></svg>
const Crown = ({ s = 28 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8l4 3.5L12 5l4.5 6.5 4-3.5-2 10.5h-13z" /><path d="M6 21h12" /></svg>

// full-height card shown instead of a page the user may not open
export function GateCard({ kind, name, compact }) {
  const guest = kind === 'auth'
  return (
    <div className={`grid h-full place-items-center p-6 text-center ${compact ? '' : 'min-h-[320px]'}`}>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-sm">
        <span className={`mx-auto grid h-16 w-16 place-items-center rounded-3xl ${guest ? 'bg-brand/10 text-brand-light' : 'bg-amber-400/15 text-amber-400'}`}>{guest ? <Lock /> : <Crown />}</span>
        <h3 className="mt-4 text-lg font-extrabold">{guest ? 'برای ادامه وارد شوید' : 'مخصوص اشتراک‌های ویژه'}</h3>
        <p className="mt-2 text-sm leading-7 text-muted">{guest ? `${name ? `«${name}» ` : 'این بخش '}به حساب کاربری نیاز دارد. ورود فقط با شماره موبایل و چند ثانیه طول می‌کشد.` : `${name ? `«${name}» ` : 'این امکان '}در اشتراک فعلی شما فعال نیست. با خرید اشتراک نقره‌ای یا طلایی به آن دسترسی پیدا کنید.`}</p>
        <button onClick={() => window.dispatchEvent(new CustomEvent(guest ? 'logout' : 'open-feature', { detail: 'sub' }))} className="mt-5 h-11 w-full rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">{guest ? 'ورود / ثبت‌نام' : 'مشاهده اشتراک‌ها'}</button>
      </motion.div>
    </div>
  )
}

// wraps a page: guest → sign-in card, free plan → upgrade card
export default function Gate({ k, name, children, compact }) {
  const s = useSession()
  if (s.guest && NEED_AUTH.has(k)) return <GateCard kind="auth" name={name} compact={compact} />
  if (!s.guest && s.plan === 'free' && NEED_PLAN.has(k)) return <GateCard kind="plan" name={name} compact={compact} />
  return children
}
