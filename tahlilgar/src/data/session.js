import { useEffect, useState } from 'react'
// who is using the app: guest (not signed in) and which plan. Kept in localStorage, broadcast with a 'session' event.
const read = () => { try { return { guest: localStorage.getItem('auth') === 'guest', plan: localStorage.getItem('plan') || 'gold' } } catch { return { guest: false, plan: 'gold' } } }
export const session = () => read()
export const setPlan = (p) => { try { localStorage.setItem('plan', p); if (p === 'free') localStorage.removeItem('optUntil') } catch {} window.dispatchEvent(new Event('session')) }
export function useSession() {
  const [s, set] = useState(read)
  useEffect(() => { const f = () => set(read()); window.addEventListener('session', f); window.addEventListener('storage', f); return () => { window.removeEventListener('session', f); window.removeEventListener('storage', f) } }, [])
  return s
}
// pages a guest cannot open, and pages that need a paid plan
export const NEED_AUTH = new Set(['watch', 'port', 'alert', 'filter', 'strategy', 'social', 'settings', 'inbox', 'credit', 'sub', 'support', 'profile', 'option'])
// pages a plan does not include → the plans that do (per the plan comparison table).
// filter writing, strategies and alerts are in every plan with limits; the ready-made filters need bronze or higher
const BSG = 'برنزی، نقره‌ای یا طلایی'
export const NEED_PLAN = { 't:sr': BSG, 't:pullback': BSG, 't:patterns': BSG, 't:diverge': BSG, 't:growth': BSG, 't:holders': BSG }

// plans in order; the stored plan is one of these keys
export const PLAN_KEYS = ['free', 'adfree', 'bronze', 'silver', 'gold', 'option']
export const PLAN_NAMES = { free: 'رایگان', adfree: 'حذف تبلیغات', bronze: 'برنزی', silver: 'نقره‌ای', gold: 'طلایی', option: 'آپشن' }
// which plans a «برنزی، نقره‌ای یا طلایی» style text names
const norm = (t) => t.replace(/\u200c/g, '')
const plansIn = (t) => PLAN_KEYS.filter((k) => k !== 'free' && norm(t).includes(norm(PLAN_NAMES[k])))
export const hasPlan = (plans, s = read()) => !s.guest && plansIn(plans).includes(s.plan)

// an action inside a page that the current plan does not include: ask to upgrade instead of running it.
// returns true when it was blocked (the caller then stops)
export const needPlan = (name, plans = 'نقره‌ای یا طلایی') => {
  const s = read(); if (s.guest || plansIn(plans).includes(s.plan)) return false
  window.dispatchEvent(new CustomEvent('need-plan', { detail: { name, plans } })); return true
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
