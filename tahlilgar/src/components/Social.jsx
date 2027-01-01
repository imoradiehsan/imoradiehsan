import { needPlan } from '../data/session'
import { spend } from '../data/session'
import { avatarUri } from '../data/avatar'
import PlanRing, { tierOf } from './PlanRing'
import { FAB_TEXT } from './Fab'
import { createPortal } from 'react-dom'
// نظرات نماد: استوری‌ها، تب‌های آخرین/برگزیده/تحلیل، کارت نظر با لایک/دیس‌لایک، منو، گزارش، نوشتن نظر
import { toast } from './Toast'
import CloseIcon from './CloseIcon'
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa } from '../data/market'
import { Modal } from './SitePanel'
import EmptyState from './Empty'
import ActionMenu, { MI } from './ActionMenu'

const COLORS = ['#2E62FF', '#14B8A6', '#F59E0B', '#A855F7', '#EC4899', '#22C55E', '#0EA5E9']
const Avatar_ = ({ name, size = 40 }) => (
  <img src={avatarUri(name)} alt="" width={size} height={size} className="shrink-0 rounded-full" style={{ width: size, height: size }} />
)
const Avatar = ({ name, size = 40 }) => <PlanRing tier={tierOf(name, name === 'احسان' || name === ME)} size={size}><Avatar_ name={name} size={size} /></PlanRing>
// story ring: a thin line with a clear gap to the photo; grey once the story is seen
// (cut with a mask, so the line is equally thick all the way round at any screen scale)
const ringCut = 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))'
const StoryRing = ({ seen, children }) => <span className="relative grid shrink-0 rounded-full p-[5px]"><i aria-hidden className={`absolute inset-0 rounded-full ${seen ? 'bg-muted/50' : 'bg-gradient-to-tr from-brand via-violet-500 to-fuchsia-500'}`} style={{ mask: ringCut, WebkitMask: ringCut }} />{children}</span>
const Ico = {
  eye: <svg strokeLinejoin="round" strokeLinecap="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>,
  up: (f) => <svg strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill={f ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M7 10v11H3V10h4Zm0 0 4-8a3 3 0 0 1 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7" /></svg>,
  chat: <svg strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></svg>,
  more: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>,
  user: <svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M7 18c1-2.5 3-3.5 5-3.5s4 1 5 3.5" /></svg>,
  copy: <svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>,
  share: <svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" /></svg>,
  flag: <svg strokeLinejoin="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 18v-6a6 6 0 0 1 12 0v6M4 18h16M12 3v2M4.5 6.5l1.4 1.4M19.5 6.5l-1.4 1.4" /></svg>,
  pen: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /></svg>,
  cam: <svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>,
  poll: <svg strokeLinejoin="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 20h16M6 16V9M11 16V5M16 16v-4" /></svg>,
  q: <svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /><path d="M10 9.5a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1V13M12 16h.01" /></svg>,
  live: <svg strokeLinejoin="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="2" /><path d="M8 8a5.6 5.6 0 0 0 0 8M16 8a5.6 5.6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></svg>,
  send: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 11 21 3l-8 18-2-8-8-2Z" /></svg>,
}

function seedPosts(sym) {
  const p = sym.p, f = (k) => fa(Math.round(p * k))
  return [
    { id: 1, u: 'xjaeden', d: '۰۵/۰۶/۱۵', t: `فردا بعد از مثبت باز شدن ${sym.s} فروشنده باشید و سیو سود کنید، بوی سیگنال فروش میاد.`, v: 323, up: 0, dn: 0, c: 0, kind: 'نظر' },
    { id: 2, u: 'Warren_Investor', d: '۰۵/۰۶/۰۴', t: `مدیر صندوقی که در ${sym.s} سهامداره کارش رو بلده؛ از شاگردان قدیمی بازار سرمایه است و کار درست انجام میده.`, v: 307, up: 4, dn: 1, c: 0, kind: 'نظر', best: true },
    { id: 3, u: 'mohammadasgari', d: '۰۵/۰۴/۰۱', edited: true, t: `چهار سهامدار عمده ۳۱ خرداد با هم خروج زدن، حدود ۱۲ میلیون برگ سهم.`, v: 582, up: 0, dn: 0, c: 2, kind: 'نظر' },
    { id: 4, u: 'فراستا', d: '۰۴/۱۰/۲۸', t: 'بخر که موقعشه', v: 966, up: 1, dn: 0, c: 0, kind: 'نظر' },
    { id: 5, u: 'SMT95', d: '۰۵/۰۴/۱۷', t: `سلام و عرض ادب\nحمایت مهم ${f(.95)} الی ${f(.93)}\nدر صورت واکنش مثبت و تثبیت، هدف اول ${f(1.12)}\nحد ضرر ${f(.86)} رعایت گردد.\nموفق و پرسود باشید.`, v: 1900, up: 1, dn: 0, c: 10, kind: 'تحلیل', chart: true, best: true },
    { id: 6, u: 'mohammadasgari', d: '۰۴/۱۰/۲۸', t: `دو سه مرتبه به سقف حمله کرده و نتونسته از مقاومت ${f(1.04)} عبور کنه؛ خرید در صورت شکست و عبور از مقاومت با حجم مناسب.`, v: 2500, up: 3, dn: 0, c: 0, kind: 'تحلیل' },
  ]
}
const STORIES = [
  { u: 'مسعود_جزایری', label: 'مسعود جزایری', slides: [['معامله درست، صبر، سود منطقی', '#1e3a8a'], ['کد به کد زاگرس خوب بود؛ اصلاحش هم انجام شده.', '#1f2f3f', { q: 'بسیار کم ریسکه', o: [['موافقم', 89], ['مخالفم', 11]] }], ['حد ضرر رو هیچ‌وقت جابه‌جا نکنید', '#0f766e']], t: '۳ ساعت پیش' },
  { u: 'امواج_الیوت', label: 'امواج الیوت', slides: [['موج ۳ در جریانه؛ هدف بعدی بالای سقف قبلی', '#7c2d12'], ['اصلاح ABC تمام شد؟', '#581c87', { q: 'نظر شما؟', o: [['بله، تمام شد', 62], ['هنوز نه', 38]] }], ['شاخص کل: حمایت ۲٬۸۵۰٬۰۰۰', '#1e40af']], t: '۲۰ ساعت پیش' },
  { u: 'تحلیلگر_ارشد', label: 'تحلیلگر ارشد', slides: [['ورود پول حقیقی امروز: +۱٬۲۰۰ میلیارد', '#065f46']], t: 'دیروز' },
]

function ChartSvg({ cls }) {
  const pts = [40, 46, 43, 52, 49, 58, 55, 66, 61, 74, 70, 82], W = 120, H = 120
  const line = pts.map((v, i) => `${i ? 'L' : 'M'}${i / (pts.length - 1) * W},${H - v}`).join('')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={cls} style={{ direction: 'ltr' }}>
      {[30, 60, 90].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} stroke="rgb(var(--line))" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />)}
      <line x1="0" x2={W} y1={H - 52} y2={H - 52} stroke="rgb(var(--up))" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <line x1="0" x2={W} y1={H - 80} y2={H - 80} stroke="rgb(var(--down))" strokeWidth="1.5" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      <path d={line} fill="none" stroke="#3C7CFF" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
function MiniChart() {
  const [big, setBig] = useState(false)
  return (
    <>
      <button onClick={() => setBig(true)} title="بزرگ‌نمایی" className="group relative mt-2 block aspect-square w-44 overflow-hidden rounded-xl border border-line bg-surface2/40">
        <ChartSvg cls="h-full w-full" />
        <span className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg></span>
      </button>
      {big && createPortal(
        <div onClick={() => setBig(false)} className="fixed inset-0 z-[80] grid place-items-center bg-black/80 p-8">
          <button onClick={() => setBig(false)} aria-label="بستن" className="absolute left-6 top-6 grid h-10 w-10 place-items-center rounded-full text-2xl text-white hover:bg-white/10">×</button>
          <div onClick={(e) => e.stopPropagation()} className="aspect-square w-[min(80vh,80vw)] rounded-2xl border border-line bg-surface p-4"><ChartSvg cls="h-full w-full" /></div>
        </div>, document.body)}
    </>
  )
}

export function Post({ p, me, onMenu, toggle, inThread }) {
  const [open, setOpen] = useState(inThread), [thread, setThread] = useState(false), [extra, setExtra] = useState(0)
  const long = p.t.length > 140 || p.t.split('\n').length > 4
  return (
    <motion.article onContextMenu={(e) => { if (!onMenu || String(window.getSelection()) || e.target.closest('input, textarea, a[href]')) return; e.preventDefault(); onMenu(p, { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY }) }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-line bg-surface2/25 dark:bg-card p-4">
      <div className="flex items-start gap-3">
        <button onClick={() => window.dispatchEvent(new CustomEvent('open-user', { detail: p.u }))} title="مشاهده پروفایل" className="flex min-w-0 flex-1 items-start gap-3 text-right">
        <Avatar name={p.u} />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-right hover:text-brand-light"><bdi>{p.u}</bdi></b>
          <span className="num text-xs text-muted">{p.edited ? 'ویرایش شده: ' : ''}{p.d}</span>
        </div>
        </button>
        {p.u !== me && <motion.button whileTap={{ scale: .94 }} onClick={() => toggle(p.id, 'follow')} className={`btn !h-8 !px-4 ${p.follow ? 'btn-on' : ''}`}>{p.follow ? 'دنبال‌شده' : 'دنبال'}</motion.button>}
      </div>
      <p className={`mt-3 whitespace-pre-line text-sm leading-7 ${!open && long ? 'line-clamp-4' : ''}`}>{p.t}</p>
      {p.img && <img src={p.img} alt="" className="mt-3 aspect-square w-40 rounded-xl border border-line object-cover" />}
      {long && <button onClick={() => setOpen(!open)} className="text-xs text-brand-light hover:underline">{open ? 'کمتر' : 'ادامه…'}</button>}
      {p.chart && <MiniChart />}
      <div className="num mt-2 flex items-center gap-1 text-[11px] text-brand-light">{Ico.eye}{p.v >= 1000 ? fa(p.v / 1000, 1) + ' k' : fa(p.v)}</div>
      <div className="mt-2 flex items-center gap-5 border-t border-line/60 pt-3 text-xs text-muted">
        <motion.button whileTap={{ scale: 1.25 }} onClick={() => toggle(p.id, 'liked')} className={`flex items-center gap-1 ${p.liked ? 'text-up' : 'hover:text-ink'}`}>{Ico.up(p.liked)}<span className="num">{fa(p.up + (p.liked ? 1 : 0))}</span></motion.button>
        {p.kind === 'نظر' && <motion.button whileTap={{ scale: 1.25 }} onClick={() => toggle(p.id, 'disliked')} className={`flex items-center gap-1 ${p.disliked ? 'text-down' : 'hover:text-ink'}`}><span className="rotate-180">{Ico.up(p.disliked)}</span><span className="num">{fa(p.dn + (p.disliked ? 1 : 0))}</span></motion.button>}
        <button onClick={() => !inThread && setThread(true)} aria-label="پاسخ‌ها" className="flex items-center gap-1 hover:text-ink">{Ico.chat}{p.c + extra > 0 && <span className="num">{fa(p.c + extra)}</span>}</button>
        <span className="flex-1" />
        <button onClick={(e) => onMenu(p, e.currentTarget.getBoundingClientRect())} aria-label="گزینه‌ها" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-surface2 hover:text-ink">{Ico.more}</button>
      </div>
      {!inThread && <Thread open={thread} p={p} me={me} onMenu={onMenu} toggle={toggle} onClose={() => setThread(false)} onAdd={() => setExtra((x) => x + 1)} />}
    </motion.article>
  )
}

// replies to one comment: opens as a left drawer with the comment on top, a folding reply list and a composer
const R_NAMES = ['سرو_سبز', 'نوسان‌گیر', 'ماهی_طلایی', 'رهگذر۹۸', 'سهامدار_صبور', 'بازارباز', 'کندل_سبز', 'آرش_تریدر', 'صبح_بورسی', 'نیلوفر۷']
const R_TEXT = ['موافقم، حجم خوبی هم داره 👌', 'به نظرم فعلاً صبر کنیم بهتره', 'ممنون از تحلیل 🌹', 'حمایت بعدی کجاست؟', 'دیروز هم همین رو گفتی 😄', 'منم خریدم، ببینیم چی میشه', 'حد ضرر رو دقیق رعایت کنید 🙏', 'هدف دوم رو هم بگید لطفاً', 'صف خرید داره سنگین میشه', 'عالی بود، دمت گرم 👏']
function seedReplies(p) {
  const n = Math.min(p.c || 0, 10)
  return Array.from({ length: n }, (_, i) => ({ id: p.id + '-' + i, u: R_NAMES[(i + String(p.id).length) % 10], t: R_TEXT[i % 10], d: fa(i + 1) + ' ساعت پیش', up: (i * 3) % 5, dn: i % 2, q: i === 3 ? { u: R_NAMES[1], t: R_TEXT[0] } : i === 7 ? { u: R_NAMES[5], t: R_TEXT[3] } : null }))
}
function Thread({ open, p, me, onMenu, toggle, onClose, onAdd }) {
  const [list, setList] = useState(() => seedReplies(p)), [fold, setFold] = useState(false), [to, setTo] = useState(null), [txt, setTxt] = useState(''), [menu, setMenu] = useState(null), [votes, setVotes] = useState({})
  const inp = useRef(null)
  const send = () => { const t = txt.trim(); if (!t) return; setList((l) => [...l, { id: Date.now(), u: me || 'شما', t, d: 'همین حالا', up: 0, dn: 0, q: to && { u: to.u, t: to.t } }]); setTxt(''); setTo(null); setFold(false); onAdd() }
  const vote = (id, k) => setVotes((v) => ({ ...v, [id]: v[id] === k ? null : k }))
  return (
    <Modal side open={open} title={<>نظر <bdi>{p.u}</bdi></>} onClose={onClose}
      actions={<div className="w-full">
        {to && <div className="mb-2.5 flex items-center gap-3">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 text-brand-light"><path d="M10 5 3 12l7 7v-4.2c5 0 8.3 1.6 11 5.2-1-5.1-4-10.1-11-11.1z" /></svg>
          <span className="min-w-0 flex-1 border-r-2 border-brand pr-3"><b className="block text-xs text-brand-light">پاسخ به <bdi>{to.u}</bdi></b><span className="block truncate text-xs text-muted">{to.t}</span></span>
          <button onClick={() => setTo(null)} aria-label="لغو پاسخ" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>}
        <div className="flex items-center gap-2">
          <button onClick={send} disabled={!txt.trim()} aria-label="ارسال" title="ارسال" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand text-white transition-colors hover:bg-brand-dark disabled:opacity-40"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 3.5 3 10.2l7.2 2.6 2.6 7.2z" /><path d="m10.2 12.8 4.3-4.3" /></svg></button>
          <input ref={inp} value={txt} onChange={(e) => setTxt(e.target.value.slice(0, 500))} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="ثبت پاسخ…" className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none focus:border-brand" />
        </div>
      </div>}>
      <Post p={p} me={me} onMenu={onMenu} toggle={toggle} inThread />
      <div className="mt-3 rounded-2xl border border-line bg-surface2/25 dark:bg-card">
        <button onClick={() => setFold(!fold)} className="flex w-full items-center justify-between px-4 py-3.5 text-sm font-bold">پاسخ‌ها<span className="num mr-1.5 font-normal text-muted">({fa(list.length)})</span><span className="flex-1" />
          <motion.svg animate={{ rotate: fold ? 0 : 180 }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="text-muted"><path d="m6 9 6 6 6-6" /></motion.svg></button>
        {!fold && (list.length ? <div className="divide-y divide-line/60 border-t border-line/60">{list.map((r) => {
          const v = votes[r.id]
          return (
            <div key={r.id} className="px-4 py-3.5" onContextMenu={(e) => { if (String(window.getSelection())) return; e.preventDefault(); setMenu({ r, rect: { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY } }) }}>
              <div className="flex items-start gap-3">
                <button onClick={() => window.dispatchEvent(new CustomEvent('open-user', { detail: r.u }))} title="مشاهده پروفایل"><Avatar name={r.u} /></button>
                <div className="min-w-0 flex-1">
                  <b className="block text-sm"><bdi>{r.u}</bdi></b>
                  {r.q && <div className="mt-1.5 truncate rounded-lg bg-surface2/60 px-2.5 py-1.5 text-xs text-muted"><b className="text-ink/80"><bdi>{r.q.u}</bdi>:</b> {r.q.t}</div>}
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-6">{r.t}</p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-5 pr-12 text-xs text-muted">
                <button onClick={() => vote(r.id, 'up')} className={`flex items-center gap-1 ${v === 'up' ? 'text-up' : 'hover:text-ink'}`}>{Ico.up(v === 'up')}<span className="num">{fa(r.up + (v === 'up' ? 1 : 0))}</span></button>
                <button onClick={() => vote(r.id, 'dn')} className={`flex items-center gap-1 ${v === 'dn' ? 'text-down' : 'hover:text-ink'}`}><span className="rotate-180">{Ico.up(v === 'dn')}</span><span className="num">{fa(r.dn + (v === 'dn' ? 1 : 0))}</span></button>
                <button onClick={() => { setTo(r); inp.current?.focus() }} aria-label="پاسخ" title="پاسخ" className="hover:text-ink"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M10 7 5 12l5 5M5 12h9a5 5 0 0 1 5 5v1" /></svg></button>
                <button onClick={(e) => setMenu({ r, rect: e.currentTarget.getBoundingClientRect() })} aria-label="گزینه‌ها" className="grid h-7 w-7 place-items-center rounded-lg hover:bg-surface2 hover:text-ink">{Ico.more}</button>
                <span className="num mr-auto">{r.d}</span>
              </div>
            </div>)
        })}</div> : <EmptyState compact icon="chat" t="هنوز پاسخی ثبت نشده" d="اولین نفری باشید که پاسخ می‌دهد" />)}
      </div>
      <ActionMenu rect={menu?.rect} onClose={() => setMenu(null)} items={menu ? [
        ['پروفایل', MI.profile, () => window.dispatchEvent(new CustomEvent('open-user', { detail: menu.r.u }))],
        ['کپی', MI.copy, () => { navigator.clipboard?.writeText(menu.r.t); toast('متن کپی شد') }],
        ['گزارش', MI.report, () => toast('گزارش شما ثبت شد و بررسی می‌شود'), true]] : []} />
    </Modal>
  )
}

// carousel story viewer: active story in the middle, neighbours as dimmed previews; RTL so the next story sits on the left
function Preview({ st, onClick }) {
  return (
    <button onClick={onClick}
      className="relative hidden h-[min(56vh,440px)] w-48 shrink-0 overflow-hidden rounded-2xl opacity-60 transition-opacity hover:opacity-90 lg:block" style={{ background: `linear-gradient(160deg, ${st.slides[0][1]}, #0c0c0d)` }}>
      <p className="absolute inset-x-3 top-6 line-clamp-3 text-center text-xs font-bold text-white/70">{st.slides[0][0]}</p>
      <span className="absolute inset-0 grid place-content-center justify-items-center gap-1 bg-black/45 text-white">
        <StoryRing><Avatar name={st.u} size={64} /></StoryRing>
        <b className="text-sm">{st.label}</b><span className="text-xs opacity-80">{st.t}</span>
      </span>
    </button>)
}

const REASONS = ['استفاده از الفاظ و کلمات نامناسب', 'محتوای نامربوط به بازار', 'انتشار شماره، لینک یا آی‌دی', 'توهین به فرد، گروه، اقوام و …', 'دلایل دیگر']
// poll sticker inside a story slide: tap to vote, then bars fill with the results and your choice is marked
function StoryPoll({ poll, vote, setVote }) {
  const voted = vote != null
  const res = poll.o.map(([t, pct], k) => { const bump = voted ? (k === vote ? 1 : 0) : 0; return [t, pct + bump] })
  const total = res.reduce((a, [, v]) => a + v, 0)
  return (
    <div onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} className="absolute inset-x-4 bottom-4 z-[2] space-y-2 rounded-2xl bg-black/55 p-3 text-white backdrop-blur">
      <p className="text-center text-sm font-bold">{poll.q}</p>
      {res.map(([t, v], k) => { const pct = Math.round(v / total * 100), mine = vote === k; return (
        <button key={t} disabled={voted} onClick={() => setVote(k)} className="relative flex h-10 w-full items-center justify-between overflow-hidden rounded-xl bg-white/15 px-3 text-sm transition-colors enabled:hover:bg-white/25">
          {voted && <motion.span initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: .6, ease: 'easeOut' }} className={`absolute inset-y-0 right-0 rounded-xl ${mine ? 'bg-brand' : 'bg-white/25'}`} />}
          <span className="relative font-semibold">{t}</span>
          {voted && <span className="num relative flex items-center gap-1.5 text-xs">{mine && <span className="rounded bg-white/25 px-1.5">شما</span>}{fa(pct)}٪</span>}
        </button>) })}
    </div>
  )
}

const ME = 'احسان_مرادی'
// story-to-story swap: the card slides out toward the side the user moved and the next slides in; no resizing
const SWAP = {
  in: (d) => ({ x: d * -260, opacity: 0 }),
  on: { x: 0, opacity: 1 },
  out: (d) => ({ x: d * 260, opacity: 0, pointerEvents: 'none' }),
}
function StoryViewer({ stories, idx, setIdx, onClose, say }) {
  const [votes, setVotes] = useState({})
  const [report, setReport] = useState(false)
  const [i, setI] = useState(0), [prog, setProg] = useState(0)
  const [paused, setPaused] = useState(false), [muted, setMuted] = useState(true), [liked, setLiked] = useState(false)
  const [msg, setMsg] = useState('')
  const story = idx != null ? stories[idx] : null
  useEffect(() => { setI(0); setProg(0); setLiked(false); setReport(false) }, [idx])
  // which way the user moved: the next person comes in from the left (where their preview sits in RTL), the previous from the right
  // direction is fixed at the moment the story changes, so re-renders mid-animation can't flip the leaving card
  const last = useRef(idx), dirRef = useRef(1)
  if (idx !== last.current) { if (idx != null && last.current != null) dirRef.current = idx < last.current ? -1 : 1; last.current = idx }
  const dir = dirRef.current
  useEffect(() => { setProg(0) }, [i])
  const next = () => (i < story.slides.length - 1 ? setI(i + 1) : idx < stories.length - 1 ? setIdx(idx + 1) : onClose())
  const prev = () => (i > 0 ? setI(i - 1) : idx > 0 && setIdx(idx - 1))
  useEffect(() => {
    if (!story || paused) return
    const t = setInterval(() => setProg((p) => (p >= 1 ? 1 : p + 0.02)), 100)   // 5s per slide
    return () => clearInterval(t)
  }, [story, paused, i])
  useEffect(() => { if (prog >= 1) next() }, [prog])
  useEffect(() => {
    if (!story) return
    const k = (e) => { if (e.key === 'ArrowLeft') next(); if (e.key === 'ArrowRight') prev(); if (e.key === ' ') { e.preventDefault(); setPaused((x) => !x) } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  const btn = 'grid h-9 w-9 place-items-center rounded-full text-white hover:bg-white/15'
  return (
    <AnimatePresence>{story && (
      <motion.div data-overlay className="fixed inset-0 z-[70] flex items-center justify-center gap-6 bg-[#0c0c0d] px-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }}>
        <button onClick={onClose} aria-label="بستن" className="absolute left-5 top-5 grid h-10 w-10 place-items-center rounded-full text-2xl text-white hover:bg-white/10"><CloseIcon /></button>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-4 overflow-hidden">{[idx - 2, idx - 1].filter((k) => k >= 0).map((k) => <Preview key={stories[k].u} st={stories[k]} onClick={() => setIdx(k)} />)}</div>
        {idx > 0 ? <button onClick={prev} aria-label="قبلی" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m9 6 6 6-6 6" /></svg></button> : <span className="w-9" />}

        <AnimatePresence mode="popLayout" initial={false} custom={dir}><motion.div key={story.u} custom={dir} variants={SWAP} initial="in" animate="on" exit="out" transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="relative flex h-[min(94vh,820px)] w-[min(94vw,440px)] shrink-0 flex-col overflow-hidden rounded-2xl bg-black shadow-2xl">
          <div className="absolute inset-x-3 top-3 z-10 flex gap-1" dir="ltr">
            {story.slides.map((_, k) => <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30"><span className="block h-full bg-white" style={{ width: `${k < i ? 100 : k === i ? prog * 100 : 0}%` }} /></span>)}
          </div>
          <div className="absolute inset-x-3 top-6 z-10 flex items-center gap-2 text-white">
            <button onClick={() => { if (story.u === ME) return; onClose(); window.dispatchEvent(new CustomEvent('open-user', { detail: story.label })) }} className="flex min-w-0 shrink items-center gap-2 text-right"><Avatar name={story.u} size={34} /><span className="min-w-0"><b className="block truncate whitespace-nowrap text-sm">{story.label}</b><span className="block whitespace-nowrap text-[11px] opacity-70">{story.t}</span></span></button>
            {story.u !== ME && <button onClick={() => { onClose(); window.dispatchEvent(new CustomEvent('open-user', { detail: story.label })) }} className="mr-1 h-7 shrink-0 whitespace-nowrap rounded-full bg-white/15 px-3 text-[11px] font-bold backdrop-blur hover:bg-white/25">مشاهده پروفایل</button>}
            <span className="flex-1" />
            <button onClick={() => setMuted(!muted)} title={muted ? 'صدا' : 'بی‌صدا'} className={btn}>{muted
              ? <svg strokeLinejoin="round" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M11 5 6 9H3v6h3l5 4V5ZM22 9l-6 6M16 9l6 6" /></svg>
              : <svg strokeLinejoin="round" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M11 5 6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>}</button>
            <button onClick={() => setPaused(!paused)} title={paused ? 'پخش' : 'توقف'} className={btn}>{paused
              ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8Z" /></svg>
              : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>}</button>
            <button onClick={() => { setPaused(true); setReport(true) }} title="گزارش استوری" aria-label="گزارش استوری" className={btn}>{Ico.flag}</button>
          </div>
          <div className="relative flex-1" style={{ background: `linear-gradient(160deg, ${story.slides[i][1]}, #05070f)` }} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)}>
            <button aria-label="قبلی" className="absolute inset-y-0 right-0 z-[1] w-1/3" onClick={prev} />
            <button aria-label="بعدی" className="absolute inset-y-0 left-0 z-[1] w-2/3" onClick={next} />
            <AnimatePresence mode="wait"><motion.p key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0 }} className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-3xl font-extrabold leading-relaxed text-white">{story.slides[i][0]}</motion.p></AnimatePresence>
            {story.slides[i][2] && <StoryPoll poll={story.slides[i][2]} vote={votes[`${story.u}-${i}`]} setVote={(k) => { setVotes({ ...votes, [`${story.u}-${i}`]: k }); say('رأی شما ثبت شد') }} />}
          </div>
          <AnimatePresence>{report && (
            <motion.div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} onClick={() => { setReport(false); setPaused(false) }}>
              <motion.div onClick={(e) => e.stopPropagation()} initial={{ y: 60 }} animate={{ y: 0 }} exit={{ pointerEvents: 'none', y: 60 }} className="m-3 space-y-2">
                <div className="overflow-hidden rounded-2xl bg-surface">
                  <h4 className="border-b border-line py-3 text-center text-sm font-bold">گزارش استوری {story.label}</h4>
                  {REASONS.map((r) => <button key={r} onClick={() => { setReport(false); setPaused(false); say('گزارش شما ثبت شد؛ متشکریم') }} className="block w-full border-b border-line/60 py-3.5 text-center text-sm last:border-0 hover:bg-surface2">{r}</button>)}
                </div>
                <button onClick={() => { setReport(false); setPaused(false) }} className="w-full rounded-2xl bg-surface py-3.5 font-semibold hover:bg-surface2">بستن</button>
              </motion.div>
            </motion.div>
          )}</AnimatePresence>
          <form onSubmit={(e) => { e.preventDefault(); if (msg.trim()) { say(`پیام برای ${story.label} ارسال شد`); setMsg('') } }} className="flex items-center gap-2 bg-black p-3">
            <input value={msg} onChange={(e) => setMsg(e.target.value)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} placeholder={`پاسخ به ${story.label}…`} className="h-11 flex-1 rounded-full border border-white/40 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/60 focus:border-white" />
            <motion.button type="button" whileTap={{ scale: 1.3 }} onClick={() => setLiked(!liked)} aria-label="پسندیدن" className={`grid h-10 w-10 place-items-center ${liked ? 'text-down' : 'text-white'}`}><svg strokeLinejoin="round" strokeLinecap="round" width="24" height="24" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11Z" /></svg></motion.button>
            <button aria-label="ارسال" className="grid h-10 w-10 place-items-center text-white"><svg strokeLinecap="round" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M3 11 21 3l-8 18-2-8-8-2Z" /></svg></button>
          </form>
        </motion.div></AnimatePresence>

        {idx < stories.length - 1 ? <button onClick={() => setIdx(idx + 1)} aria-label="بعدی" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30"><svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m15 6-6 6 6 6" /></svg></button> : <span className="w-9" />}
        <div className="flex min-w-0 flex-1 items-center justify-start gap-4 overflow-hidden">{[idx + 1, idx + 2].filter((k) => k < stories.length).map((k) => <Preview key={stories[k].u} st={stories[k]} onClick={() => setIdx(k)} />)}</div>
      </motion.div>
    )}</AnimatePresence>
  )
}

const SYM_TABS = [['latest', 'آخرین نظرات'], ['best', 'نظرات برگزیده'], ['analysis', 'تحلیل']]
// market-wide feed: latest analyses, and posts from people you follow
const FEED_TABS = [['analysis', 'آخرین تحلیل‌ها'], ['following', 'دنبال‌شده‌ها']]
export default function Opinions({ sym, feed, bleed }) {
  const TABS = feed ? FEED_TABS : SYM_TABS
  const [tab, setTab] = useState(feed ? 'analysis' : 'latest')
  // keep the latest/featured/analysis tabs floating right under the symbol's sticky tab bar
  const tabsRef = useRef(null), [barH, setBarH] = useState(0), [stuck, setStuck] = useState(false), [fabHidden, setFabHidden] = useState(false)
  useEffect(() => {
    const sc = tabsRef.current?.closest('.scroll-y'); if (!sc) return
    let last = sc.scrollTop
    // pinned pill when the tabs have scrolled away; compose button hides while scrolling down and returns on scroll up
    const on = () => {
      setStuck(tabsRef.current.getBoundingClientRect().bottom <= sc.getBoundingClientRect().top + barH + 1)
      const y = sc.scrollTop; if (Math.abs(y - last) > 6) { setFabHidden(y > last && y > 80); last = y }
    }
    on(); sc.addEventListener('scroll', on, { passive: true }); return () => sc.removeEventListener('scroll', on)
  }, [barH])
  useEffect(() => { const sc = tabsRef.current?.closest('.scroll-y'), bar = sc?.querySelector('[data-symtabs]'); if (!bar) { setBarH(0); return } const m = () => setBarH(bar.offsetHeight); m(); const ro = new ResizeObserver(m); ro.observe(bar); return () => ro.disconnect() }, [])
  const pick = (k) => { setTab(k); const sc = tabsRef.current?.closest('.scroll-y'); if (sc && stuck) tabsRef.current.scrollIntoView({ block: 'start', behavior: 'smooth' }) }
  const seed = () => feed ? seedPosts(sym).map((p, i) => ({ ...p, follow: p.follow || i % 3 === 0 })) : seedPosts(sym)
  const [posts, setPosts] = useState(seed)
  useEffect(() => setPosts(seed()), [sym.s])
  const [stories, setStories] = useState(STORIES)
  const [seen, setSeen] = useState([])
  const [view, setView] = useState(null)
  const [menu, setMenu] = useState(null)       // { p, rect }
  const [sheet, setSheet] = useState(null)     // 'report' | 'story' | 'write'
  const [draft, setDraft] = useState({ t: '', kind: 'نظر' })
  const say = (m) => toast(m)
  const toggle = (id, k) => setPosts((ps) => ps.map((p) => (p.id !== id ? p : k === 'liked' ? { ...p, liked: !p.liked, disliked: false } : k === 'disliked' ? { ...p, disliked: !p.disliked, liked: false } : { ...p, [k]: !p[k] })))
  const list = posts.filter((p) => (tab === 'following' ? p.follow : tab === 'latest' ? p.kind === 'نظر' : tab === 'best' ? p.best : p.kind === 'تحلیل'))
  const openStory = (k) => { setView(k); setSeen((s) => [...new Set([...s, stories[k].u])]) }
  const nextStory = () => (view < stories.length - 1 ? openStory(view + 1) : setView(null))
  const addStory = (type) => {
    setSheet(null)
    if (type === 'live') { setStories((st) => [{ u: ME, label: 'پخش زنده', t: 'زنده', live: true, slides: [['🔴 پخش زنده شما شروع شد', '#dc2626', undefined]] }, ...st.filter((x) => x.u !== ME)]); return say('پخش زنده شما شروع شد') }
    const s = { u: ME, label: 'استوری شما', t: 'همین حالا', slides: [[{ photo: 'استوری عکس شما', poll: `${sym.s} فردا مثبت یا منفی؟`, q: `سؤالتون درباره ${sym.s} رو بپرسید` }[type], '#1d4ed8', type === 'poll' ? { q: `${sym.s} فردا…`, o: [['مثبت', 50], ['منفی', 50]] } : undefined]] }
    setStories((st) => [s, ...st.filter((x) => x.u !== ME)]); say('استوری شما منتشر شد')
  }
  const mine = stories.find((s) => s.u === ME)

  return (
    <div className={`relative ${bleed ? '-mx-5 -mt-5' : ''}`}>
      {/* stories */}
      <div className="flex gap-4 overflow-x-auto border-b border-line px-5 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button onClick={() => (mine ? openStory(stories.indexOf(mine)) : setSheet('story'))} className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-[11px]">
          <span className="relative">{mine ? <StoryRing seen={seen.includes(mine.u)}><Avatar name="احسان" size={50} /></StoryRing> : <span className="grid h-[60px] w-[60px] place-items-center"><Avatar name="احسان" size={56} /></span>}
            <span onClick={(e) => { e.stopPropagation(); setSheet('story') }} className="absolute -bottom-0.5 -right-0.5 flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 border-surface bg-brand leading-none text-white"><svg className="block shrink-0" strokeLinejoin="round" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span></span>
          استوری شما
        </button>
        {stories.filter((s) => s.u !== ME).map((s) => (
          <button key={s.u} onClick={() => openStory(stories.indexOf(s))} className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-[11px]">
            <StoryRing seen={seen.includes(s.u)}><Avatar name={s.u} size={50} /></StoryRing>
            <span className="w-full truncate">{s.label}</span>
          </button>
        ))}
      </div>
      {/* tabs */}
      {/* in-flow underline tabs */}
      <div ref={tabsRef} className="grid grid-cols-3 border-b border-line">
        {TABS.map(([k, t]) => (
          <button key={k} onClick={() => pick(k)} className={`relative py-3 text-sm ${tab === k ? 'font-bold text-brand-light' : 'text-muted hover:text-ink'}`}>
            <span className="grid"><b className="invisible col-start-1 row-start-1 font-bold">{t}</b><span className="col-start-1 row-start-1">{t}</span></span>{tab === k && <motion.span layoutId="op-tab" className="absolute inset-x-6 -bottom-px h-0.5 rounded-full bg-brand-light" />}
          </button>
        ))}
      </div>
      {/* once those tabs have scrolled away, a blurred pill slides down from the top and stays */}
      <div style={{ top: barH }} className="pointer-events-none sticky z-10 h-0">
        <AnimatePresence>{stuck && (
          <motion.div initial={{ y: -64, opacity: 0 }} animate={{ y: 10, opacity: 1 }} exit={{ pointerEvents: 'none', y: -64, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="flex justify-center">
            <div className="pointer-events-auto grid grid-cols-3 gap-1 rounded-full bg-surface2/85 p-1 shadow-[0_10px_30px_-8px_rgba(0,0,0,.6)] ring-1 ring-line backdrop-blur-xl">
              {TABS.map(([k, t]) => (
                <button key={k} onClick={() => pick(k)} className={`relative whitespace-nowrap rounded-full px-5 py-1.5 text-sm transition-colors ${tab === k ? 'font-bold text-white' : 'text-muted hover:text-ink'}`}>
                  {tab === k && <motion.span layoutId="op-pill" className="absolute inset-0 rounded-full bg-gradient-to-l from-brand-light to-brand-dark shadow-glow" />}
                  <span className="relative grid"><b className="invisible col-start-1 row-start-1 font-bold">{t}</b><span className="col-start-1 row-start-1">{t}</span></span>
                </button>
              ))}
            </div>
          </motion.div>
        )}</AnimatePresence>
      </div>
      <div className="space-y-3 p-5">
        <AnimatePresence initial={false}>{list.map((p) => <Post key={p.id} p={p} me={ME} toggle={toggle} onMenu={(p, rect) => setMenu({ p, rect })} />)}</AnimatePresence>
        {!list.length && (tab === 'following' ? <EmptyState icon="chat" t="هنوز کسی را دنبال نکرده‌اید" d="روی دکمه «دنبال» کنار هر تحلیل‌گر بزنید تا نوشته‌هایش این‌جا بیاید" /> : <EmptyState icon="chat" t="هنوز موردی ثبت نشده است" d="اولین نفری باشید که نظرش را می‌نویسد" />)}
      </div>
      {/* compose */}
      <div className="pointer-events-none sticky bottom-0 z-20 h-0">
        <motion.button animate={{ y: fabHidden ? 120 : 0, opacity: fabHidden ? 0 : 1 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }} whileHover={{ scale: 1.06 }} whileTap={{ scale: .92 }}
          onClick={() => { setDraft({ t: '', kind: tab === 'analysis' ? 'تحلیل' : 'نظر' }); setSheet('write') }} aria-label="نوشتن نظر"
          className={`${FAB_TEXT} absolute bottom-5 left-5`}><span className="grid [&>svg]:h-[18px] [&>svg]:w-[18px]">{Ico.pen}</span>{tab === 'analysis' ? 'نوشتن تحلیل' : 'نوشتن نظر'}</motion.button>
      </div>

      {/* post menu */}
      <ActionMenu rect={menu?.rect} onClose={() => setMenu(null)} items={menu ? [
        ['پروفایل', MI.profile, () => window.dispatchEvent(new CustomEvent('open-user', { detail: menu.p.u }))],
        ['کپی', MI.copy, () => navigator.clipboard?.writeText(menu.p.t).then(() => say('متن کپی شد'), () => say('کپی انجام نشد'))],
        ['اشتراک', MI.share, () => say('لینک نظر کپی شد')],
        ['گزارش', MI.report, () => setSheet('report'), true]] : []} />

      <Modal side open={sheet === 'report'} title="گزارش نظر" onClose={() => setSheet(null)}>
        <p className="mb-3 text-xs leading-6 text-muted">دلیل گزارش این نظر را انتخاب کنید. گزارش شما ناشناس بررسی می‌شود.</p>
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {['استفاده از الفاظ و کلمات نامناسب', 'نظر نامربوط به سهم', 'انتشار شماره، لینک یا آی‌دی', 'توهین به فرد، گروه، اقوام و …', 'دلایل دیگر'].map((r) => (
            <button key={r} onClick={() => { setSheet(null); say('گزارش شما ثبت شد؛ متشکریم') }} className="block w-full px-4 py-3.5 text-center text-sm hover:bg-surface2">{r}</button>
          ))}
        </div>
      </Modal>
      <Modal side open={sheet === 'story'} title="استوری جدید" onClose={() => setSheet(null)}>
        <p className="mb-3 text-xs leading-6 text-muted">نوع استوری را انتخاب کنید. استوری‌ها ۲۴ ساعت نمایش داده می‌شوند.</p>
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {[['photo', 'استوری عکس', Ico.cam], ['poll', 'استوری نظرسنجی', Ico.poll], ['q', 'استوری سوال', Ico.q], ['live', 'پخش زنده', Ico.live]].map(([k, t, ic]) => (
            <button key={k} onClick={() => ((k === 'poll' || k === 'q') && needPlan(k === 'poll' ? 'استوری نظرسنجی' : 'استوری سوال', 'برنزی، نقره‌ای یا طلایی')) || (k !== 'live' && spend(k === 'photo' ? 'story' : 'poll')) || addStory(k)} className={`flex w-full items-center justify-between px-4 py-3.5 text-sm hover:bg-surface2 ${k === 'live' ? 'text-down' : ''}`}>{t}{ic}</button>
          ))}
        </div>
      </Modal>
      <Modal side open={sheet === 'write'} title={`نوشتن ${draft.kind} درباره ${sym.s}`} onClose={() => setSheet(null)}
        actions={<><button onClick={() => setSheet(null)} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button disabled={!draft.t.trim()} onClick={() => {
          setPosts((ps) => [{ id: Date.now(), u: ME, d: 'همین حالا', t: draft.t.trim(), img: draft.img, v: 0, up: 0, dn: 0, c: 0, kind: draft.kind }, ...ps]); setTab(draft.kind === 'تحلیل' ? 'analysis' : 'latest'); setSheet(null); say('منتشر شد')
        }} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-40">انتشار</button></>}>
        <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { const r = new FileReader(); r.onload = () => setDraft((d) => ({ ...d, img: r.result })); r.readAsDataURL(f) } }}
          className={`relative mx-auto grid aspect-square w-56 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${draft.img ? 'border-transparent' : 'border-line hover:border-brand/50'}`}>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files[0]; if (f) { const r = new FileReader(); r.onload = () => setDraft((d) => ({ ...d, img: r.result })); r.readAsDataURL(f) } }} />
          {draft.img ? <><img src={draft.img} alt="" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" /><span className="absolute bottom-2.5 left-2.5 flex h-8 items-center gap-1.5 rounded-lg bg-black/75 px-2.5 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" /></svg>تغییر تصویر</span><button type="button" title="حذف تصویر" aria-label="حذف تصویر" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setDraft((d) => ({ ...d, img: null })) }} className="absolute bottom-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-lg bg-black/75 text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-down"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg></button></>
            : <div className="text-center text-muted"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="mx-auto"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></svg><b className="mt-2 block text-sm text-ink">افزودن تصویر</b><span className="mt-1 block px-4 text-[11px] leading-5">اختیاری · مثلاً تصویر چارت<br />یا اینجا رها کنید</span></div>}
        </label>
        <textarea autoFocus rows={8} maxLength={1000} value={draft.t} onChange={(e) => setDraft({ ...draft, t: e.target.value })} placeholder={draft.kind === 'تحلیل' ? 'حمایت، مقاومت، هدف و حد ضرر را بنویسید…' : 'نظرت درباره این نماد…'}
          className="mt-4 w-full resize-none rounded-xl border border-line bg-surface2/40 p-3 text-sm leading-6 outline-none focus:border-brand" />
        <div className="mt-1 flex justify-between gap-3 text-[11px] text-muted"><span>{draft.kind === 'تحلیل' ? 'تحلیل‌ها پس از تایید ناظر منتشر می‌شوند' : 'از توهین و انتشار لینک یا شماره خودداری کنید'}</span><span className="num shrink-0">{fa(draft.t.length)}/۱۰۰۰</span></div>
      </Modal>

      <StoryViewer stories={stories} idx={view} setIdx={openStory} onClose={() => setView(null)} say={say} />
    </div>
  )
}
