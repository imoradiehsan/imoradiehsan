import { useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { fa, digits, SYMBOLS } from '../data/market'
import { Modal } from './SitePanel'
import { jp, TODAY, key, monthDays, MONTHS } from './MarketTrend'
import { toast } from './Toast'
import { Post as OpinionPost } from './Social'

// Filter writing: my filters and the marketplace of top filters on the right, the chosen filter's details on the left.
let st = { sel: 'm1', tab: 'mine', mine: null, rated: {}, bought: {}, extra: {}, val: null, quota: {} }
const subs = new Set()
const setSt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useSt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)

const MINE = [
  { id: 'm1', t: 'ورود کراس ۹ و ۲۶ روزه', n: 2, bought: true, d: '۱۴۰۵/۰۹/۲۸', desc: 'عبور میانگین متحرک ۹ روزه از ۲۶ روزه به سمت بالا همراه با حجم بیشتر از میانگین.' },
  { id: 'm2', t: 'ریزش', n: 1, d: '۱۴۰۵/۰۹/۲۰', desc: 'نمادهایی که امروز بیش از ۴ درصد افت کرده‌اند.' },
  { id: 'm3', t: 'فیلتر کاربر', n: 4, d: '۱۴۰۵/۰۹/۱۲', desc: 'ترکیب ورود پول حقیقی، قدرت خریدار و رشد حجم.' },
  { id: 'm4', t: 'واگرایی', n: 2, d: '۱۴۰۵/۰۸/۳۰', desc: 'واگرایی مثبت RSI در تایم روزانه.' },
  { id: 'm5', t: 'پولبک', n: 6, d: '۱۴۰۵/۰۸/۲۲', desc: 'بازگشت قیمت به سطح مقاومت شکسته‌شده.' },
  { id: 'm6', t: 'نوسان ثابت', n: 2, d: '۱۴۰۵/۰۸/۱۰', desc: 'نمادهایی با دامنه نوسان کمتر از ۲ درصد در ۵ روز اخیر.' },
  { id: 'm7', t: 'سار', n: 4, d: '۱۴۰۵/۰۷/۲۸', desc: 'تغییر جهت پارابولیک سار به صعودی.' },
]
// fictional marketplace
const TOP = [
  { id: 't1', t: 'خروج و سیو سود', u: 'بورس‌یار', d: '۲۱ ساعت پیش', r: 0, v: 0, runs: 'کمتر از ۱۰', n: 2, price: 10000, desc: 'برای پیدا کردن زمان مناسب خروج از سهم‌های در سود.' },
  { id: 't2', t: 'ارزش بنیادی', u: 'بورس‌یار', d: '۲۱ ساعت پیش', r: 5, v: 1, runs: 'کمتر از ۱۰', n: 6, price: 25000, desc: 'نمادهایی با P/E پایین‌تر از میانگین صنعت و رشد سود فصلی.' },
  { id: 't3', t: 'موج سوم', u: 'سهم‌شناس', d: '۲۲ ساعت پیش', r: 0, v: 0, runs: 'کمتر از ۱۰', n: 10, price: 50000, desc: 'شناسایی شروع موج سوم الیوت در تایم روزانه.' },
  { id: 't4', t: 'ورود پول هوشمند', u: 'نوسان‌گیر', d: '۱ روز پیش', r: 4.7, v: 19, runs: '+۱۰۰', n: 4, price: 5000, desc: 'ورود پول حقیقی سنگین همراه با افزایش سرانه خرید.' },
  { id: 't5', t: 'سیگنال خرید اندیکاتورها', u: 'تحلیل‌چی', d: '۱ روز پیش', r: 4.0, v: 240, runs: '+۵۰۰', n: 6, price: 0, desc: 'هم‌زمانی سیگنال خرید MACD، RSI و استوکاستیک.' },
  { id: 't6', t: 'خرید از کف و آماده رشد', u: 'trader_07', d: '۱۴۰۵/۰۶/۱۴', r: 4.9, v: 52, runs: '+۱۰۰', n: 9, price: 0, desc: 'نمادهای نزدیک کف قیمتی با نشانه‌های بازگشت.' },
  { id: 't7', t: 'پایان اصلاح', u: 'market_fan', d: '۱۴۰۵/۰۳/۲۵', r: 4.8, v: 8, runs: '+۱۰۰', n: 6, price: 0, desc: 'پایان اصلاح زمانی و قیمتی با شکست خط روند نزولی.' },
  { id: 't8', t: 'ورود نهنگ‌ها', u: 'سهم‌شناس', d: '۱۴۰۵/۰۳/۰۱', r: 5, v: 10, runs: '+۵۰', n: 8, price: 1000, desc: 'این فیلتر بعد از ساعت ۱۱ کاربرد دارد و ورود خریداران بزرگ، قدرت خریدار و کندل‌های صعودی را نشان می‌دهد.' },
  { id: 't9', t: 'شروع صعود', u: 'روند_صعودی', d: '۱۴۰۵/۰۱/۰۹', r: 3.7, v: 71, runs: '+۱۰۰', n: 8, price: 0, desc: 'شکست مقاومت با حجم بالا.' },
  { id: 't10', t: 'صف خرید مطلق', u: 'نوسان‌گیر', d: '۱۴۰۴/۱۱/۰۵', r: 5, v: 3, runs: '+۲۰', n: 4, price: 0, desc: 'نمادهایی که کل روز در صف خرید بوده‌اند.' },
]
const SECTIONS = [
  ['new', 'جدیدترین فیلترها', ['t1', 't2', 't3', 't4']],
  ['pop', 'محبوب‌ترین فیلترها', ['t8', 't6', 't7', 't10']],
  ['run', 'پراجراترین فیلترهای اخیر', ['t5', 't9', 't6', 't4']],
  ['sell', 'پرفروش‌ترین فیلترهای اخیر', ['t8', 't2', 't4', 't1']],
]
const COMMENTS = {
  t8: [
    { id: 'c1', u: 'سرمایه‌گذار۲۴', t: 'سلام، فیلتر را خریدم. بهترین زمان استفاده از آن چه ساعتی است؟', d: '۱۴۰۵/۰۸/۱۴', v: 2600, up: 5, dn: 0, c: 3 },
    { id: 'c2', u: 'شاخص‌بین', t: 'با بازار منفی هم جواب می‌دهد؟', d: '۱۴۰۵/۰۳/۰۲', v: 8200, up: 12, dn: 2, c: 4 },
  ],
  t5: [{ id: 'c3', u: 'سبزپوش', t: 'برای نوسان‌گیری کوتاه‌مدت خیلی خوب است.', d: '۱۴۰۵/۰۹/۰۲', v: 1200, up: 9, dn: 1, c: 1 }],
}
const all = () => [...MINE, ...TOP]
const byId = (id) => all().find((f) => f.id === id)
const price = (p) => (p ? `${fa(p)} تومان` : 'رایگان')

const I = {
  play: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke="none" /></svg>,
  del: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>,
  list: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>,
  star: (on = true, s = 14) => <svg width={s} height={s} viewBox="0 0 24 24" fill={on ? '#F5A524' : 'none'} stroke={on ? '#F5A524' : 'currentColor'} strokeWidth="1.6" strokeLinejoin="round"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" /></svg>,
  copy: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>,
  back: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>,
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
      <div className="mt-1.5 flex items-center justify-between text-[11px]"><b className={f.price ? 'num' : 'text-up'}>{price(f.price)}</b><span className="flex items-center gap-1 text-muted">{I.list}<span className="num">{fa(f.n)} شرط</span></span></div>
    </button>
  )
}

export function FilterSide({ push }) {
  const { tab, sel, mine } = useSt()
  const list = mine || MINE
  return (
    <div className="flex h-full flex-col">
      <div className="grid shrink-0 grid-cols-2 border-b border-line">
        {[['mine', 'فیلترهای من'], ['top', 'فیلترهای برتر']].map(([k, t]) => (
          <button key={k} onClick={() => setSt({ tab: k, sel: k === 'mine' ? list[0]?.id : 't1' })} className={`relative py-3 text-sm ${tab === k ? 'font-bold text-brand-light' : 'text-muted hover:text-ink'}`}>
            <span className="grid"><b className="invisible col-start-1 row-start-1 font-bold">{t}</b><span className="col-start-1 row-start-1">{t}</span></span>
            {tab === k && <motion.span layoutId="fl-tab" className="absolute inset-x-6 -bottom-px h-0.5 rounded-full bg-brand-light" />}
          </button>))}
      </div>
      {tab === 'mine' ? (
        <>
          <div className="scroll-y min-h-0 flex-1 space-y-2 p-3">
            {list.map((f) => (
              <div key={f.id} role="button" onClick={() => setSt({ sel: f.id })} className={`${card} flex cursor-pointer items-center gap-2 p-3 transition-colors hover:border-brand/50 ${sel === f.id ? '!border-brand' : ''}`}>
                <div className="min-w-0 flex-1"><b className="block truncate text-[13px]">{f.t}</b>
                  <span className="mt-1 flex items-center gap-2 text-[11px] text-muted"><span className="num">{fa(f.n)} شرط</span>{f.bought && <><i className="h-3 w-px bg-line" /><span>خریداری شده</span></>}</span></div>
                <button title="اجرا" onClick={(e) => { e.stopPropagation(); toast(`فیلتر «${f.t}» اجرا شد`) }} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-brand/10 hover:text-brand-light">{I.play}</button>
                <button title="حذف" onClick={(e) => { e.stopPropagation(); const n = list.filter((x) => x.id !== f.id); setSt({ mine: n, sel: sel === f.id ? n[0]?.id : sel }); toast('فیلتر حذف شد') }} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-down/10 hover:text-down">{I.del}</button>
              </div>))}
            {!list.length && <div className="grid h-40 place-items-center text-xs text-muted">هنوز فیلتری نساخته‌اید</div>}
          </div>
          <div className="flex shrink-0 gap-2 border-t border-line p-3">
            <button onClick={() => toast('ویرایشگر فیلتر به‌زودی اضافه می‌شود')} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark"><b className="text-lg leading-none">+</b>فیلتر جدید</button>
            <button onClick={() => toast('همه فیلترها اجرا شدند')} className="flex h-10 items-center gap-1.5 rounded-xl border border-line px-4 text-sm text-muted hover:text-ink">{I.play}اجرای همه</button>
          </div>
        </>
      ) : (
        <div className="scroll-y min-h-0 flex-1 py-3">
          {SECTIONS.map(([k, t, ids]) => (
            <section key={k} className="mb-4">
              <div className="mb-2 flex items-center justify-between px-3"><b className="text-[13px]">{t}</b>
                <button onClick={() => push({ k: 'flist', sec: k, title: t })} className="flex items-center gap-0.5 text-[11px] text-muted hover:text-brand-light">بیشتر{I.back}</button></div>
              <div className="flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none]">{ids.map((id) => <TopCard key={id} f={byId(id)} />)}</div>
            </section>))}
        </div>
      )}
    </div>
  )
}

// "more" page in the right panel: the whole section as a list
export function FilterList({ sec }) {
  const ids = SECTIONS.find((x) => x[0] === sec)[2]
  const rest = TOP.filter((f) => !ids.includes(f.id)).map((f) => f.id)
  const order = sec === 'pop' ? [...TOP].sort((a, b) => b.r - a.r).map((f) => f.id) : sec === 'new' ? TOP.map((f) => f.id) : [...ids, ...rest]
  return <div className="space-y-2 p-3">{[...new Set(order)].map((id) => <TopCard key={id} f={byId(id)} wide />)}</div>
}

export function FilterView() {
  const { sel, rated, bought, extra, val, quota } = useSt()
  const f = byId(sel) || MINE[0]
  const own = f.id.startsWith('m')
  const [txt, setTxt] = useState('')
  const left = quota[f.id] ?? 10
  if (val && val.id === f.id) return <ValResult f={f} v={val.date} left={left} back={() => setSt({ val: null })} rerun={(d) => (left > 0 ? setSt({ val: { id: f.id, date: d }, quota: { ...quota, [f.id]: left - 1 } }) : toast('سقف ۱۰ بار اعتبارسنجی این فیلتر تمام شده است'))} />
  const comments = [...(COMMENTS[f.id] || []), ...(extra[f.id] || [])].map((c) => ({ ...c, kind: 'pub' }))
  const has = own || bought[f.id] || !f.price
  const code = 'F' + (f.id.length * 1373 + f.t.length * 97).toString(36).toUpperCase().padStart(5, '0')
  return (
    <div className="flex h-full flex-col">
      <div className="scroll-y min-h-0 flex-1 space-y-3 px-6 py-5">
        {/* info */}
        <div className={`${card} p-4`}>
          <div className="flex items-center justify-between border-b border-line pb-3 text-[11px] text-muted"><span>{own ? 'علی رضایی' : f.u}</span><span className="num">{f.d}</span></div>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h1 className="text-lg font-bold leading-8">{f.t}</h1>
            {!own && <div className="shrink-0 space-y-1 text-left"><Rating f={f} /><span className="flex items-center justify-end gap-1 text-[11px] text-muted">{I.play}<span className="num">{f.runs} اجرا</span></span></div>}
          </div>
          <div className="mt-3 text-[11px] text-muted">توضیحات:</div>
          <p className="mt-1 text-sm leading-7">{f.desc}</p>
          <div className="mt-4 flex items-center gap-4 border-t border-line pt-3 text-xs">
            <span className="text-muted">کد فیلتر: <b dir="ltr" className="font-mono text-ink">{code}</b></span>
            <button onClick={() => { navigator.clipboard?.writeText(code); toast('کد فیلتر کپی شد') }} title="کپی کد" className="text-muted hover:text-brand-light">{I.copy}</button>
            <i className="h-4 w-px bg-line" /><span className="num text-muted">{fa(f.n)} شرط</span>
            <span className="flex-1" /><span className={has ? 'text-up' : 'text-[#F5A524]'}>{has ? '(قابل مشاهده)' : '(پنهان)'}</span>
          </div>
        </div>
        {!own && <>
          {/* validation */}
          <div className={`${card} flex items-center justify-between gap-4 p-4`}>
            <div><b className="text-sm">اعتبارسنجی فیلتر</b><p className="mt-1 text-xs text-muted">حتماً قبل از خرید، فیلتر را اعتبارسنجی کنید. <span className="num">{fa(left)}</span> بار باقی‌مانده</p></div>
            <button onClick={() => (left > 0 ? setSt({ val: { id: f.id, date: back(30) }, quota: { ...quota, [f.id]: left - 1 } }) : toast('سقف ۱۰ بار اعتبارسنجی این فیلتر تمام شده است'))} className="flex shrink-0 items-center gap-1 rounded-xl border border-brand/50 px-4 py-2 text-xs font-bold text-brand-light hover:bg-brand/10">اعتبارسنجی{I.back}</button>
          </div>
          {/* rating */}
          <div className={`${card} p-4`}>
            <b className="text-sm">امتیاز دهی</b><p className="mt-1 text-xs text-muted">امتیاز خود را به فیلتری که خریده‌اید ثبت کنید.</p>
            <div className="mt-3 flex justify-center gap-6">
              {[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => { if (!has) return toast('برای امتیاز دادن ابتدا فیلتر را بخرید'); setSt({ rated: { ...rated, [f.id]: n } }); toast('امتیاز شما ثبت شد') }} className="text-muted transition-transform hover:scale-110">{I.star((rated[f.id] || 0) >= n, 28)}</button>)}
            </div>
          </div>
          {/* comments */}
          <div className={`${card} p-4`}>
            <b className="text-sm">نظرات <span className="num font-normal text-muted">({fa(comments.length)})</span></b>
            <div className="mt-3 space-y-3">
              {comments.length ? comments.map((c) => <OpinionPost key={c.id} p={c} me="" toggle onMenu={() => toast('گزینه‌های نظر')} />) : <div className="py-6 text-center text-xs text-muted">هنوز نظری ثبت نشده است!</div>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (!txt.trim()) return; setSt({ extra: { ...extra, [f.id]: [...(extra[f.id] || []), { id: 'x' + Date.now(), u: 'علی_رضایی', t: txt.trim(), d: 'همین حالا', v: 1, up: 0, dn: 0, c: 0 }] } }); setTxt('') }} className="mt-3 flex gap-2">
              <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="نظر خود را بنویسید…" className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand" />
              <button className="h-10 rounded-xl bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark">ارسال</button>
            </form>
          </div>
        </>}
      </div>
      {/* action bar */}
      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line px-6 py-3">
        {own ? <span className="text-xs text-muted">آخرین ویرایش: <span className="num">{f.d}</span></span> : <b className={`text-base ${f.price ? 'num' : 'text-up'}`}>{price(f.price)}</b>}
        {has
          ? <button onClick={() => toast(`فیلتر «${f.t}» اجرا شد`)} className="flex h-11 w-64 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white hover:bg-brand-dark">{I.play}اجرای فیلتر</button>
          : <button onClick={() => { setSt({ bought: { ...bought, [f.id]: true } }); toast('فیلتر خریداری شد') }} className="h-11 w-64 rounded-xl bg-brand font-bold text-white hover:bg-brand-dark">خرید فیلتر</button>}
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
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-6 py-3">
        <button onClick={goBack} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted hover:bg-surface2 hover:text-ink"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m9 6 6 6-6 6" /></svg>بازگشت به فیلتر</button>
        <b className="text-sm">اعتبارسنجی فیلتر {f.t}</b>
      </div>
      <div className="scroll-y min-h-0 flex-1 px-6 py-4">
        <div className={`${card} mb-3 p-4`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">تاریخ اجرا:</span>
            {QUICK.map(([t, n]) => { const j = back(n), on = key(j) === key(v); return <button key={t} onClick={() => !on && rerun(j)} className={`rounded-full border px-3 py-1 text-xs transition-colors ${on ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`}>{t}</button> })}
            <button onClick={() => setCal(!cal)} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${cal ? 'border-brand text-brand-light' : 'border-line text-muted hover:text-ink'}`}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>تاریخ دلخواه</button>
          </div>
          {cal && <div className="mt-3 max-w-sm"><ValDate value={v} onChange={(j) => { setCal(false); key(j) !== key(v) && rerun(j) }} /></div>}
          <p className="mt-3 text-[11px] leading-5 text-muted">خروجی فیلتر در تاریخ انتخاب‌شده و بازده آن‌ها تا امروز. برای هر فیلتر حداکثر <span className="num">{fa(10)}</span> بار می‌توانید اعتبارسنجی کنید.</p>
        </div>
        <div className={`${card} grid grid-cols-4 divide-x divide-x-reverse divide-line`}>
          {[['تاریخ اجرا', <span className="num">{digits(key(v))}</span>], ['نمادهای خروجی فیلتر', <span className="num">{fa(rows.length)}</span>], ['تایم فریم', 'روزانه'], ['اعتبارسنجی باقی‌مانده', <span className="num">{fa(left)} از {fa(10)}</span>]].map(([k, x]) => (
            <div key={k} className="px-4 py-3"><span className="block text-[11px] text-muted">{k}</span><b className="mt-1 block text-sm">{x}</b></div>))}
        </div>
        <div className={`${card} mt-3 overflow-hidden`}>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface2/60 text-[11px] text-muted"><tr>{['نماد', 'سود فعلی', 'بیشترین سود', 'بیشترین ضرر', 'گزارش دقیق'].map((h, i) => <th key={h} className={`px-4 py-2.5 font-normal ${i ? 'text-center' : 'text-right'}`}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.s} onClick={() => setRep(r)} className={`cursor-pointer border-t border-line/60 hover:bg-surface2/40 ${rep?.s === r.s ? 'bg-brand/10' : ''}`}>
                  <td className="px-4 py-2.5"><b className="flex items-center gap-2"><i className={`h-2 w-2 rounded-sm ${r.cur >= 0 ? 'bg-up' : 'bg-down'}`} />{r.s}</b></td>
                  <td className="px-4 text-center">{pct(r.cur)}</td><td className="px-4 text-center">{pct(r.mx)}</td><td className="px-4 text-center">{pct(r.dd)}</td>
                  <td className="px-4 text-center"><button onClick={(e) => { e.stopPropagation(); setRep(r) }} title="گزارش دقیق" className="rounded-lg p-1.5 text-muted hover:bg-brand/10 hover:text-brand-light"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 17v-3M12 17v-6M15 17v-4" /></svg></button></td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal side open={!!rep} onClose={() => setRep(null)} title={rep ? `بازده مقطعی ${rep.s}` : ''}>
        {rep && <table className="w-full overflow-hidden rounded-xl text-sm">
          <thead className="bg-surface2/60 text-[11px] text-muted"><tr>{['دوره', 'بازده انتهای دوره', 'بیشترین سود', 'بیشترین زیان'].map((h, i) => <th key={h} className={`px-3 py-2.5 font-normal ${i ? 'text-center' : 'text-right'}`}>{h}</th>)}</tr></thead>
          <tbody>{repRows.map(([t, a, m, l]) => <tr key={t} className="border-t border-line/60"><td className="px-3 py-2.5">{t}</td><td className="text-center">{pct(a)}</td><td className="text-center">{pct(m)}</td><td className="text-center">{pct(l)}</td></tr>)}</tbody>
        </table>}
      </Modal>
    </div>
  )
}

// date picker for validation, in the app's own style
const back = (n) => { const d = new Date(TODAY); d.setDate(d.getDate() - n); while ((d.getDay() + 1) % 7 >= 5) d.setDate(d.getDate() - 1); return jp(d) }
const QUICK = [['۱ هفته پیش', 7], ['۱ ماه پیش', 30], ['۳ ماه پیش', 91], ['۶ ماه پیش', 182], ['۱ سال پیش', 365]]
const chev = (r) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: r ? 'scaleX(-1)' : '' }}><path d="m9 6 6 6-6 6" /></svg>
function ValDate({ value, onChange }) {
  const tj = jp(TODAY)
  const [ym, setYm] = useState({ y: value.y, m: value.m })
  const days = monthDays(ym.y, ym.m), lead = (days[0].getDay() + 1) % 7
  const mv = (n) => setYm(({ y, m }) => { const t = m + n; return t < 1 ? { y: y - 1, m: 12 } : t > 12 ? { y: y + 1, m: 1 } : { y, m: t } })
  const atEnd = ym.y > tj.y || (ym.y === tj.y && ym.m >= tj.m)
  const step = 'grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink disabled:pointer-events-none disabled:opacity-25'
  return (
    <div>
      <div className={`${card} p-3`}>
        <div className="mb-2 flex items-center justify-between">
          <button onClick={() => mv(-1)} aria-label="ماه قبل" className={step}>{chev(false)}</button>
          <b className="text-sm">{MONTHS[ym.m - 1]} <span className="num">{digits(String(ym.y))}</span></b>
          <button disabled={atEnd} onClick={() => mv(1)} aria-label="ماه بعد" className={step}>{chev(true)}</button>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] text-muted">{['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((w) => <span key={w} className="py-1.5">{w}</span>)}</div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
          {days.map((g) => {
            const j = jp(g), off = (g.getDay() + 1) % 7 >= 5 || g > TODAY, on = key(j) === key(value), today = key(j) === key(tj)
            return <button key={g.toISOString()} disabled={off} onClick={() => onChange(j)} className={`num h-9 rounded-xl text-sm transition-colors ${on ? 'bg-brand font-bold text-white' : today ? 'text-brand-light ring-1 ring-inset ring-brand/50' : 'hover:bg-surface2'} disabled:pointer-events-none disabled:opacity-25`}>{digits(String(j.d))}</button>
          })}
        </div>
      </div>
    </div>
  )
}
