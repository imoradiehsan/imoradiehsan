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
export const NEED_PLAN = new Set(['filter', 'strategy', 'alert'])
