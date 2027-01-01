import { AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { PLAN_DAYS, PLAN_KEYS, PLAN_NAMES, setPlan, setPlanDays, useSession } from '../data/session'
import { demoMarket } from '../data/demo'
import Floating from './Floating'
import Segment from './Segment'
import GL from './glyphs'
import { toast } from './Toast'

// TEMPORARY: lets the owner preview the app in its different states. To remove it, delete this file and its two lines
// in App.jsx, then delete data/demo.js and use Date.now() in Home.jsx's marketNow.
const STATES = [[PLAN_DAYS, 'عادی'], [5, '۵ روز'], [1, 'روز آخر'], [0, 'تمام‌شده']]
const MARKET = [['real', 'واقعی'], ['open', 'باز'], ['closed', 'بسته'], ['weekend', 'آخر هفته'], ['holiday', 'تعطیل رسمی']]
const Part = ({ t, children }) => <section className="border-t border-line py-2.5 first:border-0 first:pt-0 last:pb-0"><h4 className="mb-1.5 text-[11px] text-muted">{t}</h4>{children}</section>

export default function DemoSwitch({ dark, setDark, online }) {
  const sess = useSession(), [open, setOpen] = useState(false), [market, setMarket] = demoMarket.use()
  const signIn = (guest) => { try { localStorage.setItem('auth', guest ? 'guest' : '1') } catch {} window.dispatchEvent(new Event('session')) }
  const resetDaily = () => { try { Object.keys(localStorage).filter((k) => k.startsWith('use:')).forEach((k) => localStorage.removeItem(k)) } catch {} toast('سقف‌های روزانه از نو شروع شد') }
  const resetAll = () => { setMarket('real'); setPlan('gold'); signIn(false); setDark(true); window.dispatchEvent(new Event('online')); toast('حالت‌های آزمایشی به پیش‌فرض برگشت') }
  const b = (on) => `h-8 whitespace-nowrap rounded-lg border px-2 text-[11px] transition-colors ${on ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`
  const pick = (items, on, run, cols) => <div className={`grid gap-1.5 ${cols}`}>{items.map(([k, t]) => <button key={k} aria-pressed={on(k)} onClick={() => run(k)} className={b(on(k))}>{t}</button>)}</div>
  return (
    <div dir="rtl" className="fixed left-0 top-1/2 z-40 -translate-y-1/2">
      <button onClick={() => setOpen(!open)} aria-label="تنظیمات نمایش آزمایشی" aria-expanded={open}
        className={`grid h-11 w-[18px] place-items-center rounded-r-xl border border-r border-l-0 border-line bg-surface2 text-ink transition-opacity hover:opacity-100 focus-visible:opacity-100 ${open ? 'opacity-100' : 'opacity-40'}`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL.settings} /></svg>
      </button>
      <AnimatePresence>{open && (
        <Floating onClose={() => setOpen(false)} className="scroll-y ml-4 max-h-[calc(100vh-16px)] w-80 rounded-2xl border border-line bg-surface p-3.5 shadow-2xl">
          <div className="mb-3 flex items-baseline justify-between"><b className="text-sm">حالت‌های آزمایشی</b><span className="text-[11px] text-muted">بعداً حذف می‌شود</span></div>
          <Part t="کاربر"><div className="flex gap-1.5">
            <Segment full big={false} className="flex-1" value={sess.guest ? 'g' : 'u'} onChange={(k) => signIn(k === 'g')} items={[['u', 'واردشده'], ['g', 'مهمان']]} />
            <button onClick={() => { setOpen(false); window.dispatchEvent(new Event('logout')) }} className={b(false)}>صفحه ورود</button></div></Part>
          {!sess.guest && <Part t="اشتراک">
            {pick(PLAN_KEYS.map((k) => [k, PLAN_NAMES[k]]), (k) => sess.plan === k, setPlan, 'grid-cols-3')}
            <h4 className="mb-1.5 mt-2.5 text-[11px] text-muted">روزهای مانده</h4>
            {pick(STATES, (n) => (n ? sess.plan !== 'free' && sess.days === n : !!sess.ended), setPlanDays, 'grid-cols-4')}
          </Part>}
          <Part t="وضعیت بازار">{pick(MARKET, (k) => market === k, setMarket, 'grid-cols-3')}</Part>
          <Part t="اینترنت"><Segment full big={false} value={online} onChange={(v) => window.dispatchEvent(new Event(v ? 'online' : 'offline'))} items={[[true, 'وصل'], [false, 'قطع']]} /></Part>
          <Part t="پوسته"><Segment full big={false} value={dark} onChange={setDark} items={[[false, 'روشن'], [true, 'تیره']]} /></Part>
          <Part t="شروع دوباره"><div className="grid grid-cols-2 gap-1.5"><button onClick={resetDaily} className={b(false)}>سقف‌های روزانه</button><button onClick={resetAll} className={b(false)}>همه حالت‌ها</button></div></Part>
        </Floating>)}</AnimatePresence>
    </div>
  )
}
