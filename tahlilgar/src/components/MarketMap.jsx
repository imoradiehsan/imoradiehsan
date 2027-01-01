import { needPlan, session } from '../data/session'
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import { fa, SYMBOLS } from '../data/market'
import { toast } from './Toast'

// sample market: industries → symbols with market cap (size) and change % (colour)
export const RAW = {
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
      const cap = Math.round((1 + R() * 9) * (i === 0 ? 4 : 1) * (gi < 3 ? 2 : 1)), last = real ? real.c : +((R() - .45) * 10).toFixed(2)
      const pick = () => +((R() - .45) * 10).toFixed(2)
      const grp = GROUPS[i % 7 === 6 ? 3 : i % 5 === 4 ? 2 : i % 3 === 2 ? 1 : 0]
      return { s, ind, grp, size: { val: cap * (.6 + R()), cap, vol: cap * (.3 + R() * 1.4), sus: R() < .2 ? cap * 2 : cap * .2, eq: 1 },
        color: { last, close: +(last * (.7 + R() * .5)).toFixed(2), realPow: pick(), legalPow: pick(), press: pick(), flow: pick() } }
    }),
  }))
}

// squarified treemap → [{...item, x, y, w, h}]
export function squarify(items, x, y, w, h) {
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

const BUCKETS_GR = [[3.5, '#15A04A', 'بیشتر از ۳٫۵٪'], [1, '#1F7A4C', 'بین ۱٪ و ۳٫۵٪'], [-1, '#3A4256', 'بین −۱٪ و ۱٪'], [-3.5, '#7A2E46', 'بین −۱٪ و −۳٫۵٪'], [-Infinity, '#C8233F', 'کمتر از −۳٫۵٪']]
// blue/orange palette (settings › data display) for color-blind friendly maps
const BUCKETS_BO = BUCKETS_GR.map(([t, , l], i) => [t, ['#2F7BEA', '#285A9E', '#3A4256', '#9A5A26', '#E07A1F'][i], l])
const buckets = () => (document.documentElement.classList.contains('pal-bo') ? BUCKETS_BO : BUCKETS_GR)
const color = (c) => buckets().find(([t]) => c >= t)[1]
const GROUPS = ['بورس', 'فرابورس', 'فرابورس پایه', 'حق تقدم']
const FONT = [['xl', 'خیلی بزرگ', 1.45], ['l', 'بزرگ', 1.2], ['m', 'متوسط', 1], ['s', 'کوچک', .82], ['xs', 'خیلی کوچک', .68]]

const PAID_COLOR = new Set(['realPow', 'legalPow', 'press', 'flow'])
export const COLOR_OPTS = [['last', 'آخرین قیمت'], ['close', 'قیمت پایانی'], ['realPow', 'قدرت خریدار و فروشنده حقیقی'], ['legalPow', 'قدرت خریدار و فروشنده حقوقی'], ['press', 'فشار عرضه و تقاضا'], ['flow', 'تحرکات حقیقی و حقوقی']]
export const SIZE_OPTS = [['val', 'ارزش معاملات'], ['cap', 'ارزش بازار'], ['vol', 'حجم معاملات'], ['sus', 'حجم مشکوک'], ['eq', 'یکسان']]
const DEF0 = { color: 'last', size: 'val', inds: null, byInd: false, font: 'm', allLabels: false }
// the stock map; other maps (e.g. options) pass their own variant with data, groups and a storage key
const STOCK = { key: 'mmCfg', title: 'تنظیمات نقشه بازار', groups: GROUPS, build: () => buildData() }
const defOf = (v) => ({ ...DEF0, groups: v.groups })
const loadCfg = (v) => { const DEF = defOf(v); try { const c = { ...DEF, ...JSON.parse(localStorage.getItem(v.key) || '{}') }; if (!c.groups?.length) c.groups = v.groups; if (c.inds && !c.inds.length) c.inds = null; return c } catch { return DEF } }

// live settings side panel: every change applies to the map immediately and is remembered
function SettingsPanel({ cfg, set, all, close, v }) {
  const DEF = defOf(v)
  const [q, setQ] = useState('')
  const inds = cfg.inds || all
  const tick = <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
  const sec = (title, children, aside) => (
    <section className="border-b border-line px-4 py-4">
      <div className="mb-2.5 flex items-center justify-between"><h4 className="text-xs font-bold text-muted">{title}</h4>{aside}</div>
      {children}
    </section>
  )
  const chip = (on, label, onClick, key) => (
    <button key={key ?? label} onClick={onClick} className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition-colors ${on ? 'border-brand/60 bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`}>{on && tick}{label}</button>
  )
  const togInd = (x) => { const cur = inds; const nx = cur.includes(x) ? cur.filter((y) => y !== x) : [...cur, x]; set({ inds: nx.length === all.length ? null : nx }) }
  return (
    <>
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} onClick={close} className="fixed inset-0 z-40 bg-black/50" />
    <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ pointerEvents: 'none', x: '-100%' }} transition={{ duration: .24, ease: [.32, .72, 0, 1] }} style={{ willChange: 'transform' }}
      data-overlay className="glass glass-drawer fixed inset-y-0 left-0 z-50 flex w-full max-w-lg flex-col border-r border-line bg-surface shadow-2xl">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
        <b>{v.title}</b>
        <button onClick={close} aria-label="بستن" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg></button>
      </div>
      <div className="scroll-y min-h-0 flex-1">
        {sec('نوع نقشه', <div className="seg !h-9 w-full">{[[false, 'نمادها'], [true, 'صنایع']].map(([k, t]) => (
          <button key={t} onClick={() => set({ byInd: k })} className="seg-item flex-1 justify-center">
            {cfg.byInd === k && <motion.span layoutId="mm-type" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${cfg.byInd === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>
        ))}</div>)}
        {sec('رنگ بر اساس', <>
          <div className="space-y-1">{COLOR_OPTS.map(([k, t]) => (
            <button key={k} onClick={() => (PAID_COLOR.has(k) && needPlan('فیلترهای نقشه بازار', 'برنزی، نقره‌ای یا طلایی')) || set({ color: k })} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-right text-xs transition-colors ${cfg.color === k ? 'bg-brand/10 font-bold text-ink' : 'text-muted hover:bg-surface2 hover:text-ink'}`}>
              <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${cfg.color === k ? 'border-brand' : 'border-line'}`}>{cfg.color === k && <i className="h-1.5 w-1.5 rounded-full bg-brand" />}</span>{t}{PAID_COLOR.has(k) && session().plan === 'free' && <span className="mr-auto rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">اشتراک</span>}
            </button>
          ))}</div>
          <div className="mt-3 flex overflow-hidden rounded-lg" dir="ltr">{[...buckets()].reverse().map(([, c, t]) => <span key={t} title={t} className="h-2 flex-1" style={{ background: c }} />)}</div>
          <div className="mt-1 flex justify-between text-[10px] text-muted" dir="ltr"><span>−۳٫۵٪</span><span>۰</span><span>+۳٫۵٪</span></div>
        </>)}
        {sec('اندازه بر اساس', <div className="flex flex-wrap gap-1.5">{SIZE_OPTS.map(([k, t]) => chip(cfg.size === k, t, () => set({ size: k }), k))}</div>)}
        {sec('صنایع', <>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی صنعت…" className="mb-2 h-9 w-full rounded-xl border border-line bg-surface2/40 px-3 text-xs outline-none placeholder:text-muted focus:border-brand/60" />
          <div className="flex flex-wrap gap-1.5">{all.filter((x) => x.includes(q)).map((x) => chip(inds.includes(x), x, () => togInd(x)))}</div>
        </>, <span className="flex gap-2 text-[11px]"><button onClick={() => set({ inds: null })} className="text-brand-light">همه</button><button onClick={() => set({ inds: [] })} className="text-muted hover:text-ink">هیچ</button></span>)}
        {sec('گروه‌ها', <div className="flex flex-wrap gap-1.5">{v.groups.map((g) => chip(cfg.groups.includes(g), g, () => set({ groups: cfg.groups.includes(g) ? cfg.groups.filter((x) => x !== g) : [...cfg.groups, g] })))}</div>)}
        {sec('اندازه متن', (() => {
          const asc = [...FONT].reverse(), i = Math.max(0, asc.findIndex((f) => f[0] === cfg.font))
          return <div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold text-muted">الف</span>
              <input type="range" min={0} max={asc.length - 1} step={1} value={i} onChange={(e) => set({ font: asc[+e.target.value][0] })} aria-label="اندازه متن نقشه"
                className="range flex-1" style={{ '--p': `${(i / (asc.length - 1)) * 100}%` }} />
              <span className="text-base font-bold text-muted">الف</span>
            </div>
            <div className="mt-1.5 text-center text-[11px] text-brand-light">{asc[i][1]}</div>
          </div>
        })())}
        <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-4 text-xs">
          <span>نام و درصد همه نمادها، حتی خانه‌های ریز</span>
          <button onClick={() => set({ allLabels: !cfg.allLabels })} className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${cfg.allLabels ? 'justify-end bg-brand' : 'justify-start bg-line'}`}><motion.span className="h-5 w-5 rounded-full bg-white shadow" /></button>
        </label>
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-line px-4 py-3 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-up" />تغییرات خودکار ذخیره می‌شوند</span>
        <button onClick={() => { set(DEF); toast('تنظیمات به حالت پیش‌فرض برگشت', 'info') }} className="font-bold text-brand-light">بازنشانی</button>
      </div>
    </motion.aside>
    </>
  )
}

export default function MarketMap({ openSym, variant = STOCK }) {
  const v = variant, DEF = defOf(v)
  const [cfg, setCfg] = useState(() => loadCfg(v)), [setOpen, setSetOpen] = useState(false)
  const update = (patch) => setCfg((c) => { const n = { ...c, ...patch }; try { localStorage.setItem(v.key, JSON.stringify(n)) } catch {} return n })
  const box = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [hover, setHover] = useState(null)
  const [mode, setMode] = useState('all')
  useEffect(() => { const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height })); ro.observe(box.current); return () => ro.disconnect() }, [])
  const data = useMemo(v.build, [v])
  const allInds = data.map((g) => g.ind)
  const filtered = useMemo(() => {
    let gs = data.filter((g) => !cfg.inds || cfg.inds.includes(g.ind)).map((g) => ({ ...g, items: g.items.filter((d) => cfg.groups.includes(d.grp)).map((d) => ({ ...d, v: d.size[cfg.size], c: d.color[cfg.color] })) })).filter((g) => g.items.length)
    if (cfg.byInd) gs = gs.map((g) => { const v = g.items.reduce((a, b) => a + b.v, 0); return { ind: g.ind, items: [{ s: g.ind, ind: g.ind, isInd: true, v, c: +(g.items.reduce((a, b) => a + b.c * b.v, 0) / v).toFixed(2) }] } })
    return gs.map((g) => ({ ...g, items: g.items.filter((d) => mode === 'all' || (mode === 'up' ? d.c >= 0 : d.c < 0)) })).filter((g) => g.items.length)
  }, [data, mode, cfg])
  const groups = useMemo(() => {
    if (!size.w) return []
    const gs = squarify(filtered.map((g) => ({ ...g, v: g.items.reduce((a, b) => a + b.v, 0) })), 0, 0, size.w, size.h)
    return gs.map((g) => ({ ...g, cells: cfg.byInd ? squarify(g.items, g.x, g.y, g.w, g.h) : squarify(g.items, g.x + 1, g.y + 18, Math.max(0, g.w - 2), Math.max(0, g.h - 19)) }))
  }, [filtered, size, cfg.byInd])
  const all = filtered.flatMap((g) => g.items), up = all.filter((d) => d.c >= 0).length
  // cells depend only on layout and settings, so hovering (which only moves the tooltip) does not re-render hundreds of cells
  const cellsEl = useMemo(() => (
        groups.map((g, gi) => (
          <div key={g.ind}>
            {!cfg.byInd && <div className="absolute overflow-hidden border border-bg" style={{ left: g.x, top: g.y, width: g.w, height: g.h }}>
              <div className="truncate bg-surface px-1.5 text-[11px] font-bold leading-[18px] text-ink/80">{g.ind}</div>
            </div>}
            {g.cells.filter((d) => d.w >= 3 && d.h >= 3).map((d, i) => {
              const k = FONT.find((f) => f[0] === cfg.font)[2] * (v.fontK || 1), fs = Math.max(cfg.allLabels ? 7 : 9, Math.min(26, Math.sqrt(d.w * d.h) / 5 * k))
              return (
                <button key={d.s + cfg.size + cfg.byInd}
                  onMouseEnter={(e) => setHover({ d, r: e.currentTarget.getBoundingClientRect() })} onClick={() => (d.isInd ? update({ byInd: false, inds: [d.ind] }) : openSym(d.s))}
                  className="cell-in absolute grid place-items-center overflow-hidden border border-bg text-white transition-[filter] hover:z-10 hover:brightness-125"
                  style={{ left: d.x, top: d.y, width: d.w, height: d.h, background: color(d.c), animationDelay: `${Math.min(300, gi * 25)}ms` }}>
                  {(cfg.allLabels ? d.w > 14 && d.h > 10 : d.w > 34 * k && d.h > 22 * k) && (
                    <span className="text-center leading-tight">
                      <b className="block" style={{ fontSize: fs }}>{d.s}</b>
                      {(cfg.allLabels || d.h > fs * 2.2) && <span className="num block opacity-90" style={{ fontSize: fs * .7 }} dir="ltr">{d.c >= 0 ? '+' : ''}{fa(d.c, 2)}٪</span>}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))
  ), [groups, cfg, v])

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5 text-xs">
        <div className="seg !h-8">{[['all', 'همه'], ['up', 'مثبت‌ها'], ['down', 'منفی‌ها']].map(([k, t]) => (
          <button key={k} onClick={() => setMode(k)} className="seg-item !px-3">
            {mode === k && <motion.span layoutId="mm-mode" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${mode === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>
        ))}</div>
        <button onClick={() => setSetOpen(!setOpen)} className={`btn !h-8 ${setOpen ? 'btn-on' : ''}`}>
          <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>تنظیمات
        </button>
        {/* active settings as clear, clickable chips (each opens the settings drawer) */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[['نقشه', cfg.byInd ? 'صنایع' : 'نمادها'], ['اندازه', SIZE_OPTS.find((o) => o[0] === cfg.size)[1]], ['رنگ', COLOR_OPTS.find((o) => o[0] === cfg.color)[1]]].map(([k, v]) => (
            <button key={k} onClick={() => setSetOpen(true)} className="flex h-8 items-center gap-1.5 rounded-xl border border-line bg-surface2/40 px-2.5 hover:border-brand/40">
              <span className="text-muted">{k}</span><b className="text-ink">{v}</b>
            </button>
          ))}
        </div>
        <span className="flex-1" />
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface2/30 px-3 py-1.5">
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-up" /><b className="num text-up">{fa(up)}</b><span className="text-muted">مثبت</span></span>
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-down" /><b className="num text-down">{fa(all.length - up)}</b><span className="text-muted">منفی</span></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="num text-up">+۳٫۵٪</span>
          <span className="flex overflow-hidden rounded-md" dir="ltr">{[...buckets()].reverse().map(([, c, t]) => <span key={t} title={'تغییر ' + t} className="h-3.5 w-7" style={{ background: c }} />)}</span>
          <span className="num text-down">−۳٫۵٪</span>
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
      <div ref={box} className="relative min-w-0 flex-1 overflow-hidden bg-bg" onMouseLeave={() => setHover(null)}>
        {!all.length && <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <div><b className="block text-sm">با این تنظیمات نمادی برای نمایش نیست</b>
            <span className="mt-1 block text-xs text-muted">صنعت یا گروهی انتخاب نشده یا فیلتر مثبت و منفی همه را حذف کرده است.</span>
            <button onClick={() => { update(DEF); setMode('all') }} className="btn mt-4">بازگشت به تنظیمات پیش‌فرض</button></div>
        </div>}
        {cellsEl}
        {hover && createPortal((() => {
          const r = hover.r, below = r.top < 90, x = Math.min(Math.max(r.left + r.width / 2, 110), innerWidth - 110)
          return <div ref={(el) => { if (!el) return; const w = el.offsetWidth; el.style.left = Math.min(Math.max(r.left + r.width / 2, w / 2 + 8), innerWidth - w / 2 - 8) + 'px' }} className="glass pointer-events-none fixed z-[80] -translate-x-1/2 whitespace-nowrap rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-2xl"
            style={{ left: x, top: below ? r.bottom + 8 : r.top - 8, transform: `translate(-50%, ${below ? '0' : '-100%'})` }}>
            <b className="text-sm">{hover.d.s}</b> <span className="text-muted">· {hover.d.name ? `${hover.d.name} · ` : ''}{hover.d.ind}</span>
            <div className={`num mt-0.5 font-bold ${hover.d.c >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{hover.d.c >= 0 ? '+' : ''}{fa(hover.d.c, 2)}٪</div>
          </div>
        })(), document.body)}
      </div>
      <AnimatePresence>{setOpen && <SettingsPanel cfg={cfg} set={update} all={allInds} close={() => setSetOpen(false)} v={v} />}</AnimatePresence>
      </div>
    </div>
  )
}
