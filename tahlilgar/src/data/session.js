import { useEffect, useState } from 'react'
import { toast } from '../components/Toast'
export const PLAN_DAYS = 74   // demo: days left on a bought plan
export const RENEW_DAYS = 7  // from this many days left, the header offers to renew
// who is using the app: guest (not signed in) and which plan. Kept in localStorage, broadcast with a 'session' event.
const read = () => { try { return { guest: localStorage.getItem('auth') === 'guest', plan: localStorage.getItem('plan') || 'gold', days: +(localStorage.getItem('planDays') || PLAN_DAYS), ended: localStorage.getItem('planEnded') } } catch { return { guest: false, plan: 'gold', days: PLAN_DAYS, ended: null } } }
export const session = () => read()
export const setPlan = (p) => { try { localStorage.setItem('plan', p); localStorage.removeItem('planDays'); localStorage.removeItem('planEnded'); if (p === 'free') localStorage.removeItem('optUntil') } catch {} window.dispatchEvent(new Event('session')) }
// demo: put the current plan at N days left; 0 ends it (the user drops to the free plan but is offered to renew)
export const setPlanDays = (n) => { const s = read(), k = s.ended || (s.plan === 'free' ? 'gold' : s.plan); setPlan(n ? k : 'free'); try { n ? localStorage.setItem('planDays', n) : localStorage.setItem('planEnded', k) } catch {} window.dispatchEvent(new Event('session')) }
export function useSession() {
  const [s, set] = useState(read)
  useEffect(() => { const f = () => set(read()); window.addEventListener('session', f); window.addEventListener('storage', f); return () => { window.removeEventListener('session', f); window.removeEventListener('storage', f) } }, [])
  return s
}
// pages a guest cannot open, and pages that need a paid plan
export const NEED_AUTH = new Set(['watch', 'port', 'alert', 'filter', 'strategy', 'social', 'settings', 'inbox', 'credit', 'sub', 'support', 'profile', 'option', 'trend', 't:sr', 't:pullback', 't:patterns', 't:diverge', 't:growth', 't:holders'])
// pages a plan does not include → the plans that do (per the plan comparison table).
// filter writing, strategies and alerts are in every plan with limits; the ready-made filters need bronze or higher
const BSG = 'برنزی، نقره‌ای یا طلایی'
export const NEED_PLAN = { 't:sr': BSG, 't:pullback': BSG, 't:patterns': BSG, 't:diverge': BSG, 't:growth': BSG, 't:holders': BSG, trend: BSG }

// plans in order; the stored plan is one of these keys
export const PLAN_KEYS = ['free', 'adfree', 'bronze', 'silver', 'gold', 'option']
export const PLAN_NAMES = { free: 'رایگان', adfree: 'حذف تبلیغات', bronze: 'برنزی', silver: 'نقره‌ای', gold: 'طلایی', option: 'آپشن' }
// card colour of each plan (deep enough for white text)
// the same pairs as raw colours [dark, light], for gradients that are not classes: keep both lists in step
export const PLAN_HEX = { adfree: ['#4E7530', '#82AE5C'], bronze: ['#7A4E3B', '#B57F62'], silver: ['#566070', '#939DAD'], gold: ['#C9922E', '#F2C55C'], option: ['#2E62FF', '#5BC0F8'] }
export const PLAN_GRAD = { free: 'from-brand-dark to-brand-light', adfree: 'from-[#4E7530] to-[#82AE5C]', bronze: 'from-[#7A4E3B] to-[#B57F62]', silver: 'from-[#566070] to-[#939DAD]', gold: 'from-[#C9922E] to-[#F2C55C]', option: 'from-[#2E62FF] to-[#5BC0F8]' }
// which plans a «برنزی، نقره‌ای یا طلایی» style text names
const norm = (t) => t.replace(/\u200c/g, '')
const plansIn = (t) => PLAN_KEYS.filter((k) => k !== 'free' && norm(t).includes(norm(PLAN_NAMES[k])))
export const hasPlan = (plans, s = read()) => !s.guest && plansIn(plans).includes(s.plan)

// an action inside a page that the current plan does not include: ask to upgrade instead of running it.
// returns true when it was blocked (the caller then stops)
export const needPlan = (name, plans = 'نقره‌ای یا طلایی') => {
  const s = read(); if (!s.guest && plansIn(plans).includes(s.plan)) return false
  window.dispatchEvent(new CustomEvent('need-plan', { detail: { name, plans, guest: s.guest } })); return true
}

export const planBlocked = (k, s = read()) => !s.guest && !!NEED_PLAN[k] && !hasPlan(NEED_PLAN[k], s)

// timeframe a filter/strategy run may use (plan comparison table)
export const tfNeed = (v, kind) => {
  const t = String(v)
  if (t.includes('دقیقه')) return needPlan(`${kind} در تایم‌فریم دقیقه‌ای`, 'طلایی')
  if (t.includes('ساعت')) return needPlan(`${kind} در تایم‌فریم ساعتی`, kind === 'استراتژی' ? 'نقره‌ای یا طلایی' : 'طلایی')
  if (t.includes('هفتگی') || t.includes('ماهانه')) return needPlan(`${kind} در تایم‌فریم هفتگی`, 'برنزی، نقره‌ای یا طلایی')
  return false
}

// ---- how much each plan allows (numbers of the plan comparison table, in PLAN_KEYS order) ----
const INF = Infinity
export const LIMITS = {
  alert: ['هشدار', [3, 3, 10, 25, 100, 3]],
  watch: ['دیده‌بان', [2, 2, 4, 10, 20, 2]], watchCap: ['نماد در هر دیده‌بان', [5, 5, 10, 20, 40, 5]],
  port: ['پرتفوی', [2, 2, 4, 10, 20, 2]], portCap: ['نماد در هر پرتفوی', [5, 5, 10, 20, 40, 5]],
  note: ['یادداشت نماد', [3, 3, 25, 50, 100, 3]], ind: ['اندیکاتور هم‌زمان', [5, 5, 10, 15, 20, 5]],
  filter: ['فیلتر ذخیره‌شده', [1, 1, 10, 25, 100, 1]], strategy: ['استراتژی ذخیره‌شده', [1, 1, 10, 25, 100, 1]],
  liveFilter: ['فیلتر زنده هم‌زمان', [0, 0, 0, 0, 10, 0]], liveStrategy: ['استراتژی زنده هم‌زمان', [0, 0, 0, 5, 10, 0]],
  // per day
  filterRun: ['اجرای فیلتر در روز', [3, 3, 100, 200, 500, 3]], strategyRun: ['اجرای استراتژی در روز', [10, 10, 250, 500, INF, 10]],
  listRun: ['اجرای استراتژی روی فهرست در روز', [2, 2, 10, 20, 100, 2]], detail: ['مشاهده جزئیات نماد در روز', [3, 3, 50, 100, INF, 3]],
  story: ['استوری عکس در روز', [5, 5, 10, 20, 50, 5]], poll: ['استوری نظرسنجی و سوال در روز', [0, 0, 3, 10, 20, 0]],
  // months back a backtest may start
  backtest: ['ماه سابقه در اعتبارسنجی', [6, 6, 24, 60, 180, 6]],
}
const faD = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
const at = (s) => (s.guest ? 0 : Math.max(0, PLAN_KEYS.indexOf(s.plan)))
export const limitOf = (k, s = read()) => LIMITS[k][1][at(s)]
// «۳ از ۱۰» for counters
export const limitText = (k, used, s = read()) => { const m = limitOf(k, s); return m === INF ? faD(used) : `${faD(used)} از ${faD(m)}` }
const over = (k) => {
  const s = read(), m = limitOf(k, s), up = ['bronze', 'silver', 'gold'].filter((p) => LIMITS[k][1][PLAN_KEYS.indexOf(p)] > m).map((p) => PLAN_NAMES[p])
  if (!up.length) { toast(`به سقف ${faD(m)} ${LIMITS[k][0]} رسیده‌اید`, 'warn'); return true }
  const plans = up.length > 1 ? `${up.slice(0, -1).join('، ')} یا ${up[up.length - 1]}` : up[0]
  window.dispatchEvent(new CustomEvent('need-plan', { detail: { name: `سقف شما: ${faD(m)} ${LIMITS[k][0]}`, plans, limit: true, guest: s.guest } })); return true
}
// call before adding one more; true = blocked (and the user was told). What is already there is never removed
export const atLimit = (k, count) => count >= limitOf(k) && over(k)
// daily allowances live in localStorage and start again each day; an id counts once a day
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
const usage = (k) => { try { const u = JSON.parse(localStorage.getItem('use:' + k)); return u && u.d === today() ? u : { d: today(), n: 0, ids: [] } } catch { return { d: today(), n: 0, ids: [] } } }
export const leftToday = (k) => Math.max(0, limitOf(k) - usage(k).n)
// uses one of today's allowance; true = none left
export const spend = (k, id) => {
  const u = usage(k)
  if (id && u.ids.includes(id)) return false
  if (u.n >= limitOf(k)) return over(k)
  try { localStorage.setItem('use:' + k, JSON.stringify({ d: u.d, n: u.n + 1, ids: id ? [...u.ids, id] : u.ids })) } catch {}
  return false
}
