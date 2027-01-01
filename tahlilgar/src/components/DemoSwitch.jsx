import { AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { PLAN_DAYS, PLAN_KEYS, PLAN_NAMES, setPlan, setPlanDays, useSession } from '../data/session'
import Floating from './Floating'
import GL from './glyphs'

// TEMPORARY: lets the owner preview the app on each plan. To remove it, delete this file and its two lines in App.jsx.
const STATES = [[PLAN_DAYS, 'عادی'], [5, '۵ روز مانده'], [1, 'روز آخر'], [0, 'تمام‌شده']]
export default function DemoSwitch() {
  const sess = useSession(), [open, setOpen] = useState(false)
  if (sess.guest) return null
  const b = (on) => `h-8 whitespace-nowrap rounded-lg border px-2 text-[11px] transition-colors ${on ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`
  return (
    <div dir="rtl" className="fixed left-0 top-1/2 z-40 -translate-y-1/2">
      <button onClick={() => setOpen(!open)} aria-label="تنظیمات نمایش آزمایشی اشتراک" aria-expanded={open}
        className={`grid h-11 w-[18px] place-items-center rounded-r-xl border border-r border-l-0 border-line bg-surface2 text-ink transition-opacity hover:opacity-100 focus-visible:opacity-100 ${open ? 'opacity-100' : 'opacity-40'}`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL.settings} /></svg>
      </button>
      <AnimatePresence>{open && (
        <Floating onClose={() => setOpen(false)} className="w-72 rounded-2xl border border-line bg-surface p-3 shadow-2xl">
          <b className="block text-xs">نمایش با اشتراک</b><span className="mb-2 block text-[11px] leading-5 text-muted">فقط برای آزمایش؛ بعداً حذف می‌شود</span>
          <div className="grid grid-cols-3 gap-1.5">{PLAN_KEYS.map((k) => <button key={k} aria-pressed={sess.plan === k} onClick={() => setPlan(k)} className={b(sess.plan === k)}>{PLAN_NAMES[k]}</button>)}</div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-line pt-2">{STATES.map(([n, t]) => { const on = n ? sess.plan !== 'free' && sess.days === n : !!sess.ended; return <button key={n} aria-pressed={on} onClick={() => setPlanDays(n)} className={b(on)}>{t}</button> })}</div>
        </Floating>)}</AnimatePresence>
    </div>
  )
}
