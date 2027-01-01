import { useSyncExternalStore } from 'react'

// a tiny shared value kept in localStorage: every component that uses it stays in step
export function createStore(key, init) {
  let v
  try { v = JSON.parse(localStorage.getItem(key)) ?? null } catch { v = null }
  const first = typeof init === 'function' ? init() : init
  if (v === null || typeof v !== typeof first || Array.isArray(v) !== Array.isArray(first)) v = first
  const subs = new Set()
  const get = () => v
  const set = (n) => { v = typeof n === 'function' ? n(v) : n; try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* storage full or blocked: keep it in memory */ } subs.forEach((f) => f()) }
  const use = () => [useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, get), set]
  return { get, set, use }
}
