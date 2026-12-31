import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa, SYMBOLS } from '../data/market'
import { INDUSTRIES } from './Indices'
import { RAW } from './MarketMap'
import { toast } from './Toast'
import { useSort, SortHead } from './sort'
import Opinions from './Social'
import TVChart from './TVChart'
import MarketTrend from './MarketTrend'
import EmptyState from './Empty'

const big = (n) => (Math.abs(n) >= 1e12 ? fa(n / 1e12, 1) + ' همت' : Math.abs(n) >= 1e9 ? fa(n / 1e9, 0) + ' میلیارد' : fa(n / 1e6, 1) + ' م')
// sample symbols per industry (RAW from the market map, plus lists for industries it doesn't cover)
const EXTRA = {
  'برق': ['بمپنا', 'بفجر', 'بکهنوج', 'بزاگرس', 'بجهرم'], 'زراعت': ['زماهان', 'زکشت', 'زقیام', 'زشریف', 'زملارد'],
  'لاستیک': ['پکرمان', 'پاسا', 'پتایر', 'پکویر', 'پدرخش'], 'ماشین': ['تکنو', 'خعمرا', 'تپمپی', 'فنوال', 'لکما'],
  'انبوه': ['ثشاهد', 'ثباغ', 'ثاخت', 'ثمسکن', 'وساخت'], 'کاشی': ['کساوه', 'کحافظ', 'کپارس', 'کلوند', 'کسعدی', 'کترام', 'کپرسپولیس', 'کصدف', 'کارام', 'کهرام'],
  'سایر واسطه': ['وکغدیر', 'ولساپا', 'ولصنم', 'ونیکی'], 'شیمیایی': ['فارس', 'پارسان', 'تاپیکو', 'نوری', 'شپدیس', 'پارس', 'جم', 'پاکشو', 'شیراز', 'بوعلی', 'جم پیلن', 'خراسان', 'شیران', 'شخارک', 'شاراک', 'کرماشا', 'قرن', 'پترول', 'شاملا', 'شفن'],
}
function industrySymbols(name) {
  const words = name.split(/[،\s]+/).filter((w) => w.length > 2)
  const ek = Object.keys(EXTRA).find((k) => name.includes(k))
  const rk = Object.keys(RAW).find((k) => words.some((w) => k.includes(w.replace(/ها$/, '')) || w.includes(k.split(/[‌\s]/)[0])))
  const codes = ek ? EXTRA[ek] : rk ? [...new Set(RAW[rk])] : words[0] ? [words[0].slice(0, 3) + 'ا', words[0].slice(0, 3) + 'ن', words[0].slice(0, 2) + 'س'] : []
  let r = name.length * 97; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  return codes.map((s, i) => {
    const real = SYMBOLS.find((y) => y.s === s), last = real ? real.p : Math.round(2000 + R() * 90000), lc = real ? real.c : +((R() - .25) * 6).toFixed(2)
    const close = Math.round(last * (1 - R() * .015)), cc = +(lc - R() * .8).toFixed(2)
    return { s, real, last, lc, close, cc, key: i < 3 || R() > .6 }
  })
}

export const MODES = [['list', 'نمادها'], ['comments', 'نظرات'], ['trend', 'روند'], ['tech', 'تکنیکال']]
const ICONS = {
  comments: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />,
  trend: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  tech: <path d="M6 4v16M6 8h-2v6h2M12 4v16M12 6h-2v8h2M18 4v16M18 10h-2v6h2" />,
  list: <path d="M4 6h16M4 12h16M4 18h10" />,
}
export const Ico = ({ k, s = 14 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS[k]}</svg>
// search ignores spaces/half-spaces and Arabic ي/ك so «سرمایه گذاری» finds «سرمایه‌گذاری»
const norm = (t) => t.replace(/[\s\u200c]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک')
const maxFlow = Math.max(...INDUSTRIES.map((i) => Math.abs(i[1])))

/* ---------- right panel: all industries ---------- */
export function IndustryList({ active, onPick }) {
  const [q, setQ] = useState(''), [sort, setSort] = useState('in')
  const list = useMemo(() => INDUSTRIES.filter(([n]) => norm(n).includes(norm(q))).sort((a, b) => (sort === 'in' ? b[1] - a[1] : a[1] - b[1])), [q, sort])
  const net = INDUSTRIES.reduce((a, i) => a + i[1], 0)
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 space-y-2 border-b border-line p-3">
        <label className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface2/40 px-3 text-sm transition-colors focus-within:border-brand/60">
          <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="shrink-0 text-muted"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setQ('')} placeholder="جستجوی صنعت…" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
          {q && <button onClick={() => setQ('')} aria-label="پاک کردن" className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-muted hover:bg-surface2 hover:text-ink"><svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg></button>}
          {q && <span className="num shrink-0 text-[11px] text-muted">{fa(list.length)}</span>}
        </label>
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="min-w-0 truncate whitespace-nowrap text-muted">برآیند: <b className={`num ${net >= 0 ? 'text-up' : 'text-down'}`}>{net >= 0 ? 'ورود' : 'خروج'} {big(Math.abs(net))}</b></span>
          <div className="seg !h-7 shrink-0">{[['in', 'ورود'], ['out', 'خروج']].map(([k, t]) => (
            <button key={k} onClick={() => setSort(k)} className="seg-item !px-2">
              {sort === k && <motion.span layoutId="il-sort" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
              <span className={`relative ${sort === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
            </button>
          ))}</div>
        </div>
      </div>
      <div className="scroll-y min-h-0 flex-1 p-2">
        {list.map(([name, v]) => {
          const on = active?.name === name
          return (
            <div key={name} role="button" tabIndex={0} onClick={() => onPick(name, 'list')} onKeyDown={(e) => e.key === 'Enter' && onPick(name, 'list')}
              className={`mb-2 cursor-pointer rounded-2xl border p-3 transition-colors ${on ? 'border-brand/60 bg-brand/10' : 'border-line bg-surface2/25 dark:bg-card hover:border-brand/40'}`}>
              <div className="flex items-start gap-2">
                <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${v >= 0 ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{v >= 0 ? <path d="M12 19V5M5 12l7-7 7 7" /> : <path d="M12 5v14M19 12l-7 7-7-7" />}</svg>
                </span>
                <div className="min-w-0 flex-1">
                  <b className={`block truncate text-sm ${on ? 'text-brand-light' : ''}`}>{name}</b>
                  <span className="text-[11px] text-muted">{v >= 0 ? 'ورود' : 'خروج'} پول حقیقی <b className={`num ${v >= 0 ? 'text-up' : 'text-down'}`}>{big(Math.abs(v))}</b></span>
                </div>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface2"><div className={`mr-0 ml-auto h-full rounded-full ${v >= 0 ? 'bg-up' : 'bg-down'}`} style={{ width: `${Math.abs(v) / maxFlow * 100}%` }} /></div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {['comments', 'trend', 'tech'].map((m) => {
                  const act = on && active.mode === m
                  return (
                    <button key={m} onClick={(e) => { e.stopPropagation(); onPick(name, m) }}
                      className={`flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs transition-colors ${act ? 'bg-brand font-bold text-white' : 'bg-surface2/60 text-muted hover:bg-brand/15 hover:text-brand-light'}`}>
                      <Ico k={m} s={17} />{MODES.find((x) => x[0] === m)[1]}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
        {!list.length && <EmptyState t="صنعتی پیدا نشد" d="عبارت دیگری را جستجو کنید" />}
      </div>
    </div>
  )
}

/* ---------- left panel: one industry ---------- */
export function IndustryView({ view, setView, pick, dark }) {
  const { name, mode } = view
  const rows = useMemo(() => industrySymbols(name), [name])
  const [sorted, st, tog] = useSort(rows, { s: (x) => x.s, last: (x) => x.lc, close: (x) => x.cc, key: (x) => (x.key ? 1 : 0) })
  const pseudo = useMemo(() => ({ s: name, n: 'شاخص ' + name, p: 400000 + (name.length * 37919) % 500000, c: 1.2 }), [name])
  const flow = INDUSTRIES.find((i) => i[0] === name)?.[1] ?? 0
  const up = rows.filter((r) => r.lc >= 0).length
  const pc = (v) => <span className={`num text-[11px] ${v >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">({v >= 0 ? '' : '−'}{fa(Math.abs(v), 2)}٪)</span>
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line px-5 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-extrabold">{name}</h2>
          <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
            <span>{flow >= 0 ? 'ورود' : 'خروج'} پول حقیقی <b className={`num ${flow >= 0 ? 'text-up' : 'text-down'}`}>{big(Math.abs(flow))}</b></span>
            <span><b className="num text-ink">{fa(rows.length)}</b> نماد · <b className="num text-up">{fa(up)}</b> مثبت · <b className="num text-down">{fa(rows.length - up)}</b> منفی</span>
          </div>
        </div>
        <div className="seg !h-9">{MODES.map(([k, t]) => (
          <button key={k} onClick={() => setView({ name, mode: k })} className="seg-item !px-3">
            {mode === k && <motion.span layoutId="iv-mode" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative flex items-center gap-1.5 ${mode === k ? 'font-bold text-brand-light' : ''}`}><Ico k={k} s={13} />{t}</span>
          </button>
        ))}</div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={name + mode} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, transition: { duration: .06 } }} transition={{ duration: .18 }} className="flex min-h-0 flex-1 flex-col">
          {mode === 'comments' ? <div className="scroll-y min-h-0 flex-1"><Opinions sym={pseudo} /></div>
            : mode === 'trend' ? <div className="min-h-0 flex-1"><MarketTrend /></div>
            : mode === 'tech' ? <div className="min-h-0 flex-1 p-4" data-chart><div className="h-full overflow-hidden rounded-2xl border border-line"><TVChart sym={pseudo} dark={dark} technical /></div></div>
            : <>
              <div className="grid shrink-0 grid-cols-[1fr_140px_140px_90px] gap-2 border-b border-line bg-surface2 px-5 py-2 text-[11px] text-muted">
                <SortHead label="نماد" k="s" s={st} toggle={tog} align="start" /><SortHead label="آخرین قیمت" k="last" s={st} toggle={tog} /><SortHead label="قیمت پایانی" k="close" s={st} toggle={tog} /><SortHead label="تاثیرگذار در شاخص" k="key" s={st} toggle={tog} />
              </div>
              <div className="scroll-y min-h-0 flex-1">
                {sorted.map((x, i) => (
                  <motion.button key={x.s} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * .02 }}
                    onClick={() => (x.real ? pick(x.real) : toast(`صفحه نماد ${x.s} در داده نمونه نیست`, 'info'))}
                    className="grid w-full grid-cols-[1fr_140px_140px_90px] items-center gap-2 border-b border-line/60 px-5 py-2.5 text-right text-sm transition-colors hover:bg-surface2/50">
                    <span className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-sm ${x.lc >= 0 ? 'bg-up' : 'bg-down'}`} /><b>{x.s}</b></span>
                    <span className="num text-center"><b className="text-xs">{fa(x.last)}</b> {pc(x.lc)}</span>
                    <span className="num text-center"><b className="text-xs">{fa(x.close)}</b> {pc(x.cc)}</span>
                    <span className="text-center text-brand-light">{x.key ? '★' : ''}</span>
                  </motion.button>
                ))}
              </div>
            </>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
