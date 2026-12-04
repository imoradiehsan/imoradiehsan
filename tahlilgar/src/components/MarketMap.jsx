import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { fa, SYMBOLS } from '../data/market'

// sample market: industries → symbols with market cap (size) and change % (colour)
const RAW = {
  'خودرو و قطعات': ['خودرو', 'خساپا', 'خپارس', 'خگستر', 'خاور', 'ختور', 'خمحور', 'خزر', 'خشرق', 'خکمک'],
  'فلزات اساسی': ['فولاد', 'فملی', 'فخوز', 'کاوه', 'فسرب', 'فاسمین', 'ذوب', 'فلوله', 'فجر', 'فزرین'],
  'شیمیایی': ['فارس', 'شپدیس', 'پارس', 'شبندر', 'شستا', 'نوری', 'شیراز', 'جم', 'زاگرس', 'شخارک'],
  'فرآورده‌های نفتی': ['شپنا', 'شبندر', 'شتران', 'شاوان', 'شراز', 'شبریز'],
  'بانک‌ها': ['وبملت', 'وتجارت', 'وبصادر', 'وپاسار', 'وخاور', 'ونوین'],
  'کانه‌های فلزی': ['کگل', 'کچاد', 'کدما', 'کاما', 'کروی', 'کگهر'],
  'سرمایه‌گذاری‌ها': ['وصندوق', 'وبهمن', 'وامید', 'ونیکی', 'وغدیر'],
  'دارویی': ['دارو', 'دسبحا', 'دکیمی', 'دعبید', 'دفرا', 'دلقما'],
  'سیمان': ['سفارس', 'سشمال', 'ساروم', 'سخزر', 'سبهان'],
  'رایانه': ['آسیاتک', 'مداران', 'رتاپ', 'سپ'],
  'اطلاعات و ارتباطات': ['اخابر', 'همراه', 'های‌وب'],
  'قند و شکر': ['قثابت', 'قشکر', 'قنیشا', 'قچار'],
  'بیمه': ['البرز', 'وحافظ', 'بپاس', 'بکاب'],
  'حمل و نقل': ['حکشتی', 'حسینا', 'حپترو'],
  'غذایی': ['غگل', 'غزر', 'غشهد', 'غبشهر', 'غمارگ'],
}
function rand(seed) { let r = seed; return () => ((r = (r * 9301 + 49297) % 233280) / 233280) }
function buildData() {
  const R = rand(42)
  return Object.entries(RAW).map(([ind, codes], gi) => ({
    ind,
    items: [...new Set(codes)].map((s, i) => {
      const real = SYMBOLS.find((x) => x.s === s)
      return { s, ind, v: Math.round((1 + R() * 9) * (i === 0 ? 4 : 1) * (gi < 3 ? 2 : 1)), c: real ? real.c : +((R() - .45) * 10).toFixed(2) }
    }),
  }))
}

// squarified treemap → [{...item, x, y, w, h}]
function squarify(items, x, y, w, h) {
  const total = items.reduce((a, b) => a + b.v, 0); if (!total) return []
  const scale = (w * h) / total, out = []
  let rest = [...items].sort((a, b) => b.v - a.v).map((d) => ({ ...d, a: d.v * scale }))
  while (rest.length) {
    const side = Math.min(w, h)
    let row = [rest[0]], best = worst(row, side), i = 1
    while (i < rest.length) { const next = [...row, rest[i]], wv = worst(next, side); if (wv > best) break; row = next; best = wv; i++ }
    const sum = row.reduce((a, b) => a + b.a, 0), thick = sum / side
    let off = 0
    for (const d of row) {
      const len = d.a / thick
      if (w >= h) out.push({ ...d, x, y: y + off, w: thick, h: len }); else out.push({ ...d, x: x + off, y, w: len, h: thick })
      off += len
    }
    if (w >= h) { x += thick; w -= thick } else { y += thick; h -= thick }
    rest = rest.slice(row.length)
  }
  return out
}
function worst(row, side) { const s = row.reduce((a, b) => a + b.a, 0), mx = Math.max(...row.map((d) => d.a)), mn = Math.min(...row.map((d) => d.a)); return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn)) }

const color = (c) => {
  const k = Math.min(1, Math.abs(c) / 5)
  return c >= 0 ? `rgba(16, 185, 129, ${.25 + k * .65})` : `rgba(239, 68, 96, ${.25 + k * .65})`
}

export default function MarketMap({ openSym }) {
  const box = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [hover, setHover] = useState(null)
  const [mode, setMode] = useState('all')
  useEffect(() => { const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height })); ro.observe(box.current); return () => ro.disconnect() }, [])
  const data = useMemo(buildData, [])
  const filtered = useMemo(() => data.map((g) => ({ ...g, items: g.items.filter((d) => mode === 'all' || (mode === 'up' ? d.c >= 0 : d.c < 0)) })).filter((g) => g.items.length), [data, mode])
  const groups = useMemo(() => {
    if (!size.w) return []
    const gs = squarify(filtered.map((g) => ({ ...g, v: g.items.reduce((a, b) => a + b.v, 0) })), 0, 0, size.w, size.h)
    return gs.map((g) => ({ ...g, cells: squarify(g.items, g.x + 1, g.y + 18, Math.max(0, g.w - 2), Math.max(0, g.h - 19)) }))
  }, [filtered, size])
  const all = data.flatMap((g) => g.items), up = all.filter((d) => d.c >= 0).length

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5 text-xs">
        <div className="seg !h-8">{[['all', 'همه'], ['up', 'مثبت‌ها'], ['down', 'منفی‌ها']].map(([k, t]) => (
          <button key={k} onClick={() => setMode(k)} className="seg-item !px-3">
            {mode === k && <motion.span layoutId="mm-mode" className="absolute inset-0 rounded-[10px] bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${mode === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>
        ))}</div>
        <span className="text-muted">اندازه: ارزش بازار · رنگ: درصد تغییر</span>
        <span className="flex-1" />
        <span className="num text-up">{fa(up)} مثبت</span><span className="num text-down">{fa(all.length - up)} منفی</span>
        <span className="flex items-center gap-1" dir="ltr">
          {[-5, -3, -1, 0, 1, 3, 5].map((v) => <span key={v} className="num grid h-5 w-8 place-items-center rounded text-[9px] text-white" style={{ background: v === 0 ? 'rgb(var(--surface2))' : color(v) }}>{v > 0 ? '+' : ''}{fa(v)}</span>)}
        </span>
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden bg-bg" onMouseLeave={() => setHover(null)}>
        {groups.map((g, gi) => (
          <div key={g.ind}>
            <div className="absolute overflow-hidden border border-bg" style={{ left: g.x, top: g.y, width: g.w, height: g.h }}>
              <div className="truncate bg-surface px-1.5 text-[11px] font-bold leading-[18px] text-ink/80">{g.ind}</div>
            </div>
            {g.cells.map((d, i) => {
              const fs = Math.max(9, Math.min(22, Math.sqrt(d.w * d.h) / 5))
              return (
                <motion.button key={d.s} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: gi * .03 + i * .01, duration: .3 }}
                  onMouseEnter={(e) => setHover({ d, x: d.x + d.w / 2, y: d.y })} onClick={() => openSym(d.s)}
                  className="absolute grid place-items-center overflow-hidden border border-bg text-white transition-[filter] hover:z-10 hover:brightness-125"
                  style={{ left: d.x, top: d.y, width: d.w, height: d.h, background: color(d.c) }}>
                  {d.w > 34 && d.h > 22 && (
                    <span className="text-center leading-tight">
                      <b className="block" style={{ fontSize: fs }}>{d.s}</b>
                      {d.h > fs * 2.2 && <span className="num block opacity-90" style={{ fontSize: fs * .7 }} dir="ltr">{d.c >= 0 ? '+' : ''}{fa(d.c, 2)}٪</span>}
                    </span>
                  )}
                </motion.button>
              )
            })}
          </div>
        ))}
        {hover && (
          <div className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-2xl"
            style={{ left: Math.min(Math.max(hover.x, 80), size.w - 80), top: Math.max(hover.y, 60) }}>
            <b className="text-sm">{hover.d.s}</b> <span className="text-muted">· {hover.d.ind}</span>
            <div className={`num mt-0.5 font-bold ${hover.d.c >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{hover.d.c >= 0 ? '+' : ''}{fa(hover.d.c, 2)}٪</div>
          </div>
        )}
      </div>
    </div>
  )
}
