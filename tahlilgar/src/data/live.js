import { useEffect, useState } from 'react'

// Sample live prices: every second or so one of the symbols on screen moves a little around its base price.
// Only the rows that show that symbol re-render, and nothing runs while nobody is watching or the tab is hidden.
const now = new Map(), subs = new Map()
let timer = null
function beat() {
  if (document.hidden || !subs.size) return
  const all = [...subs.keys()], s = all[Math.floor(Math.random() * all.length)], { base } = [...subs.get(s)][0]
  const was = now.get(s)?.p ?? base, step = Math.max(1, Math.round(base * .0006))
  const p = Math.round(Math.min(base * 1.004, Math.max(base * .996, was + step * (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3)))))
  if (p === was) return
  now.set(s, { p, dir: p > was ? 1 : -1, n: (now.get(s)?.n || 0) + 1, at: Date.now() })
  subs.get(s).forEach((x) => x.f())
}
// `on` false: the value is shown as it is (not a share)
export function useLive(x, on = true) {
  const [, bump] = useState(0)
  useEffect(() => {
    if (!on) return
    const me = { base: x.p, f: () => bump((n) => n + 1) }
    if (!subs.has(x.s)) subs.set(x.s, new Set()); subs.get(x.s).add(me)
    timer ??= setInterval(beat, 900)
    return () => { const g = subs.get(x.s); g.delete(me); if (!g.size) subs.delete(x.s); if (!subs.size) { clearInterval(timer); timer = null } }
  }, [x.s, x.p, on])
  const v = on && now.get(x.s)
  if (!v) return { p: x.p, c: x.c, dir: 0, n: 0 }
  const prev = x.p / (1 + x.c / 100)
  return { p: v.p, c: (v.p / prev - 1) * 100, dir: Date.now() - v.at < 1000 ? v.dir : 0, n: v.n }
}
