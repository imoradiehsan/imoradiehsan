import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { fa, SYMBOLS } from '../data/market'
import { Dropdown, Modal } from './SitePanel'
import { toast } from './Toast'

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
      const cap = Math.round((1 + R() * 9) * (i === 0 ? 4 : 1) * (gi < 3 ? 2 : 1)), last = real ? real.c : +((R() - .45) * 10).toFixed(2)
      const pick = () => +((R() - .45) * 10).toFixed(2)
      const grp = GROUPS[i % 7 === 6 ? 3 : i % 5 === 4 ? 2 : i % 3 === 2 ? 1 : 0]
      return { s, ind, grp, size: { val: cap * (.6 + R()), cap, vol: cap * (.3 + R() * 1.4), sus: R() < .2 ? cap * 2 : cap * .2, eq: 1 },
        color: { last, close: +(last * (.7 + R() * .5)).toFixed(2), realPow: pick(), legalPow: pick(), press: pick(), flow: pick() } }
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

const BUCKETS = [[3.5, '#15A04A', 'بیشتر از ۳٫۵٪'], [1, '#1F7A4C', 'بین ۱٪ و ۳٫۵٪'], [-1, '#3A4256', 'بین −۱٪ و ۱٪'], [-3.5, '#7A2E46', 'بین −۱٪ و −۳٫۵٪'], [-Infinity, '#C8233F', 'کمتر از −۳٫۵٪']]
const color = (c) => BUCKETS.find(([t]) => c >= t)[1]
const GROUPS = ['بورس', 'فرابورس', 'فرابورس پایه', 'حق تقدم']
const FONT = [['xl', 'خیلی بزرگ', 1.45], ['l', 'بزرگ', 1.2], ['m', 'متوسط', 1], ['s', 'کوچک', .82], ['xs', 'خیلی کوچک', .68]]

export const COLOR_OPTS = [['last', 'آخرین قیمت'], ['close', 'قیمت پایانی'], ['realPow', 'قدرت خریدار و فروشنده حقیقی'], ['legalPow', 'قدرت خریدار و فروشنده حقوقی'], ['press', 'فشار عرضه و تقاضا'], ['flow', 'تحرکات حقیقی و حقوقی']]
export const SIZE_OPTS = [['val', 'ارزش معاملات'], ['cap', 'ارزش بازار'], ['vol', 'حجم معاملات'], ['sus', 'حجم مشکوک'], ['eq', 'یکسان']]
const DEF = { color: 'last', size: 'val', inds: null, byInd: false, groups: GROUPS, font: 'm', allLabels: false }
const loadCfg = () => { try { return { ...DEF, ...JSON.parse(localStorage.getItem('mmCfg') || '{}') } } catch { return DEF } }

function IndustryPicker({ open, all, value, onClose, onDone }) {
  const [q, setQ] = useState(''), [sel, setSel] = useState(value)
  useEffect(() => { if (open) { setSel(value); setQ('') } }, [open])
  const list = all.filter((x) => x.includes(q))
  const tog = (x) => setSel(sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x])
  return (
    <Modal open={open} onClose={onClose} title="انتخاب صنعت"
      actions={<>
        <button onClick={() => setSel(sel.length === all.length ? [] : all)} className="h-11 flex-1 rounded-xl border border-line text-sm hover:bg-surface2">{sel.length === all.length ? 'حذف همه' : 'انتخاب همه'}</button>
        <button onClick={() => onDone(sel)} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white">تایید ({fa(sel.length)})</button>
      </>}>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی صنعت" className="mb-3 h-10 w-full rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand/60" />
      <div className="space-y-1">{list.map((x) => (
        <label key={x} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 text-sm hover:bg-surface2">
          <span className={`grid h-5 w-5 place-items-center rounded-md border transition-colors ${sel.includes(x) ? 'border-brand bg-brand text-white' : 'border-line'}`}>{sel.includes(x) && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}</span>
          <input type="checkbox" className="hidden" checked={sel.includes(x)} onChange={() => tog(x)} />{x}
        </label>
      ))}{!list.length && <p className="py-6 text-center text-xs text-muted">صنعتی پیدا نشد</p>}</div>
    </Modal>
  )
}

function Legend({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="راهنمای رنگ‌ها" actions={<button onClick={onClose} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white">فهمیدم</button>}>
      <div className="space-y-2.5">{BUCKETS.map(([, c, t]) => <div key={t} className="flex items-center gap-3 text-sm"><i className="h-5 w-5 rounded-md" style={{ background: c }} />تغییر {t}</div>)}</div>
    </Modal>
  )
}
function Display({ open, cfg, onClose, onSave }) {
  const [c, setC] = useState(cfg)
  useEffect(() => { if (open) setC(cfg) }, [open])
  const box = (on) => <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${on ? 'border-brand bg-brand text-white' : 'border-line'}`}>{on && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}</span>
  const tog = (g) => setC({ ...c, groups: c.groups.includes(g) ? c.groups.filter((x) => x !== g) : [...c.groups, g] })
  return (
    <Modal open={open} onClose={onClose} title="تنظیمات نقشه بازار" visible
      actions={<>
        <button onClick={onClose} className="h-11 flex-1 rounded-xl border border-line text-sm hover:bg-surface2">انصراف</button>
        <button disabled={!c.groups.length} onClick={() => onSave(c)} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white disabled:opacity-40">ذخیره</button>
      </>}>
      <div className="space-y-4">
        <div>
          <div className="mb-2 text-sm text-muted">نمایش گروه‌ها</div>
          <div className="grid grid-cols-2 gap-2">{GROUPS.map((g) => (
            <button key={g} onClick={() => tog(g)} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors ${c.groups.includes(g) ? 'border-brand/50 bg-brand/5' : 'border-line'}`}>{box(c.groups.includes(g))}{g}</button>
          ))}</div>
        </div>
        <div className="flex items-center gap-3"><span className="w-20 shrink-0 text-sm text-muted">اندازه متن</span><div className="flex-1"><Dropdown full value={c.font} options={FONT.map(([k, t]) => [k, t])} onChange={(v) => setC({ ...c, font: v })} /></div></div>
        <button onClick={() => setC({ ...c, allLabels: !c.allLabels })} className="flex items-center gap-2 text-right text-sm">{box(c.allLabels)}نمایش نام و قیمت همه نمادها حتی در صورت ریز بودن</button>
      </div>
    </Modal>
  )
}

function Settings({ open, cfg, all, onClose, onApply, openDisplay }) {
  const [c, setC] = useState(cfg), [save, setSave] = useState(true), [pick, setPick] = useState(false), [legend, setLegend] = useState(false)
  useEffect(() => { if (open) setC(cfg) }, [open])
  const indLabel = !c.inds || c.inds.length === all.length ? 'همه' : c.inds.length ? `${fa(c.inds.length)} صنعت` : 'هیچ'
  const row = (label, el) => <div className="flex items-center gap-3"><span className="w-16 shrink-0 text-sm text-muted">{label}</span><div className="flex-1">{el}</div></div>
  return (
    <>
      <Modal open={open && !pick && !legend} onClose={onClose} title="فیلتر نقشه بازار" visible
        actions={<>
          <button onClick={onClose} className="h-11 flex-1 rounded-xl border border-line text-sm hover:bg-surface2">انصراف</button>
          <button onClick={() => { onApply(c, save) }} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white">تایید</button>
        </>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={openDisplay} className="btn !h-10 justify-center">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></svg>تنظیمات نمایش
            </button>
            <button onClick={() => setC({ ...c, byInd: !c.byInd })} className={`btn !h-10 justify-center ${c.byInd ? 'btn-on' : ''}`}>نقشه بازار صنایع</button>
          </div>
          <div className="border-t border-line" />
          {row(<span className="flex items-center gap-1">رنگ<button onClick={() => setLegend(true)} title="راهنمای رنگ‌ها" className="text-brand-light"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg></button></span>, <Dropdown full value={c.color} options={COLOR_OPTS} onChange={(v) => setC({ ...c, color: v })} />)}
          {row('اندازه', <Dropdown full value={c.size} options={SIZE_OPTS} onChange={(v) => setC({ ...c, size: v })} />)}
          {row('صنعت', <button onClick={() => setPick(true)} className="btn !h-10 w-full justify-between">{indLabel}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></svg></button>)}
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-4 w-4 accent-[#2E62FF]" />ذخیره آخرین تغییرات برای دفعات بعدی
          </label>
        </div>
      </Modal>
      <Legend open={open && legend} onClose={() => setLegend(false)} />
      <IndustryPicker open={open && pick} all={all} value={c.inds || all} onClose={() => setPick(false)} onDone={(v) => { setC({ ...c, inds: v }); setPick(false) }} />
    </>
  )
}

export default function MarketMap({ openSym }) {
  const [cfg, setCfg] = useState(loadCfg), [setOpen, setSetOpen] = useState(false), [dispOpen, setDispOpen] = useState(false)
  const persist = (c) => { try { localStorage.setItem('mmCfg', JSON.stringify(c)) } catch {} }
  const box = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [hover, setHover] = useState(null)
  const [mode, setMode] = useState('all')
  useEffect(() => { const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height })); ro.observe(box.current); return () => ro.disconnect() }, [])
  const data = useMemo(buildData, [])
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

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5 text-xs">
        <div className="seg !h-8">{[['all', 'همه'], ['up', 'مثبت‌ها'], ['down', 'منفی‌ها']].map(([k, t]) => (
          <button key={k} onClick={() => setMode(k)} className="seg-item !px-3">
            {mode === k && <motion.span layoutId="mm-mode" className="absolute inset-0 rounded-[10px] bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${mode === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>
        ))}</div>
        <button onClick={() => setSetOpen(true)} className="btn !h-8">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>تنظیمات
        </button>
        <span className="text-muted">اندازه: {SIZE_OPTS.find((o) => o[0] === cfg.size)[1]} · رنگ: {COLOR_OPTS.find((o) => o[0] === cfg.color)[1]}{cfg.byInd ? ' · صنایع' : ''}</span>
        <span className="flex-1" />
        <span className="num text-up">{fa(up)} مثبت</span><span className="num text-down">{fa(all.length - up)} منفی</span>
        <span className="flex items-center gap-1" dir="ltr">
          {[-5, -2, 0, 2, 5].map((v) => <span key={v} className="num grid h-5 w-9 place-items-center rounded text-[9px] text-white" style={{ background: color(v) }}>{['<−۳٫۵', '−۱…−۳٫۵', '±۱', '۱…۳٫۵', '>۳٫۵'][[-5, -2, 0, 2, 5].indexOf(v)]}</span>)}
        </span>
      </div>
      <Display open={dispOpen} cfg={cfg} onClose={() => setDispOpen(false)} onSave={(c) => { setCfg(c); persist(c); setDispOpen(false); toast('تنظیمات نمایش ذخیره شد') }} />
      <Settings open={setOpen && !dispOpen} openDisplay={() => setDispOpen(true)} cfg={cfg} all={allInds} onClose={() => setSetOpen(false)} onApply={(c, save) => {
        setCfg(c); setSetOpen(false); try { save ? localStorage.setItem('mmCfg', JSON.stringify(c)) : localStorage.removeItem('mmCfg') } catch {}
        toast('تنظیمات نقشه بازار اعمال شد')
      }} />
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden bg-bg" onMouseLeave={() => setHover(null)}>
        {groups.map((g, gi) => (
          <div key={g.ind}>
            {!cfg.byInd && <div className="absolute overflow-hidden border border-bg" style={{ left: g.x, top: g.y, width: g.w, height: g.h }}>
              <div className="truncate bg-surface px-1.5 text-[11px] font-bold leading-[18px] text-ink/80">{g.ind}</div>
            </div>}
            {g.cells.map((d, i) => {
              const k = FONT.find((f) => f[0] === cfg.font)[2], fs = Math.max(cfg.allLabels ? 7 : 9, Math.min(26, Math.sqrt(d.w * d.h) / 5 * k))
              return (
                <motion.button key={d.s + cfg.size + cfg.byInd} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: gi * .03 + i * .01, duration: .3 }}
                  onMouseEnter={(e) => setHover({ d, x: d.x + d.w / 2, y: d.y })} onClick={() => (d.isInd ? setCfg({ ...cfg, byInd: false, inds: [d.ind] }) : openSym(d.s))}
                  className="absolute grid place-items-center overflow-hidden border border-bg text-white transition-[filter] hover:z-10 hover:brightness-125"
                  style={{ left: d.x, top: d.y, width: d.w, height: d.h, background: color(d.c) }}>
                  {(cfg.allLabels ? d.w > 14 && d.h > 10 : d.w > 34 * k && d.h > 22 * k) && (
                    <span className="text-center leading-tight">
                      <b className="block" style={{ fontSize: fs }}>{d.s}</b>
                      {(cfg.allLabels || d.h > fs * 2.2) && <span className="num block opacity-90" style={{ fontSize: fs * .7 }} dir="ltr">{d.c >= 0 ? '+' : ''}{fa(d.c, 2)}٪</span>}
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
