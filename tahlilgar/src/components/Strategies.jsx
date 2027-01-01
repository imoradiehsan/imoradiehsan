import { needPlan, tfNeed } from '../data/session'
import { atLimit, spend, leftToday } from '../data/session'
import { useSort, SortHead } from './sort'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { fa, digits, SYMBOLS } from '../data/market'
import { Modal, Dropdown } from './SitePanel'
import { DatePicker, jp, TODAY, key } from './MarketTrend'
import { AnimatePresence } from 'framer-motion'
import { toast } from './Toast'
import EmptyState from './Empty'
import Tooltip from './Tooltip'
import DragRow from './DragRow'
import { FAB, FAB_TEXT, FAB_GHOST, FabBar, useFabHidden } from './Fab'
import { Post as OpinionPost } from './Social'
import { openCtx } from './Shortcuts'

// Strategy writing (same flow as filters, plus buy/sell conditions): my filters and the marketplace of top filters on the right, the chosen filter's details on the left.
// backtest date older than the plan allows → upgrade prompt
const tooOld = (d) => { const t = jp(TODAY); return atLimit('backtest', Math.max(0, (t.y - d.y) * 12 + t.m - d.m + (d.d < t.d ? 1 : 0) - 1)) }
let st = { sel: 'm1', tab: 'mine', mine: null, rated: {}, bought: {}, extra: {}, val: null, quota: {}, conds: {}, meta: {}, run: null, live: {} }
const subs = new Set()
const setSt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useSt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)

const MINE = [
  { id: 'm1', t: 'مارابوزو', n: 2, d: '۱۴۰۵/۰۹/۲۸', desc: 'خرید با شکست مقاومت و فروش با شکست حمایت کوتاه‌مدت.', buy: 1, sell: 1 },
  { id: 'm2', t: 'مک دی', n: 6, bought: true, d: '۱۴۰۵/۰۹/۲۰', desc: 'ورود با تقاطع صعودی MACD و خروج با تقاطع نزولی آن.', buy: 5, sell: 1 },
  { id: 'm3', t: 'تست', n: 2, d: '۱۴۰۵/۰۹/۱۲', desc: 'استراتژی آزمایشی برای بررسی شرط‌ها.', buy: 1, sell: 1 },
]
// fictional marketplace
const TOP = [
  { id: 't1', t: 'شروع روند بلند مدتی', u: 'بورس‌یار', d: '۴ روز پیش', r: 0, v: 0, runs: '+۱۰', n: 5, buy: 3, sell: 2, price: 0, ret: 52.08, desc: 'شروع روند بلند مدتی' },
  { id: 't2', t: 'نسخه اول صندوق‌ها', u: 'سهم‌شناس', d: '۱۴۰۴/۱۲/۰۳', r: 4.38, v: 8, runs: '+۱۰', n: 9, buy: 6, sell: 3, price: 5000, ret: 55.78, desc: 'استفاده روی صندوق‌های سرمایه‌گذاری؛ نمونه اشتراک‌گذاری شده برای سوددهی.' },
  { id: 't3', t: 'دکتربورس غیر رایگان', u: 'نوسان‌گیر', d: '۱۴۰۰/۰۴/۳۱', r: 4.17, v: 348, runs: '+۱۰۰', n: 4, buy: 2, sell: 2, price: 0, ret: 31.4, desc: 'ورود در کف‌های معتبر و خروج در مقاومت‌ها.' },
  { id: 't4', t: 'شماره ۹۲', u: 'تحلیل‌چی', d: '۱۴۰۳/۰۱/۰۳', r: 5, v: 1, runs: 'کمتر از ۱۰', n: 5, buy: 4, sell: 1, price: 10000, ret: 129.01, desc: 'ترکیب ورود پول حقیقی و شکست مقاومت.' },
  { id: 't5', t: 'کراس طلایی', u: 'روند_صعودی', d: '۱ روز پیش', r: 4.6, v: 41, runs: '+۵۰', n: 4, buy: 2, sell: 2, price: 0, ret: 22.6, desc: 'خرید با تقاطع میانگین ۵۰ و ۲۰۰ روزه.' },
  { id: 't6', t: 'نوسان‌گیری RSI', u: 'market_fan', d: '۱۴۰۵/۰۶/۱۴', r: 4.2, v: 19, runs: '+۲۰', n: 2, buy: 1, sell: 1, price: 2000, ret: 18.3, desc: 'خرید زیر ۳۰ و فروش بالای ۷۰ RSI.' },
]
const SECTIONS = [
  ['new', 'جدیدترین استراتژی‌ها', ['t1', 't5', 't2', 't6']],
  ['pop', 'محبوب‌ترین استراتژی‌ها', ['t2', 't4', 't3', 't5']],
  ['run', 'پراجراترین استراتژی‌ها اخیر', ['t3', 't5', 't1', 't6']],
  ['ret', 'پربازده‌ترین استراتژی‌های اخیر', ['t4', 't2', 't1', 't3']],
]
const COMMENTS = {
  t8: [
    { id: 'c1', u: 'سرمایه‌گذار۲۴', t: 'سلام، استراتژی را خریدم. بهترین زمان استفاده از آن چه ساعتی است؟', d: '۱۴۰۵/۰۸/۱۴', v: 2600, up: 5, dn: 0, c: 3 },
    { id: 'c2', u: 'شاخص‌بین', t: 'با بازار منفی هم جواب می‌دهد؟', d: '۱۴۰۵/۰۳/۰۲', v: 8200, up: 12, dn: 2, c: 4 },
  ],
  t5: [{ id: 'c3', u: 'سبزپوش', t: 'برای نوسان‌گیری کوتاه‌مدت خیلی خوب است.', d: '۱۴۰۵/۰۹/۰۲', v: 1200, up: 9, dn: 1, c: 1 }],
}
const all = () => [...(st.mine || MINE), ...TOP]
const byId = (id) => all().find((f) => f.id === id)
const price = (p) => (p ? `${fa(p)} تومان` : 'رایگان')

const I = {
  play: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M10.2 8.8v6.4l5-3.2z" /></svg>,
  del: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>,
  list: <svg strokeLinejoin="round" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>,
  star: (on = true, s = 14) => <svg width={s} height={s} viewBox="0 0 24 24" fill={on ? '#F5A524' : 'none'} stroke={on ? '#F5A524' : 'currentColor'} strokeWidth="1.6" strokeLinejoin="round"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" /></svg>,
  copy: <svg strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>,
  back: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>,
}
const card = 'rounded-2xl border border-line bg-surface2/25 dark:bg-card'

function Rating({ f }) {
  return <span className="flex items-center gap-1 text-[11px] text-muted">{I.star()}{f.r ? <><b className="num text-ink">{fa(f.r, 1)}</b><span className="num">({fa(f.v)} رأی)</span></> : '-'}</span>
}

// marketplace card (used in carousels and full lists)
function TopCard({ f, wide }) {
  const { sel } = useSt()
  return (
    <button onClick={() => setSt({ sel: f.id })} className={`${card} block shrink-0 p-3 text-right transition-colors hover:border-brand/50 ${wide ? 'w-full' : 'w-64'} ${sel === f.id ? '!border-brand' : ''}`}>
      <div className="flex items-start justify-between gap-2"><b className="line-clamp-1 text-[13px]">{f.t}</b><Rating f={f} /></div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-muted"><span>{f.u} <i className="mx-1 opacity-50">|</i>{f.d}</span><span className="flex items-center gap-1">{I.play}<span className="num">{f.runs} اجرا</span></span></div>
      <div className="mt-1.5 flex items-center justify-between text-[11px]"><b className={f.price ? 'num' : 'text-up'}>{price(f.price)}</b><span className="flex items-center gap-1 text-muted">{I.list}<span className="num">{fa(f.buy ?? f.n)} شرط خرید · {fa(f.sell ?? 0)} شرط فروش</span></span></div>
    </button>
  )
}

export function StrategySide({ push }) {
  const { tab, sel, mine, live } = useSt()
  const list = mine || MINE
  const [liveDlg, setLiveDlg] = useState(null)
  const sideRef = useRef(null), sideHidden = useFabHidden(sideRef)
  const [runMenu, setRunMenu] = useState(false), [common, setCommon] = useState(null), [newMenu, setNewMenu] = useState(false), [codeDlg, setCodeDlg] = useState(false), [code, setCode] = useState('')
  return (
    <div ref={sideRef} className="relative flex h-full flex-col">
      <CommonRun mode={common} list={list} close={() => setCommon(null)} />
      <RunResult />
      <LiveStart id={liveDlg} close={() => setLiveDlg(null)} onStart={(r) => { if (atLimit('liveStrategy', Object.values(live).flat().length)) return; setSt({ live: { ...live, [liveDlg]: [...(live[liveDlg] || []), { id: Date.now(), ...r }] } }); setLiveDlg(null); toast('استراتژی زنده شروع شد') }} />
      <Modal side open={codeDlg} onClose={() => setCodeDlg(false)} title="ثبت کد استراتژی اشتراکی">
        <form onSubmit={(e) => { e.preventDefault(); const c = code.trim().toUpperCase(); if (!c || atLimit('strategy', list.length)) return; const id = 'c' + Date.now(); setSt({ mine: [{ id, t: `استراتژی ${c}`, n: 3, code: c }, ...list], sel: id }); setCode(''); setCodeDlg(false); toast('استراتژی به استراتژی‌های من اضافه شد') }}>
          <p className="text-xs leading-6 text-muted">کد استراتژی‌ای را که با شما به اشتراک گذاشته شده وارد کنید تا به استراتژی‌های شما اضافه شود.</p>
          <input autoFocus value={code} onChange={(e) => setCode(e.target.value)} dir="ltr" placeholder="مثلاً FVIL98" className="mt-3 h-11 w-full rounded-xl border border-line bg-surface2/40 px-3 text-center font-mono text-sm tracking-widest outline-none placeholder:font-sans placeholder:tracking-normal focus:border-brand" />
          <div className="mt-4 flex gap-2"><button type="button" onClick={() => setCodeDlg(false)} className="h-10 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button disabled={!code.trim()} className="h-10 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-40">ثبت کد</button></div>
        </form>
      </Modal>
      <div className="grid shrink-0 grid-cols-2 border-b border-line">
        {[['mine', 'استراتژی‌های من'], ['top', 'استراتژی‌های برتر']].map(([k, t]) => (
          <button key={k} onClick={() => setSt({ tab: k, sel: k === 'mine' ? list[0]?.id : 't1' })} className={`relative py-3 text-sm ${tab === k ? 'font-bold text-brand-light' : 'text-muted hover:text-ink'}`}>
            <span className="grid"><b className="invisible col-start-1 row-start-1 font-bold">{t}</b><span className="col-start-1 row-start-1">{t}</span></span>
            {tab === k && <motion.span layoutId="fl-tab" className="absolute inset-x-6 -bottom-px h-0.5 rounded-full bg-brand-light" />}
          </button>))}
      </div>
      {tab === 'mine' ? (
        <>
          <div className="scroll-y min-h-0 flex-1 space-y-2 p-3 pb-24">
            {list.map((f) => (<div key={f.id}>
              <div role="button" onClick={() => setSt({ sel: f.id })} className={`${card} flex cursor-pointer items-center gap-2 p-3 transition-colors hover:border-brand/50 ${sel === f.id ? '!border-brand' : ''}`}>
                <div className="min-w-0 flex-1"><b className="block truncate text-[13px]">{f.t}</b>
                  <span className="mt-1 flex items-center gap-2 text-[11px] text-muted"><span className="num">{fa(f.buy ?? f.n)} شرط خرید · {fa(f.sell ?? 0)} شرط فروش</span>{f.bought && <><i className="h-3 w-px bg-line" /><span>خریداری شده</span></>}</span></div>
                <button title="اجرای زنده" aria-label="اجرای زنده" onClick={(e) => { e.stopPropagation(); if (!needPlan('اجرای استراتژی زنده', 'نقره‌ای یا طلایی')) setLiveDlg(f.id) }} className={`group relative grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-down/10 ${(live[f.id] || []).length ? 'text-down' : 'text-muted hover:text-down'}`}><svg strokeLinejoin="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="2" /><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8" /></svg>{(live[f.id] || []).length > 0 && <i className="absolute right-1 top-1 h-1.5 w-1.5 animate-pulse rounded-full bg-down ring-2 ring-surface" />}</button>
                <button title="حذف" onClick={(e) => { e.stopPropagation(); const n = list.filter((x) => x.id !== f.id); setSt({ mine: n, sel: sel === f.id ? n[0]?.id : sel }); toast('استراتژی حذف شد') }} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-down/10 hover:text-down">{I.del}</button>
              </div>
              {(live[f.id] || []).length > 0 && <div className="mx-2.5 -mt-px space-y-1">{(live[f.id] || []).map((r, i) => (
                <div key={r.id} className={`flex h-11 items-center gap-2 border border-line bg-surface2/30 px-3 text-xs ${i === 0 ? 'rounded-b-xl border-t-0' : 'rounded-xl'}`}>
                  <span className="text-muted">تایم‌فریم: <b className="font-bold text-ink">{r.tf}</b></span>
                  {r.mode !== 'close' && <><i className="h-3.5 w-px bg-line" /><span className="text-muted">تناوب: <b className="num font-bold text-ink">{fa(r.every)} دقیقه</b></span></>}
                  <button title="توقف" onClick={() => { setSt({ live: { ...live, [f.id]: live[f.id].filter((x) => x.id !== r.id) } }); toast('استراتژی زنده متوقف شد') }} className="mr-auto grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-down/10 hover:text-down"><svg strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1" /></svg></button>
                  <span className="flex items-center gap-1 text-[11px] text-down/70"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-down/80" />زنده</span>
                </div>))}</div>}
            </div>))}
            {!list.length && <div className="grid h-40 place-items-center text-xs text-muted">هنوز استراتژی‌ای نساخته‌اید</div>}
          </div>
          <FabBar hidden={sideHidden && !newMenu && !runMenu} className="left-5 flex-row-reverse [&>*]:pointer-events-auto">
            <div className="relative">
              <button title="استراتژی جدید" aria-label="استراتژی جدید" onClick={() => setNewMenu(!newMenu)} className={`${FAB_TEXT} transition-all ${newMenu ? '!bg-brand-dark' : ''}`}><svg strokeLinejoin="round" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={`transition-transform ${newMenu ? 'rotate-45' : ''}`}><path d="M12 5v14M5 12h14" /></svg>استراتژی جدید</button>
              <AnimatePresence>{newMenu && <>
                <div className="fixed inset-0 z-40" onClick={() => setNewMenu(false)} />
                <motion.div initial={{ opacity: 0, y: 6, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: .97 }} transition={{ duration: .14 }}
                  className="glass absolute bottom-14 left-0 z-50 w-72 max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-2xl">
                  {[['ساخت استراتژی شخصی جدید', 'شرط‌ها را خودتان بچینید', 'M12 5v14M5 12h14', () => { if (atLimit('strategy', list.length)) return; const id = 'n' + Date.now(); setSt({ mine: [{ id, t: 'استراتژی جدید', n: 0, d: '۱۴۰۵/۱۰/۰۵' }, ...list], sel: id }) }], ['ثبت کد استراتژی اشتراکی', 'استراتژی‌ای که کدش را دارید اضافه کنید', 'M9 7H6a3 3 0 0 0 0 6h3M15 7h3a3 3 0 0 1 0 6h-3M8 10h8', () => !atLimit('strategy', list.length) && setCodeDlg(true)]].map(([t, d, path, fn]) => (
                    <button key={t} onClick={() => { setNewMenu(false); fn() }} className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right transition-colors hover:bg-surface2/60">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-light"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d={path} /></svg></span>
                      <span className="min-w-0"><b className="block text-[13px]">{t}</b><span className="text-[11px] text-muted">{d}</span></span>
                    </button>))}
                </motion.div></>}</AnimatePresence>
            </div>
            <div>
              <button onClick={() => setRunMenu(!runMenu)} title="اجرای مشترک" aria-label="اجرای مشترک" className={`${FAB_GHOST} ${runMenu ? '!border-brand !text-brand-light' : ''}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6.5v11l8.5-5.5z" /><path d="M5.5 7v10" /></svg></button>
              <AnimatePresence>{runMenu && <>
                <div className="fixed inset-0 z-40" onClick={() => setRunMenu(false)} />
                <motion.div initial={{ opacity: 0, y: 6, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: .97 }} transition={{ duration: .14 }}
                  className="glass absolute bottom-14 left-0 z-50 w-72 max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-2xl">
                  <div className="px-2.5 pb-1.5 pt-1 text-[11px] text-muted">اجرای همه استراتژی‌های من</div>
                  {[['خروجی مشترک استراتژی‌ها', 'نمادهایی که در همه استراتژی‌ها هستند'], ['خروجی مشترک با تایم‌فریم متفاوت', 'هر استراتژی با تایم‌فریم خودش']].map(([t, d]) => (
                    <button key={t} onClick={() => { setRunMenu(false); setCommon(t === 'خروجی مشترک استراتژی‌ها' ? 'same' : 'mixed') }} className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right transition-colors hover:bg-surface2/60">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-light">{I.play}</span>
                      <span className="min-w-0"><b className="block text-[13px]">{t}</b><span className="text-[11px] text-muted">{d}</span></span>
                    </button>))}
                </motion.div></>}</AnimatePresence>
            </div>
          </FabBar>
        </>
      ) : (
        <div className="scroll-y min-h-0 flex-1 py-3">
          {SECTIONS.map(([k, t, ids]) => (
            <section key={k} className="mb-4">
              <div className="mb-2 flex items-center justify-between px-3"><b className="text-[13px]">{t}</b>
                <button onClick={() => push({ k: 'slist', sec: k, title: t })} className="flex items-center gap-0.5 text-[11px] text-muted hover:text-brand-light">بیشتر{I.back}</button></div>
              <DragRow wheel={false} className="gap-2 px-3 pb-1">{ids.map((id) => <TopCard key={id} f={byId(id)} />)}</DragRow>
            </section>))}
        </div>
      )}
    </div>
  )
}

// "more" page in the right panel: the whole section as a list
export function StrategyList({ sec }) {
  const ids = SECTIONS.find((x) => x[0] === sec)[2]
  const rest = TOP.filter((f) => !ids.includes(f.id)).map((f) => f.id)
  const order = sec === 'pop' ? [...TOP].sort((a, b) => b.r - a.r).map((f) => f.id) : sec === 'new' ? TOP.map((f) => f.id) : [...ids, ...rest]
  return <div className="space-y-2 p-3">{[...new Set(order)].map((id) => <TopCard key={id} f={byId(id)} wide />)}</div>
}

const sym0 = 'اروند'
const topRet = (f) => { const r = rng(f.id.length * 977 + f.t.length * 31); return ['غبهار', 'تکنار', 'غفارس', 'دیران', 'دتولید'].map((x, i) => [x, +(4100 - i * 700 - r() * 400).toFixed(2), 1 + Math.floor(r() * 2)]).sort((a, b) => b[1] - a[1]) }
export function StrategyView() {
  const { sel, rated, bought, extra, val, quota } = useSt()
  const f = byId(sel) || MINE[0]
  const own = !!(useSt().mine || MINE).find((x) => x.id === f.id)
  const [txt, setTxt] = useState('')
  const left = quota[f.id] ?? 10
  const [pick, setPick] = useState(false)
  const [stars, setStars] = useState(0), [hover, setHover] = useState(0), [allC, setAllC] = useState(false)
  useEffect(() => { setStars(0); setHover(0) }, [f.id])
  const run = (d) => (tooOld(d) ? null : left > 0 ? setSt({ val: { id: f.id, date: d }, quota: { ...quota, [f.id]: left - 1 } }) : toast('سقف ۱۰ بار اعتبارسنجی این استراتژی تمام شده است'))
  const comments = [...(COMMENTS[f.id] || []), ...(extra[f.id] || [])].map((c) => ({ ...c, kind: 'pub' }))
  const has = own || bought[f.id] || !f.price
  const code = 'S' + (f.id.length * 1373 + f.t.length * 97).toString(36).toUpperCase().padStart(5, '0')
  if (own) return <FilterEditor key={f.id} f={f} />
  const [tRows, tSo, tTg] = useSort(f.ret != null ? topRet(f) : [], { 0: (x) => x[0], 1: (x) => x[1], 2: (x) => x[2] })
  return (
    <div className="flex h-full flex-col">
      <div className="scroll-y min-h-0 flex-1 space-y-3 px-6 py-5">
        {/* info: one compact card */}
        <div className={`${card} p-4`}>
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-light to-brand-dark text-xs font-bold text-white">{(own ? 'احسان مرادی' : f.u)[0]}</span>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-bold leading-7">{f.t}</h1>
              <span className="text-[11px] text-muted">{own ? 'احسان مرادی' : f.u} · <span className="num">{f.d}</span></span>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${has ? 'bg-up/10 text-up' : 'bg-[#F5A524]/10 text-[#F5A524]'}`}>{has ? 'قابل مشاهده' : 'پنهان'}</span>
          </div>
          {f.desc && f.desc !== f.t && <p className="mt-3 text-sm leading-7 text-ink/90">{f.desc}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            {!own && <span className="flex items-center gap-1 rounded-lg bg-surface2/50 px-2 py-1"><Rating f={f} /></span>}
            {!own && <span className="flex items-center gap-1 rounded-lg bg-surface2/50 px-2 py-1 text-muted">{I.play}<span className="num">{f.runs} اجرا</span></span>}
            <span className="num rounded-lg bg-surface2/50 px-2 py-1 text-muted">{fa(f.buy ?? f.n)} شرط خرید · {fa(f.sell ?? 0)} شرط فروش</span>
            <span className="mr-auto flex items-center gap-1.5 rounded-lg bg-surface2/50 px-2 py-0.5 text-muted">کد <button onClick={() => { navigator.clipboard?.writeText(code); toast('کد استراتژی کپی شد') }} title="کپی کد" className="flex items-center gap-2 text-ink hover:text-brand-light"><b dir="ltr" className="font-mono tracking-wider">{code}</b>{I.copy}</button></span>
          </div>
        </div>
        {!own && <>
          {/* validation */}
          <div className={`${card} flex items-center justify-between gap-4 p-4`}>
            <div><b className="flex items-center gap-1.5 text-sm">اعتبارسنجی استراتژی<span className="group relative grid h-5 w-5 cursor-help place-items-center rounded-full text-brand-light"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5v.5" /></svg><Tooltip title="اعتبارسنجی" text="خروجی استراتژی را در یک تاریخ گذشته ببینید تا قبل از خرید بدانید چه نمادهایی را پیدا می‌کرد. برای هر استراتژی حداکثر ۱۰ بار." wide /></span></b><p className="mt-1 text-xs text-muted">حتماً قبل از خرید، استراتژی را اعتبارسنجی کنید. <span className="num">{fa(left)}</span> بار باقی‌مانده</p></div>
            <div className="relative shrink-0"><button onClick={() => (left > 0 ? setPick(!pick) : toast('سقف ۱۰ بار اعتبارسنجی این استراتژی تمام شده است'))} className="flex shrink-0 items-center gap-1 rounded-xl border border-brand/50 px-4 py-2 text-xs font-bold text-brand-light hover:bg-brand/10">اعتبارسنجی{I.back}</button>
              <AnimatePresence>{pick && <DatePicker value={back(1)} onPick={(j) => run(j)} close={() => setPick(false)} />}</AnimatePresence></div>
          </div>
          {/* returns */}
          {f.ret != null && <div className={`${card} p-4`}>
            <div className="flex items-center justify-between text-sm"><b>بازده استراتژی برای {sym0}</b><span className="num font-bold text-up">٪{fa(f.ret, 2)}</span></div>
            <p className="mt-3 text-xs text-muted">پربازده‌ترین نمادهای این استراتژی</p>
            <table className="mt-2 w-full text-xs"><thead className="text-[11px] text-muted"><tr><th className="py-2 text-right font-medium"><SortHead label="نماد" k="0" s={tSo} toggle={tTg} align="start" /></th><th className="font-medium"><SortHead label="سود" k="1" s={tSo} toggle={tTg} /></th><th className="font-medium"><SortHead label="تعداد معامله" k="2" s={tSo} toggle={tTg} align="end" /></th></tr></thead>
              <tbody className="divide-y divide-line">{tRows.map(([s1, p1, n1]) => <tr key={s1}><td className="py-2.5 font-bold">{s1}</td><td className="num text-center text-up">٪{fa(p1, 2)}</td><td className="num text-left">{fa(n1)}</td></tr>)}</tbody></table>
          </div>}
          {/* rating */}
          <div className={`${card} p-4`}>
            <b className="text-sm">امتیاز دهی</b><p className="mt-1 text-xs text-muted">لطفاً امتیاز خود را در رابطه با استراتژی خریداری شده با ثبت رأی نشان دهید.</p>
            <div className="mt-4 flex justify-around" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => { const on = (hover || stars || rated[f.id] || 0) >= n; return <button key={n} onMouseEnter={() => has && setHover(n)} onClick={() => { if (!has) return toast('برای امتیاز دادن ابتدا استراتژی را بخرید'); setStars(n) }} className={`transition-transform hover:scale-110 ${on ? 'text-[#F5A524]' : 'text-muted'}`}>{I.star(on, 30)}</button> })}
            </div>
            <button disabled={!stars} onClick={() => { setSt({ rated: { ...rated, [f.id]: stars } }); setStars(0); toast('رأی شما ثبت شد') }} className="mt-4 h-10 w-full rounded-xl border border-brand/50 text-sm font-medium text-brand-light transition-colors hover:bg-brand/10 disabled:opacity-40 disabled:hover:bg-transparent">{rated[f.id] && !stars ? 'رأی شما ثبت شده است' : 'ثبت رأی'}</button>
          </div>
          {/* comments */}
          <div className={`${card} p-4`}>
            <div className="flex items-center justify-between"><b className="text-sm">نظرات <span className="num font-normal text-muted">({fa(comments.length)})</span></b>
              <button onClick={() => setAllC(true)} className="flex items-center gap-0.5 text-xs text-muted hover:text-brand-light">بیشتر<svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m15 6-6 6 6 6" /></svg></button></div>
            <div className="mt-3 space-y-3">
              {comments.length ? comments.slice(-2).map((c) => <OpinionPost key={c.id} p={c} me="" toggle onMenu={(p) => openCtx(window.event, [{ t: 'مشاهده پروفایل', run: () => window.dispatchEvent(new CustomEvent('open-user', { detail: p.u })) }, { t: 'کپی متن', run: () => navigator.clipboard?.writeText(p.t).then(() => toast('متن کپی شد')) }, '-', { t: 'گزارش', danger: true, run: () => toast('گزارش شما ثبت شد و بررسی می‌شود') }], p.u)} />) : <div className="py-6 text-center text-xs text-muted">هنوز نظری ثبت نشده است!</div>}
            </div>
          </div>
          <Modal side bare open={allC} onClose={() => setAllC(false)} title={`نظرات ${f.t}`}>
            <div className="flex h-full flex-col">
              <div className="scroll-y min-h-0 flex-1 space-y-3 p-5">{comments.length ? comments.map((c) => <OpinionPost key={c.id} p={c} me="" toggle onMenu={(p) => openCtx(window.event, [{ t: 'مشاهده پروفایل', run: () => window.dispatchEvent(new CustomEvent('open-user', { detail: p.u })) }, { t: 'کپی متن', run: () => navigator.clipboard?.writeText(p.t).then(() => toast('متن کپی شد')) }, '-', { t: 'گزارش', danger: true, run: () => toast('گزارش شما ثبت شد و بررسی می‌شود') }], p.u)} />) : <div className="py-10 text-center text-xs text-muted">هنوز نظری ثبت نشده است!</div>}</div>
              <div className="border-t border-line p-4">
            <form onSubmit={(e) => { e.preventDefault(); if (!txt.trim()) return; setSt({ extra: { ...extra, [f.id]: [...(extra[f.id] || []), { id: 'x' + Date.now(), u: 'علی_رضایی', t: txt.trim(), d: 'همین حالا', v: 1, up: 0, dn: 0, c: 0 }] } }); setTxt('') }} className="flex gap-2">
              <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="نظر خود را بنویسید…" className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand" />
              <button className="h-10 rounded-xl bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark">ارسال</button>
            </form>
              </div>
            </div>
          </Modal>
        </>}
      </div>
      <Modal side bare open={val?.id === f.id} onClose={() => setSt({ val: null })} title={`اعتبارسنجی ${f.t}`}>
        {val?.id === f.id && <ValResult f={f} v={val.date} left={left} rerun={run} />}
      </Modal>
      {/* action bar */}
      <div className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-t border-line px-6">
        {own ? <span className="text-xs text-muted">آخرین ویرایش: <span className="num">{f.d}</span></span> : <b className={`text-base ${f.price ? 'num' : 'text-up'}`}>{price(f.price)}</b>}
        {has
          ? <button onClick={() => toast(`استراتژی «${f.t}» اجرا شد`)} className="flex h-10 w-64 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white hover:bg-brand-dark">{I.play}اجرای استراتژی</button>
          : <button onClick={() => { setSt({ bought: { ...bought, [f.id]: true } }); toast('استراتژی خریداری شد') }} className="h-11 w-64 rounded-xl bg-brand font-bold text-white hover:bg-brand-dark">خرید استراتژی</button>}
      </div>
    </div>
  )
}

// --- validation: run the filter on a past date and see how its picks did since ---
const PERIODS = ['یک هفته', 'یک ماه', 'سه ماه', 'شش ماه', 'یک سال', 'تا امروز']
function rng(seed) { let r = seed % 233280 || 1; return () => ((r = (r * 9301 + 49297) % 233280) / 233280) }
const pct = (v) => <span dir="ltr" className={`num ${v < 0 ? 'text-down' : 'text-up'}`}>{v < 0 ? '−' : '+'}{fa(Math.abs(v), 2)}٪</span>

function ValResult({ f, v, left, back: goBack, rerun }) {
  const [rep, setRep] = useState(null)
  const [cal, setCal] = useState(false)
  const seed = [...(f.id + key(v))].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)
  const rows = (() => { const R = rng(seed); const syms = [...SYMBOLS].sort(() => R() - .5).slice(0, 14 + Math.floor(R() * 10)); return syms.map((x) => { const mx = 15 + R() * 60, cur = mx - R() * 14, dd = R() < .2 ? -(R() * 6) : R() * 3; return { s: x.s, cur, mx, dd } }) })()
  const repRows = rep && (() => { const R = rng(seed + rep.s.length * 97); let acc = 0, mx = 0; return PERIODS.map((t, i) => { acc += i === 0 ? 3 + R() * 7 : R() * 12; mx = Math.max(mx, acc + R() * 4); return [t, acc, mx, R() * 3] }) })()
  const [vRows, vSo, vTg] = useSort(rows, { s: (r) => r.s, cur: (r) => r.cur, mx: (r) => r.mx, dd: (r) => r.dd })
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3 text-xs text-muted">
        <span>تاریخ اجرا <b className="num text-ink">{digits(key(v))}</b></span><i className="h-3 w-px bg-line" />
        <span><b className="num text-ink">{fa(rows.length)}</b> نماد</span><i className="h-3 w-px bg-line" />
        <span>روزانه</span><span className="flex-1" />
        <span className="rounded-md bg-surface2 px-2 py-0.5">اعتبارسنجی باقی‌مانده <b className="num text-ink">{fa(left)}</b> از <span className="num">{fa(10)}</span></span>
      </div>
          <table className="w-full text-sm">
            <thead className="glass-bar sticky top-0 z-10 bg-surface text-[11px] text-muted shadow-[0_1px_0_rgb(var(--line))]"><tr>{[['نماد', 's'], ['سود فعلی', 'cur'], ['بیشترین سود', 'mx'], ['بیشترین ضرر', 'dd'], ['', null]].map(([h, k], i) => <th key={h + i} className={`py-2.5 font-normal ${i ? 'px-2 text-center' : 'px-5 text-right'}`}>{k ? <SortHead label={h} k={k} s={vSo} toggle={vTg} align={i ? 'center' : 'start'} /> : h}</th>)}</tr></thead>
            <tbody>
              {vRows.map((r) => [
                <tr key={r.s} onClick={() => setRep(rep?.s === r.s ? null : r)} className={`cursor-pointer border-t border-line/60 hover:bg-surface2/40 ${rep?.s === r.s ? 'bg-brand/10' : ''}`}>
                  <td className="px-5 py-2.5"><b className="flex items-center gap-2"><i className={`h-2 w-2 rounded-sm ${r.cur >= 0 ? 'bg-up' : 'bg-down'}`} />{r.s}</b></td>
                  <td className="px-2 text-center">{pct(r.cur)}</td><td className="px-2 text-center">{pct(r.mx)}</td><td className="px-2 text-center">{pct(r.dd)}</td>
                  <td className="px-2 text-center"><button onClick={(e) => { e.stopPropagation(); setRep(rep?.s === r.s ? null : r) }} title="گزارش دقیق" className="rounded-lg p-1.5 text-muted hover:bg-brand/10 hover:text-brand-light"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 17v-3M12 17v-6M15 17v-4" /></svg></button></td>
                </tr>,
                rep?.s === r.s && <tr key={r.s + '-rep'} className="bg-surface2/30"><td colSpan={5} className="px-5 pb-3 pt-1">
                  <b className="mb-2 block text-xs">بازده مقطعی {r.s}</b>
                  <table className="w-full overflow-hidden rounded-xl text-xs">
                    <thead className="bg-surface2/60 text-[11px] text-muted"><tr>{['دوره', 'انتهای دوره', 'بیشترین سود', 'بیشترین زیان'].map((h, i) => <th key={h} className={`px-3 py-2 font-normal ${i ? 'text-center' : 'text-right'}`}>{h}</th>)}</tr></thead>
                    <tbody>{repRows.map(([t, a2, m, l]) => <tr key={t} className="border-t border-line/60"><td className="px-3 py-2">{t}</td><td className="text-center">{pct(a2)}</td><td className="text-center">{pct(m)}</td><td className="text-center">{pct(l)}</td></tr>)}</tbody>
                  </table></td></tr>])}
            </tbody>
          </table>
    </div>
  )
}

// date picker for validation, in the app's own style
const back = (n) => { const d = new Date(TODAY); d.setDate(d.getDate() - n); while ((d.getDay() + 1) % 7 >= 5) d.setDate(d.getDate() - 1); return jp(d) }
const QUICK = [['۱ هفته پیش', 7], ['۱ ماه پیش', 30], ['۳ ماه پیش', 91], ['۶ ماه پیش', 182], ['۱ سال پیش', 365]]

// shared output of several of my filters: pick up to 5, a timeframe and a date, then see the symbols they all return
const TFS = ['روزانه', 'هفتگی', '۱ ساعته', '۴ ساعته'].map((x) => [x, x])
function CommonRun({ mode, list, close }) {
  const [tf, setTf] = useState('روزانه'), [tfs, setTfs] = useState({}), [date, setDate] = useState(null), [cal, setCal] = useState(false), [picked, setPicked] = useState([]), [res, setRes] = useState(null)
  useEffect(() => { if (mode) { setPicked([]); setRes(null); setDate(null); setTfs({}) } }, [mode])
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 5 ? (toast('حداکثر ۵ استراتژی'), p) : [...p, id]))
  const run = () => {
    const seed = [...(picked.join('') + tf + (date ? key(date) : 't') + JSON.stringify(tfs))].reduce((a, c) => a * 31 + c.charCodeAt(0), 11)
    const R = rng(seed); setRes([...SYMBOLS].sort(() => R() - .5).slice(0, Math.max(0, 7 - picked.length + Math.floor(R() * 3))))
  }
  const row = 'flex items-center justify-between gap-3 py-2'
  return (
    <Modal side bare open={!!mode} onClose={close} title={mode === 'mixed' ? 'خروجی مشترک با تایم‌فریم متفاوت' : 'خروجی مشترک استراتژی‌ها'}>
      <div className="flex h-full flex-col">
        {res ? (
          <div className="scroll-y min-h-0 flex-1 p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-lg bg-surface2/50 px-2 py-1 text-muted">{date ? digits(key(date)) : 'امروز'}</span>
              {mode === 'same' && <span className="rounded-lg bg-surface2/50 px-2 py-1 text-muted">{tf}</span>}
              <span className="num rounded-lg bg-surface2/50 px-2 py-1 text-muted">{fa(picked.length)} استراتژی</span>
              <span className="num mr-auto rounded-lg bg-brand/15 px-2 py-1 font-bold text-brand-light">{fa(res.length)} نماد مشترک</span>
            </div>
            {res.length ? <div className="divide-y divide-line rounded-2xl border border-line">{res.map((x) => (
              <div key={x.s} className="flex items-center gap-3 px-4 py-3"><div className="min-w-0 flex-1"><b className="text-sm">{x.s}</b><div className="truncate text-[11px] text-muted">{x.n}</div></div>
                <span className="num text-sm">{fa(x.p)}</span><span className={`num w-16 text-left text-xs font-bold ${x.c >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{x.c >= 0 ? '+' : ''}{fa(x.c, 2)}٪</span></div>))}</div>
              : <div className="grid h-40 place-items-center text-xs text-muted">نماد مشترکی بین این استراتژی‌ها پیدا نشد</div>}
          </div>
        ) : (
          <div className="scroll-y min-h-0 flex-1 p-5">
            <p className="text-xs leading-6 text-muted">حداکثر ۵ استراتژی را انتخاب کنید تا نمادهایی که در خروجی همه آن‌ها مشترک هستند را ببینید.</p>
            <div className="mt-3 divide-y divide-line">
              {mode === 'same' && <div className={row}><span className="text-sm">تایم‌فریم</span><div className="w-40"><Dropdown value={tf} options={TFS} onChange={setTf} full small /></div></div>}
              <div className={row}><span className="text-sm">تاریخ</span>
                <div className="relative w-40"><button onClick={() => setCal(!cal)} className="flex h-9 w-full items-center justify-between rounded-xl border border-line bg-surface2/40 px-3 text-xs"><span className="num">{date ? digits(key(date)) : 'امروز'}</span>{I.cal || null}</button>
                  <AnimatePresence>{cal && <DatePicker value={date || back(0)} onPick={(d) => { setDate(d); setCal(false) }} close={() => setCal(false)} />}</AnimatePresence></div></div>
            </div>
            <div className="mb-2 mt-5 flex items-center justify-between text-xs"><b>انتخاب استراتژی</b><span className="num text-muted">{fa(picked.length)} از ۵</span></div>
            <div className="space-y-1.5">
              {list.map((f) => { const on = picked.includes(f.id); return (
                <div key={f.id} className={`flex items-center gap-3 rounded-xl border px-3 py-2 transition-colors ${on ? 'border-brand/50 bg-brand/10' : 'border-line'}`}>
                  <button onClick={() => toggle(f.id)} className="flex min-w-0 flex-1 items-center gap-3 text-right">
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${on ? 'border-brand bg-brand text-white' : 'border-line'}`}>{on && <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg>}</span>
                    <span className="truncate text-sm">{f.t}</span>
                  </button>
                  {mode === 'mixed' && on && <div className="w-28"><Dropdown value={tfs[f.id] || 'روزانه'} options={TFS} onChange={(v) => setTfs({ ...tfs, [f.id]: v })} full small /></div>}
                </div>) })}
            </div>
          </div>
        )}
        <div className="flex gap-2 border-t border-line p-4">
          {res && <button onClick={() => setRes(null)} className="h-11 flex-1 rounded-xl border border-line px-4 text-sm font-bold hover:border-brand/40">تغییر انتخاب‌ها</button>}
          {!res && <button disabled={picked.length < 2} onClick={run} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-40">{picked.length < 2 ? 'حداقل ۲ استراتژی انتخاب کنید' : 'اجرای استراتژی‌ها'}</button>}
        </div>
      </div>
    </Modal>
  )
}

// ---- filter editor (my filters) ----
// condition: a = title, t = sentence with {key} slots, f = editable fields [key, label], v = values, s = shift days
const TR = (dir) => ({ t: `به مدت {d} روز با میزان دقت {acc}٪ ${dir} باشد`, f: [['d', 'بازه (روز)'], ['acc', 'میزان دقت (٪)']] })
const SEED_CONDS = {
  m1: [{ a: 'میانگین متحرک ۹ روزه', t: 'میانگین متحرک ۲۶ روزه را به سمت بالا قطع کند', s: 0 }, { a: 'نسبت حجم معاملات', t: 'به میانگین (۳۰، حجم معاملات) بیشتر از {lo} باشد', f: [['lo', 'حد پایین']], v: { lo: 1.5 }, s: 0 }],
  m2: [{ a: 'آخرین قیمت', t: 'از سقف (۱۰۰۰۰، آخرین قیمت) {p}٪ فاصله داشته باشد', f: [['p', 'درصد فاصله']], v: { p: 80 }, s: 0 }],
  m3: [{ a: 'نسبت قدرت خرید حقیقی', t: 'به قدرت فروش حقیقی بین {lo} و {hi} باشد', f: [['lo', 'حد پایین'], ['hi', 'حد بالا']], v: { lo: 1, hi: 3 }, s: 0 }, { a: 'نسبت حجم معاملات', t: 'به میانگین (۳۰، حجم معاملات) بین {lo} و {hi} باشد', f: [['lo', 'حد پایین'], ['hi', 'حد بالا']], v: { lo: 3, hi: 1000 }, s: 0 }, { a: 'آخرین قیمت بزرگ‌تر از سقف (۳۰، آخرین قیمت)', s: 0 }, { a: 'آخرین قیمت کوچک‌تر از کف (۳۰، آخرین قیمت)', s: 0 }],
  m4: [{ a: 'RSI (14,close)', ...TR('نزولی'), v: { d: 1, acc: 100 }, s: 0 }, { a: 'آخرین قیمت', ...TR('صعودی'), v: { d: 1, acc: 100 }, s: 0 }],
  m7: [{ a: 'کندل هیکین‌آشی نزولی', s: 2 }, { a: 'کندل هیکین‌آشی نزولی', s: 1 }, { a: 'کندل هیکین‌آشی صعودی', s: 0 }, { a: 'کمترین قیمت', t: 'به اندیکاتور ICHI KIJUN (20,60,120,30,close) {p}٪ نزدیک باشد', f: [['p', 'درصد نزدیکی']], v: { p: 3 }, s: 0 }],
}
const condText = (c) => (c.t || '').replace(/\{(\w+)\}/g, (_, k) => fa(c.v?.[k] ?? 0))
const toNum = (x) => parseFloat(String(x).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٬,]/g, '')) || 0
const PRESETS = [{ a: 'آخرین قیمت', t: 'بیشتر از میانگین متحرک {n} روزه باشد', f: [['n', 'تعداد روز']], v: { n: 20 } }, { a: 'نسبت حجم معاملات', t: 'به میانگین (۳۰، حجم معاملات) بین {lo} و {hi} باشد', f: [['lo', 'حد پایین'], ['hi', 'حد بالا']], v: { lo: 2, hi: 10 } }, { a: 'RSI (14,close)', t: 'کمتر از {n} باشد', f: [['n', 'مقدار']], v: { n: 30 } }, { a: 'RSI (14,close)', ...TR('صعودی'), v: { d: 3, acc: 100 } }, { a: 'کندل هیکین‌آشی صعودی' }, { a: 'MACD', t: 'خط سیگنال را به سمت بالا قطع کند' }]
const TF_CHIPS = ['۱ ساعت', '۲ ساعت', 'روزانه', 'هفتگی']
const ICO = (d, w = 18) => <svg width={w} height={w} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
const P_TRASH = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6', P_EDIT = 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4', P_SHARE = 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4'

function FilterEditor({ f }) {
  const { conds, meta, mine } = useSt()
  const [side, setSide] = useState('buy'), ck = f.id + ':' + side
  const list = conds[ck] || (side === 'buy' ? (SEED_CONDS.m1 || []) : (SEED_CONDS.m2 || []).slice(0, 1)).map((c, i) => ({ id: i + 1, ...c }))
  const m = { tf: 'روزانه', date: null, combo: '', ...(meta[ck] || {}) }
  const setList = (l) => setSt({ conds: { ...conds, [ck]: l } })
  const setM = (p) => setSt({ meta: { ...meta, [ck]: { ...m, ...p } } })
  const [tfDlg, setTfDlg] = useState(false), [tfTmp, setTfTmp] = useState(m.tf), [mins, setMins] = useState(1)
  const [cal, setCal] = useState(false), [add, setAdd] = useState(false), [ren, setRen] = useState(false), [name, setName] = useState(f.t)
  const rename = () => { const t = name.trim() || f.t; setSt({ mine: (mine || MINE).map((x) => (x.id === f.id ? { ...x, t } : x)) }); setRen(false) }
  const [shift, setShift] = useState(null), [shiftV, setShiftV] = useState('0'), [edit, setEdit] = useState(null), [vals, setVals] = useState({})
  const nextId = list.reduce((a, c) => Math.max(a, c.id), 0) + 1
  const rootRef = useRef(null), fabHidden = useFabHidden(rootRef)
  return (
    <div ref={rootRef} className="relative flex h-full flex-col">
      <div className="scroll-y min-h-0 flex-1 space-y-5 px-6 pb-24 pt-5">
        {/* title */}
        <div className="flex items-center gap-2"><h1 className="text-xl font-bold">{f.t.startsWith('استراتژی') ? f.t : `استراتژی ${f.t}`}</h1>{!f.bought && <button title="تغییر نام" onClick={() => { setName(f.t); setRen(true) }} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2/60 hover:text-ink">{ICO(P_EDIT)}</button>}<span className="mr-auto text-[11px] text-muted">{f.bought ? 'خریداری شده' : <>آخرین ویرایش: <span className="num">{f.d}</span></>}</span></div>
        {/* settings row */}
        <div className={`${card} flex flex-wrap items-center gap-4 p-3`}>
          <div className="flex flex-1 items-center gap-3"><span className="shrink-0 text-sm text-muted">تایم‌فریم</span>
            <button onClick={() => { setTfTmp(m.tf); setTfDlg(true) }} className="flex h-10 min-w-0 flex-1 items-center justify-between rounded-xl border border-line bg-surface2/40 px-3 text-sm hover:border-brand/50"><span>{m.tf}</span><svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></svg></button></div>
          <i className="hidden h-8 w-px bg-line sm:block" />
          <div className="flex flex-1 items-center gap-3"><span className="flex shrink-0 items-center gap-1 text-sm text-muted">تاریخ<span className="group relative cursor-help text-muted">{ICO('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01', 15)}<Tooltip title="تاریخ اجرا" text="استراتژی روی داده‌های همین تاریخ اجرا می‌شود. برای امروز خالی بگذارید." wide /></span></span>
            <div className="relative min-w-0 flex-1"><button onClick={() => setCal(!cal)} className="num h-10 w-full rounded-xl border border-line bg-surface2/40 px-3 text-sm hover:border-brand/50">{m.date ? digits(key(m.date)) : 'امروز'}</button>
              <AnimatePresence>{cal && <DatePicker value={m.date || back(0)} onPick={(d) => { setM({ date: d }); setCal(false) }} close={() => setCal(false)} />}</AnimatePresence></div></div>
        </div>
        {f.bought ? <div><b className="mb-2 block text-sm">شروط</b>
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#F5A524]/40 bg-[#F5A524]/10 px-4 py-6 text-center text-sm text-[#F5A524]">{ICO('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v.01M12 11v5', 22)}شروط این استراتژی پنهان شده است!<span className="text-[11px] text-[#F5A524]/80">سازنده شروط را پنهان کرده؛ فقط می‌توانید تایم‌فریم و تاریخ را تغییر دهید و آن را اجرا کنید.</span></div></div> : <>
        {/* buy / sell conditions */}
        <div className="seg !h-10 w-full">{[['buy', 'شروط خرید'], ['sell', 'شروط فروش']].map(([k, t]) => (
          <button key={k} onClick={() => setSide(k)} className="seg-item flex-1 justify-center">
            {side === k && <motion.span layoutId="st-side" className={`absolute inset-0 rounded-lg ${k === 'buy' ? 'bg-up' : 'bg-down'}`} />}
            <span className={`relative ${side === k ? 'font-bold text-white' : ''}`}>{t}</span></button>))}</div>
        {/* combo */}
        <div><b className="mb-2 block text-sm">ترکیب شروط</b>
          <input value={m.combo} onChange={(e) => setM({ combo: e.target.value })} dir="ltr" placeholder="r1 and (r2 or r3) and (not r4)" className="h-11 w-full rounded-xl border border-line bg-surface2/40 px-3 font-mono text-sm outline-none placeholder:text-muted/60 focus:border-brand" />
          <p className="mt-1.5 text-[11px] text-muted">خالی بماند یعنی همه شرط‌ها با هم (and) بررسی می‌شوند.</p></div>
        {/* conditions */}
        <div><div className="mb-2 flex items-center justify-between"><b className="text-sm">شروط</b><span className="num text-xs text-muted">{fa(list.length)} شرط</span></div>
          <div className="space-y-2">
            {list.map((c, i) => (
              <div key={c.id} className={`${card} flex items-stretch overflow-hidden`}>
                <span className="grid w-12 shrink-0 place-items-center border-l border-line font-mono text-xs text-muted">r{i + 1}</span>
                <div className="min-w-0 flex-1 px-4 py-3"><b className="block text-sm font-medium">{c.a}</b>{c.t && <span className="mt-0.5 block text-xs leading-6 text-muted">{condText(c)}</span>}</div>
                <div className="flex items-center gap-1 px-2">
                  {c.f && <button title="ویرایش شرط" onClick={() => { setEdit(c.id); setVals(Object.fromEntries(c.f.map(([k]) => [k, String(c.v?.[k] ?? '')]))) }} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2/60 hover:text-ink">{ICO(P_EDIT)}</button>}
                  <button title="حذف شرط" onClick={() => setList(list.filter((x) => x.id !== c.id))} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-down/10 hover:text-down">{ICO(P_TRASH)}</button>
                </div>
                <button onClick={() => { setShift(c.id); setShiftV(String(c.s || 0)) }} className={`group relative num grid w-12 shrink-0 place-items-center border-r border-line text-sm font-bold transition-colors hover:bg-brand/10 ${c.s ? 'text-brand-light' : 'text-brand-light/60'}`}>{fa(c.s || 0)}<Tooltip title="شیفت" text={c.s ? `این شرط ${fa(c.s)} روز قبل بررسی می‌شود` : 'بدون شیفت. برای تغییر کلیک کنید'} /></button>
              </div>))}
            {!list.length && <div className="grid h-24 place-items-center rounded-2xl border border-dashed border-line text-xs text-muted">هنوز شرطی اضافه نکرده‌اید</div>}
            <button onClick={() => setAdd(true)} className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-brand/40 text-sm font-medium text-brand-light transition-colors hover:bg-brand/10"><b className="text-lg leading-none">+</b>افزودن شرط جدید</button>
          </div></div>
        </>}
      </div>
      {/* floating actions */}
      <FabBar hidden={fabHidden} className="left-5">
        <button title="اشتراک‌گذاری کد استراتژی" onClick={() => { navigator.clipboard?.writeText('F' + f.id.toUpperCase()); toast('کد استراتژی کپی شد') }} className={FAB_GHOST}>{ICO(P_SHARE, 20)}</button>
        {!f.bought && <button disabled={!list.length} onClick={() => { if (!spend('strategyRun')) setSt({ mine: (mine || MINE).map((x) => (x.id === f.id ? { ...x, n: list.length } : x)), run: f.id }) }} className={FAB_TEXT}>{I.play}ذخیره و اجرای استراتژی</button>}
        {f.bought && <button onClick={() => { if (!spend('strategyRun')) setSt({ run: f.id }) }} className={FAB_TEXT}>{I.play}اجرای استراتژی</button>}
      </FabBar>
      <Modal side open={ren} onClose={() => setRen(false)} title="نام استراتژی" actions={<><button onClick={() => setRen(false)} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button onClick={rename} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">ذخیره</button></>}>
        <form onSubmit={(e) => { e.preventDefault(); rename() }}><input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand" /></form>
      </Modal>
      <Modal side open={shift != null} onClose={() => setShift(null)} title="ویرایش روزهای شیفت" actions={<><button onClick={() => setShift(null)} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button onClick={() => { const v = Math.max(0, Math.min(365, parseInt(String(shiftV).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) || 0)); setList(list.map((x) => (x.id === shift ? { ...x, s: v } : x))); setShift(null) }} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">ذخیره</button></>}>
        <p className="text-xs leading-6 text-muted">با تعیین شیفت می‌توانید شرط را در روزهای قبل اعمال کنید. مثلاً اگر شیفت را ۳ بگذارید، این شرط ۳ روز قبل بررسی می‌شود.</p>
        <div className="mt-4 flex items-center justify-center gap-3 text-sm"><span>شیفت</span>
          <div className="flex items-center rounded-xl border border-line bg-surface2/40">
            <button onClick={() => setShiftV(String(Math.max(0, (+shiftV || 0) - 1)))} className="grid h-10 w-10 place-items-center text-lg text-muted hover:text-ink">−</button>
            <input value={shiftV} onChange={(e) => setShiftV(e.target.value.replace(/[^0-9۰-۹]/g, ''))} inputMode="numeric" className="num h-10 w-14 bg-transparent text-center outline-none" />
            <button onClick={() => setShiftV(String(Math.min(365, (+shiftV || 0) + 1)))} className="grid h-10 w-10 place-items-center text-lg text-muted hover:text-ink">+</button>
          </div><span className="text-muted">روز</span></div>
      </Modal>
      <Modal side open={edit != null} onClose={() => setEdit(null)} title="ویرایش شرط" actions={<><button onClick={() => setEdit(null)} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button onClick={() => { setList(list.map((x) => (x.id === edit ? { ...x, v: Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, toNum(v)])) } : x))); setEdit(null) }} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">ذخیره</button></>}>
        {(() => { const c = list.find((x) => x.id === edit); if (!c) return null; return <>
          <p className="text-xs text-muted">{c.a}</p>
          <div className="mt-3 space-y-2.5">{c.f.map(([k, label]) => (
            <label key={k} className="flex items-center justify-between gap-4"><span className="text-sm">{label}</span>
              <input value={vals[k] ?? ''} onChange={(e) => setVals({ ...vals, [k]: e.target.value.replace(/[^0-9۰-۹.٬,]/g, '') })} inputMode="decimal" className="num h-10 w-36 rounded-xl border border-line bg-surface2/40 text-center text-sm outline-none focus:border-brand" /></label>))}</div>
          <p className="mt-4 rounded-xl bg-surface2/40 px-3 py-2 text-xs leading-6 text-muted"><b className="text-ink">{c.a}</b> {condText({ ...c, v: Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, toNum(v)])) })}</p></> })()}
      </Modal>
      {/* timeframe dialog */}
      <TfDialog open={tfDlg} value={m.tf} long={TF_CHIPS} onClose={() => setTfDlg(false)} onSave={(v) => { if (tfNeed(v, 'استراتژی')) return; setM({ tf: v }); setTfDlg(false) }} />
      <ConditionWizard open={add} close={() => setAdd(false)} onAdd={(c) => { setList([...list, { id: nextId, s: 0, ...c }]); setAdd(false); toast('شرط اضافه شد') }} />
    </div>
  )
}

// ---- new condition wizard ----
const SRC = ['close', 'open', 'high', 'low', 'hl2', 'hlc3', 'ohlc4']
const FAM = {
  MACD: { t: 'MACD', f: [['Fast Length', 12], ['Slow Length', 26], ['Signal Length', 9]], src: true },
  ICHI: { t: 'Ichimoku', f: [['Conversion Line Periods', 9], ['Base Line Periods', 26], ['Lagging Span 2 Periods', 52], ['Displacement', 26]], src: true },
  BB: { t: 'Bollinger Bands', f: [['Length', 20], ['StdDev', 2]], src: true },
  KC: { t: 'Keltner Channels', f: [['Length', 20], ['Multiplier', 2], ['ATR Length', 10]], src: true },
  ADX: { t: 'ADX', f: [['DI Length', 14], ['ADX Smoothing', 14]], src: true },
  STOCH: { t: 'Stochastic', f: [['%K Length', 14], ['%K Smoothing', 1], ['%D Smoothing', 3]], src: true },
  SRSI: { t: 'Stoch RSI', f: [['RSI Length', 14], ['Stoch Length', 14], ['K', 3], ['D', 3]] },
  TSI: { t: 'TSI', f: [['Long Length', 25], ['Short Length', 13], ['Signal Length', 13]], src: true },
  AO: { t: 'Awesome', f: [['Fast', 5], ['Slow', 34]], src: 'hl2' },
  AC: { t: 'Accelerator', f: [['Slow', 34], ['Fast', 5]] },
  ST: { t: 'Super Trend', f: [['ATR Length', 10], ['Factor', 3]] },
  PSAR: { t: 'Parabolic SAR', f: [['Start', 0.02], ['Increment', 0.02], ['Max', 0.2]] },
  AROON: { t: 'Aroon', f: [['Length', 14]] }, WR: { t: 'Williams %R', f: [['Length', 14]] }, ACC: { t: 'Accelerator', f: [['Length', 34]] },
}
const L = (n, d) => ({ t: n, f: [['Length', d]], src: true })
const INDS = [['MACD LINE', 'MACD'], ['MACD HISTOGRAM', 'MACD'], ['MACD SIGNAL', 'MACD'], ['RSI', L('RSI', 14)], ['MFI', L('MFI', 14)], ['SMA', L('SMA', 7)], ['EMA', L('EMA', 9)], ['CCI', L('CCI', 20)], ['MOMENTUM', L('Momentum', 10)],
  ['BOLLINGER BANDS UPPER', 'BB'], ['BOLLINGER BANDS MIDDLE', 'BB'], ['BOLLINGER BANDS LOWER', 'BB'], ['ADX', 'ADX'], ['ADX P', 'ADX'], ['ADX N', 'ADX'], ['ICHI TENKAN', 'ICHI'], ['ICHI KIJUN', 'ICHI'], ['ICHI SENKO_A', 'ICHI'], ['ICHI SENKO_B', 'ICHI'], ['ICHI CHIKU', 'ICHI'],
  ['STOCHASTIC K', 'STOCH'], ['STOCHASTIC D', 'STOCH'], ['TSI LINE', 'TSI'], ['TSI SIGNAL', 'TSI'], ['AROON UP', 'AROON'], ['AROON DOWN', 'AROON'], ['STOCH RSI K', 'SRSI'], ['STOCH RSI D', 'SRSI'], ['TEMA', L('TEMA', 9)],
  ['KELTNER UPPER', 'KC'], ['KELTNER MIDDLE', 'KC'], ['KELTNER LOWER', 'KC'], ['AWESOME', 'AO'], ['ACCELERATOR', 'AC'], ['SUPER TREND', 'ST'], ['WILLIAMS R', 'WR'], ['PSAR', 'PSAR'], ['WMA', L('WMA', 9)]]
const famOf = (x) => (typeof x === 'string' ? FAM[x] : x)
const defP = (fam) => ({ v: fam.f.map(([, d]) => d), src: fam.src ? (typeof fam.src === 'string' ? fam.src : 'close') : null })
const indLabel = (n, p) => `${n} (${[...p.v, ...(p.src ? [p.src] : [])].join(',')})`
const CATS = {
  'اندیکاتور': null,
  'معاملات': ['آخرین قیمت', 'قیمت پایانی', 'قیمت اولین معامله', 'بیشترین قیمت', 'کمترین قیمت', 'حجم معاملات', 'ارزش معاملات', 'تعداد معاملات'],
  'کندل': ['کندل هیکین‌آشی صعودی', 'کندل هیکین‌آشی نزولی', 'کندل دوجی', 'کندل چکش', 'پوشای صعودی', 'پوشای نزولی'],
  'حقیقی/حقوقی': ['قدرت خرید حقیقی', 'قدرت فروش حقیقی', 'ورود پول حقیقی', 'سرانه خرید حقیقی', 'سرانه فروش حقیقی', 'حجم خرید حقوقی'],
  'بنیادی': ['P/E', 'P/S', 'P/B', 'EPS', 'ارزش بازار', 'درصد سهام شناور'],
  'محاسباتی': ['سقف (۳۰، آخرین قیمت)', 'کف (۳۰، آخرین قیمت)', 'میانگین (۳۰، حجم معاملات)', 'میانگین (۳۰، ارزش معاملات)'],
}
const OPS = [['مساوی', 'cmp'], ['بزرگ‌تر از', 'cmp'], ['کوچک‌تر از', 'cmp'], ['قطع‌کننده رو به بالا', 'cmp'], ['قطع‌کننده رو به پایین', 'cmp'], ['بین', 'btw'], ['میزان نزدیکی به درصد', 'near'], ['میزان فاصله به درصد', 'dist'], ['روند صعودی', 'trend'], ['روند نزولی', 'trend'], ['روند ثابت', 'trend']]

function ConditionWizard({ open, close, onAdd }) {
  const [st, setW] = useState({ step: 0 })
  const [cfg, setCfg] = useState(null) // { name, fam, p, apply }
  const [num, setNum] = useState({})
  useEffect(() => { if (open) { setW({ step: 0 }); setNum({}) } }, [open])
  const set = (p) => setW((w) => ({ ...w, ...p }))
  const kind = st.op && OPS.find((o) => o[0] === st.op)[1]
  const subj = st.subj
  const chips = [st.cat, subj, st.op, st.tt, st.target, null]
  const finish = (c) => onAdd(c)
  const Row = ({ children, onClick }) => <button onClick={onClick} className="h-11 w-full rounded-xl border border-line bg-surface2/30 px-4 text-sm transition-colors hover:border-brand/50 hover:bg-brand/5">{children}</button>
  const IndList = ({ only, pick }) => (
    <div className="space-y-2">{INDS.filter(([n, fk]) => !only || fk === only).map(([n, fk]) => { const fam = famOf(fk); return (
      <div key={n} className="flex h-11 overflow-hidden rounded-xl border border-line bg-surface2/30 transition-colors hover:border-brand/50">
        <button onClick={() => pick(indLabel(n, defP(fam)), fk)} className="flex-1 px-4 text-center font-mono text-[13px] hover:bg-brand/5" dir="ltr">{indLabel(n, defP(fam))}</button>
        <button title="تنظیمات" onClick={() => setCfg({ name: n, fam, p: defP(fam), apply: (lab) => pick(lab, fk) })} className="grid w-11 place-items-center border-r border-line text-muted hover:bg-surface2/60 hover:text-ink">{ICO('M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z', 17)}</button>
      </div>) })}</div>)
  const Num = ({ fields, done }) => (
    <div className="space-y-2.5">{fields.map(([k, lab]) => (
      <label key={k} className="flex items-center justify-between gap-4"><span className="text-sm">{lab}</span><input value={num[k] ?? ''} onChange={(e) => setNum({ ...num, [k]: e.target.value.replace(/[^0-9۰-۹.٬,-]/g, '') })} inputMode="decimal" className="num h-10 w-40 rounded-xl border border-line bg-surface2/40 text-center text-sm outline-none focus:border-brand" /></label>))}
      <button disabled={fields.some(([k]) => !String(num[k] ?? '').trim())} onClick={done} className="mt-3 h-11 w-full rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-40">افزودن شرط</button></div>)
  const V = (k) => toNum(num[k])
  let body = null
  if (st.step === 0) body = <div className="space-y-2">{Object.keys(CATS).map((c) => <Row key={c} onClick={() => set({ cat: c, step: 1 })}>{c}</Row>)}</div>
  else if (st.step === 1) body = st.cat === 'اندیکاتور' ? <IndList pick={(lab, fk) => set({ subj: lab, fk, step: 2 })} /> : <div className="space-y-2">{CATS[st.cat].map((x) => <Row key={x} onClick={() => (st.cat === 'کندل' ? finish({ a: x }) : set({ subj: x, fk: null, step: 2 }))}>{x}</Row>)}</div>
  else if (st.step === 2) body = <div className="space-y-2">{OPS.map(([o]) => <Row key={o} onClick={() => { setNum(o.startsWith('روند') ? { d: '1', acc: '100' } : {}); set({ op: o, step: 3 }) }}>{o}</Row>)}</div>
  else if (st.step === 3) {
    if (kind === 'btw') body = <Num fields={[['lo', 'حد پایین'], ['hi', 'حد بالا']]} done={() => finish({ a: subj, t: 'بین {lo} و {hi} باشد', f: [['lo', 'حد پایین'], ['hi', 'حد بالا']], v: { lo: V('lo'), hi: V('hi') } })} />
    else if (kind === 'trend') body = <Num fields={[['d', 'بازه (روز)'], ['acc', 'میزان دقت (٪)']]} done={() => finish({ a: subj, ...TR(st.op.replace('روند ', '')), v: { d: V('d'), acc: V('acc') } })} />
    else body = <div className="space-y-2">{['اندیکاتور', 'مقدار ثابت'].map((x) => <Row key={x} onClick={() => set({ tt: x, step: 4 })}>{x}</Row>)}</div>
  } else if (st.step === 4) {
    const after = (target) => (kind === 'cmp' ? finish({ a: `${subj} ${st.op} ${target}` }) : set({ target, step: 5 }))
    body = st.tt === 'اندیکاتور' ? <IndList only={typeof st.fk === 'string' ? st.fk : undefined} pick={(lab) => after(lab)} />
      : <Num fields={[['x', 'مقدار']]} done={() => after(fa(V('x')))} />
  } else if (st.step === 5) {
    const near = kind === 'near'
    body = <Num fields={[['p', near ? 'درصد نزدیکی' : 'درصد فاصله']]} done={() => finish({ a: subj, t: `${near ? 'به' : 'از'} ${st.tt === 'اندیکاتور' ? 'اندیکاتور ' : ''}${st.target} {p}٪ ${near ? 'نزدیک' : 'فاصله داشته'} باشد`, f: [['p', near ? 'درصد نزدیکی' : 'درصد فاصله']], v: { p: V('p') } })} />
  }
  return (
    <Modal side bare open={open} onClose={close} title="شرط جدید">
      <div className="flex h-full flex-col">
        <DragRow wheel className="gap-2 border-b border-line px-5 py-3">{chips.map((c, i) => { const on = i === st.step, done = i < st.step; return (
          <button key={i} disabled={!done} onClick={() => set({ step: i })} className={`flex h-9 max-w-[220px] shrink-0 items-center gap-2 rounded-full border pl-3 pr-1 text-xs transition-colors ${on ? 'border-brand bg-brand/10' : done ? 'border-line bg-surface2/40 hover:border-brand/50' : 'border-line text-muted'}`}>
            <span className={`num grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold ${on || done ? 'bg-brand text-white' : 'bg-surface2 text-muted'}`}>{fa(i + 1)}</span><span className="truncate" dir="auto">{done && c ? c : '—'}</span></button>) })}</DragRow>
        <div className="scroll-y min-h-0 flex-1 p-5"><p className="mb-3 text-xs text-muted">{st.step >= 3 && (kind === 'btw' || kind === 'trend' || st.step === 5 || (st.step === 4 && st.tt === 'مقدار ثابت')) ? 'مقدار را وارد کنید:' : 'یکی از گزینه‌های زیر را انتخاب کنید:'}</p>{body}</div>
        <div className="flex gap-2 border-t border-line p-4">
          <button disabled={!st.step} onClick={() => set({ step: st.step - 1 })} className="h-11 flex-1 rounded-xl border border-line text-sm hover:bg-surface2/60 disabled:opacity-40">مرحله قبل</button>
          <button onClick={close} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button>
        </div>
      </div>
      <Modal side open={!!cfg} onClose={() => setCfg(null)} title={cfg ? `تنظیمات ${cfg.fam.t}` : ''} actions={<><button onClick={() => setCfg(null)} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button onClick={() => { const lab = indLabel(cfg.name, cfg.p); const fn = cfg.apply; setCfg(null); fn(lab) }} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">ذخیره</button></>}>
        {cfg && <div className="space-y-2.5" dir="ltr">{cfg.fam.f.map(([lab], i) => (
          <label key={lab} className="flex items-center justify-between gap-4"><span className="text-sm">{lab}</span><input value={cfg.p.v[i]} onChange={(e) => { const v = [...cfg.p.v]; v[i] = e.target.value.replace(/[^0-9.]/g, ''); setCfg({ ...cfg, p: { ...cfg.p, v } }) }} inputMode="decimal" className="h-10 w-28 rounded-xl border border-line bg-surface2/40 text-center text-sm outline-none focus:border-brand" /></label>))}
          {cfg.p.src && <div className="pt-1"><span className="text-sm">Source</span><div className="mt-2 grid grid-cols-4 gap-1.5">{SRC.map((x) => <button key={x} onClick={() => setCfg({ ...cfg, p: { ...cfg.p, src: x } })} className={`h-9 rounded-lg border text-xs transition-colors ${cfg.p.src === x ? 'border-brand bg-brand text-white' : 'border-line text-muted hover:text-ink'}`}>{x}</button>)}</div></div>}
        </div>}
      </Modal>
    </Modal>
  )
}

// ---- single filter run output ----
function RunResult() {
  const { run, meta, conds } = useSt()
  const f = run && byId(run)
  const [watch, setWatch] = useState({})
  const m = { tf: 'روزانه', date: null, ...((run && meta[run]) || {}) }
  const rows = f ? (() => { const seed = [...(f.id + (m.date ? key(m.date) : 't') + m.tf + JSON.stringify(conds[f.id] || ''))].reduce((a, c) => a * 31 + c.charCodeAt(0), 5); const R = rng(seed); const n = Math.floor(R() * 9); return [...SYMBOLS].sort(() => R() - .5).slice(0, n).map((x) => ({ ...x, close: Math.round(x.p * (1 + (R() - .5) * .02)) })) })() : []
  const [lRows, lSo, lTg] = useSort(rows, { s: (x) => x.s, p: (x) => x.c, close: (x) => x.close })
  return (
    <Modal side bare open={!!f} onClose={() => setSt({ run: null })} title={f ? `اجرای ${f.t.startsWith('استراتژی') ? f.t : `استراتژی ${f.t}`}` : ''}>
      {f && <div className="flex h-full flex-col">
        <div className="num border-b border-line bg-surface2/40 py-2 text-center text-sm">{m.date ? digits(key(m.date)) : digits(key(back(0)))}</div>
        <div className="grid grid-cols-2 divide-x divide-x-reverse divide-line border-b border-line">
          <div className="flex items-center gap-2 px-5 py-4 text-sm"><span className="text-muted">نمادهای خروجی استراتژی</span><b className="num mr-auto text-lg">{fa(rows.length)}</b></div>
          <div className="space-y-1.5 px-5 py-3 text-xs"><div className="flex justify-between"><span className="text-muted">تایم‌فریم</span><b>{m.tf}</b></div><div className="flex justify-between"><span className="text-muted">اجرای باقی‌مانده امروز</span><b className="num">{leftToday('strategyRun') === Infinity ? 'نامحدود' : fa(leftToday('strategyRun'))}</b></div></div>
        </div>
        <div className="scroll-y min-h-0 flex-1">
          <table className="w-full text-sm">
            <thead className="glass-bar-2 sticky top-0 bg-surface2 text-xs text-muted"><tr><th className="px-5 py-2.5 text-right font-normal"><SortHead label="نماد" k="s" s={lSo} toggle={lTg} align="start" /></th><th className="px-3 py-2.5 font-normal"><SortHead label="آخرین قیمت" k="p" s={lSo} toggle={lTg} /></th><th className="px-3 py-2.5 font-normal"><SortHead label="قیمت پایانی" k="close" s={lSo} toggle={lTg} /></th><th className="px-5 py-2.5 text-left font-normal">دیده‌بان</th></tr></thead>
            <tbody className="divide-y divide-line">{lRows.map((x) => (
              <tr key={x.s} className="hover:bg-surface2/40">
                <td className="px-5 py-3"><b>{x.s}</b><div className="text-[11px] text-muted">{x.n}</div></td>
                <td className="num px-3 text-center"><span>{fa(x.p)}</span><div className={`text-[11px] ${x.c >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{x.c >= 0 ? '+' : ''}{fa(x.c, 2)}٪</div></td>
                <td className="num px-3 text-center">{fa(x.close)}</td>
                <td className="px-5 text-left"><button title={watch[x.s] ? 'در دیده‌بان' : 'افزودن به دیده‌بان'} onClick={() => { setWatch({ ...watch, [x.s]: !watch[x.s] }); toast(watch[x.s] ? 'از دیده‌بان حذف شد' : 'به دیده‌بان اضافه شد') }} className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${watch[x.s] ? 'bg-brand/15 text-brand-light' : 'text-muted hover:bg-surface2 hover:text-ink'}`}>{watch[x.s] ? <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg> : <b className="text-lg leading-none">+</b>}</button></td>
              </tr>))}</tbody>
          </table>
          {!rows.length && <EmptyState icon="filter" t="امروز هیچ نمادی شرط‌های این استراتژی را نداشت" d="تاریخ یا شرط‌ها را تغییر دهید" />}
        </div>
      </div>}
    </Modal>
  )
}

// ---- live filter start ----
function LiveStart({ id, close, onStart }) {
  const [tf, setTf] = useState('روزانه'), [mode, setMode] = useState('close'), [every, setEvery] = useState(''), [tfDlg, setTfDlg] = useState(false), [tmp, setTmp] = useState('روزانه'), [mins, setMins] = useState(1)
  useEffect(() => { if (id) { setTf('روزانه'); setMode('close'); setEvery('') } }, [id])
  const n = toNum(every)
  const ok = mode === 'close' || (n >= 1 && n <= 1440)
  const Radio = ({ v, t }) => <button onClick={() => setMode(v)} className="flex w-full items-center gap-3 py-2 text-right text-sm"><span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${mode === v ? 'border-brand' : 'border-line'}`}>{mode === v && <i className="h-2.5 w-2.5 rounded-full bg-brand" />}</span>{t}</button>
  return (
    <Modal side open={!!id} onClose={close} title="شروع استراتژی زنده" actions={<><button onClick={close} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button disabled={!ok} onClick={() => onStart({ tf, mode, every: n })} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-40">تأیید</button></>}>
      <p className="text-xs leading-6 text-muted">با اجرای استراتژی زنده در ساعت بازار، به محض ورود نماد جدید به استراتژی از آن مطلع می‌شوید.</p>
      <div className="mt-4 flex items-center justify-between gap-3"><span className="text-sm">تایم‌فریم</span>
        <button onClick={() => { setTmp(tf); setTfDlg(true) }} className="flex h-10 w-40 items-center justify-between rounded-xl border border-line bg-surface2/40 px-3 text-sm hover:border-brand/50"><span>{tf}</span><svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></svg></button></div>
      <div className="mt-3 border-t border-line pt-2"><Radio v="close" t="اجرا پس از بسته شدن کندل تایم‌فریم" /><Radio v="every" t="اجرا بر حسب تناوب" /></div>
      {mode === 'every' && <div className="mt-1 flex items-center justify-between gap-3 pr-8"><span className="text-sm text-muted">تناوب اجرا</span>
        <div className="flex h-10 w-40 items-center rounded-xl border border-line bg-surface2/40 px-3 focus-within:border-brand"><input autoFocus value={every} onChange={(e) => setEvery(e.target.value.replace(/[^0-9۰-۹]/g, '').slice(0, 4))} inputMode="numeric" className="num w-full bg-transparent text-center text-sm outline-none" /><span className="text-xs text-muted">دقیقه</span></div></div>}
      {(mode === 'close' || every) && <div className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-6 ${ok ? 'bg-brand/10 text-brand-light' : 'bg-down/10 text-down'}`}>{ICO('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v.01M12 11v5', 15)}<span>{mode === 'close' ? `این استراتژی زنده پس از هر بار بسته شدن کندل ${tf} اجرا می‌شود.` : ok ? `این استراتژی زنده هر ${fa(n)} دقیقه در تایم‌فریم ${tf} اجرا می‌شود.` : 'تناوب باید بین ۱ تا ۱۴۴۰ دقیقه باشد.'}</span></div>}
      <TfDialog open={tfDlg} value={tf} long={['۱ ساعت', '۲ ساعت', 'روزانه', 'هفتگی']} onClose={() => setTfDlg(false)} onSave={(v) => { if (tfNeed(v, 'استراتژی')) return; setTf(v); setTfDlg(false) }} />
    </Modal>
  )
}

// ---- shared timeframe picker: minute presets + slider, or hourly and longer ----
const MIN_PRESETS = [1, 5, 15, 30, 45, 60]
const LONG_HINT = { '۱ ساعت': 'هر ساعت', '۲ ساعت': 'هر دو ساعت', 'روزانه': 'پایان هر روز', 'هفتگی': 'پایان هر هفته', 'ماهانه': 'پایان هر ماه' }
function TfDialog({ open, value, long, onClose, onSave }) {
  const [tab, setTab] = useState('min'), [mins, setMins] = useState(15), [lv, setLv] = useState(long[0])
  useEffect(() => {
    if (!open) return
    if (String(value).includes('دقیقه')) { setTab('min'); setMins(Math.min(60, Math.max(1, toNum(value) || 15))) } else { setTab('long'); setLv(long.includes(value) ? value : long[0]) }
  }, [open])
  const out = tab === 'min' ? `${fa(mins)} دقیقه` : lv
  const pct = ((mins - 1) / 59) * 100
  return (
    <Modal side open={open} onClose={onClose} title="تایم‌فریم" actions={<><button onClick={onClose} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button onClick={() => onSave(out)} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">ذخیره <span className="font-normal opacity-80">({out})</span></button></>}>
      <div className="seg !h-10 w-full">
        {[['min', 'دقیقه‌ای'], ['long', 'ساعتی و بالاتر']].map(([k, t]) => (
          <button key={k} onClick={() => setTab(k)} className="seg-item flex-1 justify-center !text-sm">
            {tab === k && <span className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${tab === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>))}
      </div>
      <div>
      {tab === 'min' ? (
        <div className="mt-4">
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => setMins(Math.max(1, mins - 1))} aria-label="کمتر" className="grid h-10 w-10 place-items-center rounded-xl border border-line text-lg text-muted hover:border-brand/50 hover:text-ink">−</button>
            <div className="w-28 text-center"><b className="num block text-3xl font-black leading-none">{fa(mins)}</b><span className="mt-1 block text-xs text-muted">دقیقه</span></div>
            <button onClick={() => setMins(Math.min(60, mins + 1))} aria-label="بیشتر" className="grid h-10 w-10 place-items-center rounded-xl border border-line text-lg text-muted hover:border-brand/50 hover:text-ink">+</button>
          </div>
          <input type="range" min="1" max="60" value={mins} onChange={(e) => setMins(+e.target.value)} className="tf-range mt-5 w-full" style={{ '--p': `${pct}%` }} />
          <div className="mt-1 flex justify-between text-[10px] text-muted"><span className="num">۱</span><span className="num">۶۰</span></div>
          <div className="mt-4 grid grid-cols-6 gap-1.5">{MIN_PRESETS.map((n) => (
            <button key={n} onClick={() => setMins(n)} className={`num h-9 rounded-xl border text-xs transition-colors ${mins === n ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`}>{fa(n)}′</button>))}</div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2">{long.map((t) => (
          <button key={t} onClick={() => setLv(t)} className={`rounded-2xl border p-3 text-right transition-colors ${lv === t ? 'border-brand bg-brand/10' : 'border-line hover:border-brand/40'}`}>
            <span className="flex items-center justify-between"><b className={`text-sm ${lv === t ? 'text-brand-light' : ''}`}>{t}</b><span className={`grid h-4 w-4 place-items-center rounded-full border-2 ${lv === t ? 'border-brand' : 'border-line'}`}>{lv === t && <i className="h-2 w-2 rounded-full bg-brand" />}</span></span>
            <span className="mt-1 block text-[11px] text-muted">{LONG_HINT[t] || ''}</span>
          </button>))}
          <p className="col-span-3 mt-[12.5px] flex items-start gap-2 rounded-xl bg-surface2/40 px-3 py-2.5 text-[11px] leading-5 text-muted"><svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="9" /><path d="M12 8v.01M12 11v5" /></svg>هر کندل در این تایم‌فریم، داده‌های همان بازه را خلاصه می‌کند. برای معاملات کوتاه‌مدت تایم‌فریم دقیقه‌ای و برای نگاه بلندمدت روزانه یا بالاتر مناسب‌تر است.</p>
        </div>
      )}
      </div>
    </Modal>
  )
}
