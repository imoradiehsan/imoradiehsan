import { avatarUri } from '../data/avatar'
import PlanRing, { tierOf } from './PlanRing'
import { ico as _ico } from './Icon'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { Search, Chat, Danger, EditSquare, ArrowLeft, Send } from 'react-iconly'
import { fa } from '../data/market'
import { Modal } from './SitePanel'
import { Post as OpinionPost } from './Social'
import { toast } from './Toast'
import EmptyState from './Empty'
import ActionMenu from './ActionMenu'
import { FAB_TEXT, FabBar, useFabHidden } from './Fab'
import { motion } from 'framer-motion'

const ico = (I, s = 20) => _ico(I, s)
const card = 'rounded-2xl border border-line bg-surface2/25 dark:bg-card'

// shared: right panel picks a chat, left panel shows posts or that chat
let st = { chat: null, view: null, blocked: [], muted: [], me: { name: 'احسان مرادی', bio: 'تحلیل‌گر بازار سرمایه · تکنیکال و پرایس اکشن' } }; const subs = new Set()
const setSt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useSt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)

const Avatar_ = ({ n, s = 40 }) => (
  <img src={avatarUri(n)} alt="" width={s} height={s} className="shrink-0 rounded-full" style={{ width: s, height: s }} />
)
const Avatar = ({ n, s = 40, img, me: isMe }) => <PlanRing tier={tierOf(n, isMe || n === 'احسان مرادی')} size={s}><Avatar_ n={n} s={s} img={img} /></PlanRing>
const openUser = (u) => (e) => { e?.stopPropagation(); window.dispatchEvent(new CustomEvent('open-user', { detail: u })) }
const TONES = ['bg-gradient-to-br from-emerald-500 to-teal-700', 'bg-gradient-to-br from-amber-400 to-orange-600', 'bg-gradient-to-br from-pink-500 to-rose-700', 'bg-gradient-to-br from-violet-500 to-indigo-700', 'bg-surface2 !text-muted']

const DMS = [
  ['کاربر_۱۰۱', 'سلام، برای ساختن شرط فیلتر راهنمایی می‌خواستم', '۰۳ آذر', true],
  ['سهام‌یار', 'لطفاً خلاصه‌اش را در چند جمله بگویید', '۲۵ بهمن'], ['trader_07', 'امشب؟', '۲۵ بهمن'], ['بورس‌باز', 'سلام', '۲۵ بهمن'],
  ['نگاه_بازار', 'چرا امروز این‌قدر افت کرد؟', '۲۵ بهمن'], ['user_552', 'سلام، ویدیو برایم پخش نمی‌شود', '۱۳ بهمن'], ['سرمایه‌گذار۲۴', 'سلام', '۲۳ دی'],
  ['چارت‌خوان', 'اگر ممکن است نظرتان را درباره این نماد بگویید', '۰۹ اردیبهشت'], ['شاخص‌بین', 'به نظرتان شاخص تا کجا بالا می‌رود؟', '۰۸ اردیبهشت'],
  ['market_fan', 'سلام', '۰۶ اردیبهشت'], ['روند_صعودی', 'بازار فردا مثبت است یا منفی؟', '۳۰ فروردین'], ['سبزپوش', 'سلام', '۲۹ فروردین'], ['تحلیل‌دوست', 'تشکر', '۱۵ فروردین'],
].map(([u, m, d, fresh], i) => ({ u, m, d, fresh, tone: TONES[i % TONES.length] }))

const USERS = ['سهام‌یار', 'سهام_۱۴۰۵', 'سهام‌دار نمونه', 'سهام‌شناس', 'سهام‌نگار', 'سهام_پلاس', 'سهام‌آموز', 'تحلیل‌دوست', 'بورس‌باز', 'چارت‌خوان', 'شاخص‌بین', 'نگاه_بازار']

/* ---------- right panel ---------- */
// followers / following: a side sheet with both lists as tabs
const FOL_NAMES = ['بورس‌باز', 'سرمایه‌گذار_صبور', 'نوسان‌گیر', 'معامله‌گر_شب', 'پرایس‌اکشن', 'بنیادی‌کار', 'چارتیست', 'تریدر_تازه‌کار', 'موج‌سوار', 'سهام‌یار', 'سهام‌شناس', 'تحلیل‌دوست']
const folList = (seed, n) => Array.from({ length: Math.min(n, 30) }, (_, i) => FOL_NAMES[(seed + i * 5) % FOL_NAMES.length] + (i >= FOL_NAMES.length ? '_' + fa(i) : ''))
export function FollowSheet({ u, counts, tab, onTab, onClose }) {
  const [fol, setFol] = useState({})
  const seed = [...(u || '')].reduce((a, c) => a + c.charCodeAt(0), 0)
  const n = tab === 'in' ? counts[0] : counts[1], list = folList(seed + (tab === 'in' ? 0 : 3), n)
  return (
    <Modal side open={!!tab} onClose={onClose} title={u}>
      <div className="seg mb-3 w-full">{[['in', 'دنبال‌کننده', counts[0]], ['out', 'دنبال‌کرده', counts[1]]].map(([k, t, c]) => <button key={k} onClick={() => onTab(k)} className={`seg-item flex-1 ${tab === k ? 'bg-brand font-bold text-white hover:text-white' : ''}`}>{t} <span className="num opacity-70">{fa(c)}</span></button>)}</div>
      {!list.length ? <div className="grid h-48 place-items-center text-center text-sm text-muted">{tab === 'in' ? 'هنوز کسی دنبال نکرده است' : 'هنوز کسی را دنبال نکرده است'}</div>
        : <div className="-mx-2">{list.map((x, i) => (
          <div key={x} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-surface2">
            <button onClick={(e) => { onClose(); openUser(x)(e) }} className="flex min-w-0 flex-1 items-center gap-3 text-right"><Avatar n={x} s={38} img={TONES[i % TONES.length]} /><span className="min-w-0"><b className="block truncate text-sm">{x}</b><span className="text-[11px] text-muted">{fa((seed * (i + 3)) % 400 + 5)} دنبال‌کننده</span></span></button>
            <button onClick={() => setFol({ ...fol, [x]: !fol[x] })} className={`h-8 shrink-0 rounded-lg px-3.5 text-xs font-bold transition-colors ${fol[x] ? 'border border-line text-muted' : 'bg-brand text-white hover:bg-brand-dark'}`}>{fol[x] ? 'دنبال شده' : 'دنبال کردن'}</button>
          </div>))}
          {n > list.length && <div className="py-3 text-center text-[11px] text-muted">و {fa(n - list.length)} نفر دیگر</div>}</div>}
    </Modal>
  )
}

export function ProfileSide({ push }) {
  const { me } = useSt()
  const [edit, setEdit] = useState(false), [draft, setDraft] = useState(me), [fs, setFs] = useState(null)
  const okName = draft.name.trim().length >= 3 && /^[\u0600-\u06FFa-zA-Z0-9_ ]+$/.test(draft.name)
  const stats = [['تحلیل شخصی', 25], ['تحلیل کلی', 0], ['دنبال‌کننده', 569], ['دنبال‌کرده', 0]]
  const rows = [['dm', 'پیام‌های مستقیم', Chat, DMS.filter((x) => x.fresh).length], ['usearch', 'جستجوی کاربر', Search], ['blocked', 'کاربران مسدود شده', Danger]]
  return (
    <div className="scroll-y h-full space-y-3 p-3">
      <div className={`${card} overflow-hidden text-center`}>
        <div className="relative h-20 overflow-hidden bg-gradient-to-l from-brand-light via-brand to-brand-dark"><i aria-hidden className="absolute -left-6 -top-10 h-28 w-28 rounded-full bg-white/10" /><i aria-hidden className="absolute right-10 top-8 h-16 w-16 rounded-full bg-white/10" /></div>
        <div className="relative -mt-10 px-4 pb-4">
          <div className="mx-auto w-fit rounded-full p-1 bg-surface dark:bg-card"><Avatar n={me.name} s={76} /></div>
          <b className="mt-2 flex items-center justify-center gap-1 text-base">{me.name}<svg width="18" height="18" viewBox="0 0 24 24" aria-label="تأییدشده" className="shrink-0"><path fill="#3C7CFF" d="M12 1.5l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z" /><path d="M8 12.2l2.7 2.7L16.2 9.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></b>
          <p className="mx-auto mt-1 max-w-[260px] text-xs leading-6 text-muted">{me.bio}</p>
          <div className="mt-4 grid grid-cols-4">{stats.map(([t, v], i) => i < 2 ? <div key={t}><b className="num block text-base">{fa(v)}</b><span className="text-[10px] text-muted">{t}</span></div>
            : <button key={t} onClick={() => setFs(i === 2 ? 'in' : 'out')} className="rounded-xl transition-colors hover:bg-surface2"><b className="num block text-base">{fa(v)}</b><span className="text-[10px] text-muted">{t}</span></button>)}</div>
          <button onClick={() => { setDraft(me); setEdit(true) }} className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand/10 text-sm font-bold text-brand-light transition-colors hover:bg-brand/20">{ico(EditSquare, 16)}ویرایش پروفایل</button>
        </div>
      </div>
      <div className={`${card} p-1.5`}>{rows.map(([k, t, I, n]) => (
        <button key={k} onClick={() => push({ k, title: t })} className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm hover:bg-surface2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-surface2 text-muted group-hover:bg-brand/15 group-hover:text-brand-light">{ico(I, 18)}</span>
          <span className="flex-1 text-right">{t}</span>
          {n > 0 && <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-down px-1.5 text-[10px] font-bold text-white">{fa(n)}</span>}
          <span className="text-muted">{ico(ArrowLeft, 16)}</span>
        </button>))}</div>

      <FollowSheet u={me.name} counts={[stats[2][1], stats[3][1]]} tab={fs} onTab={setFs} onClose={() => setFs(null)} />
      <Modal side open={edit} onClose={() => setEdit(false)} title="ویرایش پروفایل"
        actions={<><button disabled={!okName} onClick={() => { setSt({ me: draft }); setEdit(false); toast('پروفایل به‌روز شد') }} className="h-11 flex-1 rounded-xl bg-brand font-bold text-white disabled:opacity-40">تایید</button></>}>
        <div className="space-y-4 text-sm">
          <div className="flex items-center gap-3"><Avatar n={draft.name || '؟'} s={56} /><button onClick={() => toast('در نسخه نهایی، انتخاب تصویر باز می‌شود', 'info')} className="text-sm font-bold text-brand-light">تغییر تصویر پروفایل</button></div>
          <div><label className="mb-1.5 block text-xs font-bold">نام کاربری</label>
            <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="h-11 w-full rounded-xl border border-line bg-surface2/40 px-3 outline-none focus:border-brand/60" />
            <ul className="mt-2 space-y-1 text-[11px] leading-5 text-muted"><li>• نام کاربری تا یک ماه قابل تعویض نیست.</li><li className={draft.name && !okName ? 'text-down' : ''}>• حداقل ۳ حرف و فقط حروف فارسی و انگلیسی، اعداد و _</li></ul></div>
          <div><label className="mb-1.5 block text-xs font-bold">بیوگرافی</label>
            <textarea value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value.slice(0, 150) })} rows={3} className="w-full resize-none rounded-xl border border-line bg-surface2/40 px-3 py-2.5 leading-6 outline-none focus:border-brand/60" /></div>
        </div>
      </Modal>
    </div>
  )
}

export function DmList() {
  const { chat } = useSt()
  useEffect(() => () => setSt({ chat: null }), [])  // leaving the list resets the left panel
  return (
    <div className="scroll-y h-full p-2">{DMS.map((x) => (
      <button key={x.u} onClick={() => setSt({ chat: x.u })} className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-right transition-colors ${chat === x.u ? 'bg-brand/10' : 'hover:bg-surface2'}`}>
        <span role="button" title="مشاهده پروفایل" onClick={openUser(x.u)}><Avatar n={x.u} s={40} img={x.tone} /></span>
        <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><b className="truncate text-sm">{x.u}</b><span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted">{x.fresh && <i className="h-1.5 w-1.5 rounded-full bg-down" />}{x.d}</span></span>
          <span className={`mt-0.5 block truncate text-xs ${x.fresh ? 'text-ink' : 'text-muted'}`}>{x.m}</span></span>
      </button>))}</div>
  )
}

export function UserSearch({ push }) {
  const [q, setQ] = useState('سهام'), [fol, setFol] = useState({})
  const list = USERS.filter((u) => !q.trim() || u.includes(q.trim()))
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 p-3 pb-1"><label className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface2/40 px-3 text-muted focus-within:border-brand">
        {ico(Search, 18)}<input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="نام کاربری را جستجو کنید…" className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" /></label></div>
      <div className="scroll-y min-h-0 flex-1 p-2">{list.map((u, i) => (
        <div key={u} className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-surface2">
          <button onClick={() => push({ k: 'uprof', u, tone: TONES[i % TONES.length], title: u })} className="flex min-w-0 flex-1 items-center gap-3 text-right"><Avatar n={u} s={36} img={TONES[i % TONES.length]} /><b className="flex-1 truncate text-sm">{u}</b></button>
          <button onClick={() => setFol({ ...fol, [u]: !fol[u] })} className={`h-8 rounded-lg px-3.5 text-xs font-bold transition-colors ${fol[u] ? 'border border-line text-muted' : 'bg-brand text-white'}`}>{fol[u] ? 'دنبال شده' : 'دنبال کردن'}</button>
        </div>))}
        {!list.length && <div className="grid h-32 place-items-center text-xs text-muted">کاربری پیدا نشد</div>}</div>
    </div>
  )
}

export function UserProfile({ u, tone, back }) {
  const { blocked, muted } = useSt()
  const [fol, setFol] = useState(false), [menu, setMenu] = useState(false), [ask, setAsk] = useState(false), [fs, setFs] = useState(null)
  const n = u.length * 37
  useEffect(() => { setSt({ view: u }); return () => setSt({ view: null, chat: null }) }, [u])
  const stats = [['تحلیل شخصی', 0], ['تحلیل کلی', n % 40], ['دنبال‌کننده', n % 90 + (fol ? 1 : 0)], ['دنبال‌کرده', n % 7]]
  const isMuted = muted.includes(u), isBlocked = blocked.includes(u)
  const row = 'flex h-12 w-full items-center justify-between px-4 text-sm font-bold transition-colors hover:bg-surface2'
  return (
    <div className="scroll-y h-full p-3">
      <div className={`${card} overflow-hidden text-center`}>
        <div className="relative h-20 overflow-hidden bg-gradient-to-l from-brand-light via-brand to-brand-dark"><i aria-hidden className="absolute -left-6 -top-10 h-28 w-28 rounded-full bg-white/10" /></div>
        <div className="relative -mt-10 px-4 pb-4">
          <div className="mx-auto w-fit rounded-full bg-surface p-1 dark:bg-card"><Avatar n={u} s={76} img={tone} /></div>
          <b className="mt-2 block text-base">{u}</b>
          {isBlocked && <span className="mt-1 inline-block rounded-full bg-down/15 px-2 py-0.5 text-[11px] font-bold text-down">مسدود شده</span>}
          <div className="mt-4 grid grid-cols-4">{stats.map(([t, v], i) => i < 2 ? <div key={t}><b className="num block text-base">{fa(v)}</b><span className="text-[10px] text-muted">{t}</span></div>
            : <button key={t} onClick={() => setFs(i === 2 ? 'in' : 'out')} className="rounded-xl transition-colors hover:bg-surface2"><b className="num block text-base">{fa(v)}</b><span className="text-[10px] text-muted">{t}</span></button>)}</div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => setFol(!fol)} className={`h-10 flex-1 rounded-xl text-sm font-bold ${fol ? 'border border-line text-muted hover:bg-surface2' : 'bg-brand text-white'}`}>{fol ? 'دنبال شده' : 'دنبال کردن'}</button>
            <button onClick={() => setSt({ chat: u })} className="h-10 flex-1 rounded-xl bg-brand/10 text-sm font-bold text-brand-light hover:bg-brand/20">پیام</button>
            <button onClick={() => setMenu(true)} aria-label="گزینه‌های بیشتر" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-muted hover:bg-surface2 hover:text-ink"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg></button>
          </div>
        </div>
      </div>

      <FollowSheet u={u} counts={[stats[2][1], stats[3][1]]} tab={fs} onTab={setFs} onClose={() => setFs(null)} />
      <Modal side open={menu} onClose={() => setMenu(false)} title={u}>
        <div className="-mx-1 divide-y divide-line overflow-hidden rounded-xl border border-line">
          <button className={row} onClick={() => { setSt({ muted: isMuted ? muted.filter((x) => x !== u) : [...muted, u] }); setMenu(false); toast(isMuted ? 'صدای کاربر باز شد' : 'کاربر بی‌صدا شد') }}>{isMuted ? 'لغو بی‌صدا' : 'بی‌صدا کردن'}<svg strokeLinejoin="round" strokeLinecap="round" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" /></svg></button>
          <button className={row + ' text-down'} onClick={() => { setMenu(false); isBlocked ? (setSt({ blocked: blocked.filter((x) => x !== u) }), toast('کاربر از حالت مسدود خارج شد')) : setAsk(true) }}>{isBlocked ? 'رفع مسدودی' : 'مسدود کردن'}<svg strokeLinejoin="round" strokeLinecap="round" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="m5.7 5.7 12.6 12.6" /></svg></button>
          <button className={row + ' text-down'} onClick={() => { setMenu(false); toast('گزارش شما ثبت شد و بررسی می‌شود') }}>گزارش کاربر<svg strokeLinejoin="round" strokeLinecap="round" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v3H5zM12 3v2M4.5 6l1.5 1.5M19.5 6 18 7.5" /></svg></button>
        </div>
      </Modal>

      <Modal open={ask} onClose={() => setAsk(false)} title="مسدود کردن کاربر"
        actions={<><button onClick={() => { setSt({ blocked: [...blocked, u] }); setAsk(false); toast('کاربر مسدود شد') }} className="h-11 flex-1 rounded-xl bg-down font-bold text-white">مسدود کردن</button><button onClick={() => setAsk(false)} className="h-11 flex-1 rounded-xl border border-line font-bold hover:bg-surface2">انصراف</button></>}>
        <p className="text-sm leading-7">آیا از مسدود کردن «{u}» مطمئن هستید؟ پیام‌ها و پست‌های این کاربر دیگر به شما نمایش داده نمی‌شود.</p>
      </Modal>
    </div>
  )
}

export function Blocked() {
  const { blocked } = useSt()
  if (blocked.length) return (
    <div className="scroll-y h-full p-2">{blocked.map((u, i) => (
      <div key={u} className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-surface2">
        <Avatar n={u} s={36} img={TONES[i % TONES.length]} /><b className="flex-1 truncate text-sm">{u}</b>
        <button onClick={() => { setSt({ blocked: blocked.filter((x) => x !== u) }); toast('کاربر از حالت مسدود خارج شد') }} className="h-8 rounded-lg border border-line px-3.5 text-xs font-bold hover:bg-surface2">رفع مسدودی</button>
      </div>))}</div>
  )
  return (
    <EmptyState icon="user" t="کاربر مسدود شده‌ای وجود ندارد" d="کاربرانی که مسدود کنید اینجا نمایش داده می‌شوند" />
  )
}

/* ---------- left panel ---------- */
const MONTHS = ['اردیبهشت', 'فروردین', 'بهمن', 'دی', 'آذر', 'آبان', 'مهر', 'شهریور', 'مرداد', 'تیر', 'خرداد', 'شهریور']
const POSTS = [...MONTHS.map((m, i) => ({ k: 'p' + i, kind: 'cup', t: m, y: i < 3 ? '۱۴۰۴' : '۱۴۰۳', d: `${i < 3 ? '۰۴' : '۰۳'}/${fa(12 - i).padStart(2, '۰')}/۰۲`, up: 40 + i * 7, c: i % 4, v: 2400 + i * 310 })),
  { k: 'top', kind: 'promo', t: 'برترین‌های پیش‌بینی', s: 'برترین پیش‌بینی‌کنندگان بازار را در بخش پیش‌بینی ببینید.', d: '۰۳/۰۸/۲۰', up: 64, c: 2, v: 3100 }, { k: 'upd', kind: 'promo', t: 'به‌روزرسانی کنید', s: 'نسخه جدید تحلیل‌گر بورس منتشر شد؛ برنامه را به‌روزرسانی کنید.', d: '۰۳/۰۷/۰۵', up: 88, c: 5, v: 4200 }]

function Post({ p }) {
  const [open, setOpen] = useState(false)
  return (
    <>
    <button onClick={() => setOpen(true)} className="group relative flex aspect-square flex-col items-start overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-brand-light to-brand-dark p-3 text-right text-white">
      {p.img && <img src={p.img} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <i aria-hidden className="absolute -left-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
      {!p.img && <span className="relative block text-[10px] opacity-80">{p.kind === 'cup' ? `سری مسابقات پیش‌بینی بازار ${p.y}` : 'تحلیل‌گر بورس'}</span>}
      {!p.img && <b className={`relative mt-1 block ${p.kind === 'cup' ? 'text-2xl' : 'text-lg leading-7'}`}>{p.t}</b>}
      {!p.img && <span className="absolute bottom-2 left-3 text-5xl drop-shadow-lg">{p.kind === 'cup' ? '🏆' : '📱'}</span>}
      <span className="num absolute bottom-3 right-3 flex items-center gap-1 text-[11px] opacity-90"><svg strokeLinejoin="round" strokeLinecap="round" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>{fa(p.v / 1000, 1)}k</span>
      <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15" />
    </button>
      <PostSheet p={p} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const SEED_C = [['سهام‌یار', 'تبریک به برندگان 👏'], ['چارت‌خوان', 'مسابقه ماه بعد کی شروع میشه؟'], ['شاخص‌بین', 'عالی بود، ممنون از تحلیل‌گر بورس']]
function PostSheet({ p, open, onClose }) {
  const { me } = useSt()
  const [liked, setLiked] = useState(false), [cs, setCs] = useState(SEED_C), [v, setV] = useState('')
  const send = () => { if (!v.trim()) return; setCs([...cs, [me.name, v.trim()]]); setV('') }
  const text = p.kind === 'cup'
    ? `🎉 برندگان سری مسابقات پیش‌بینی بازار بورس، ${p.t} ${p.y} 🎉\nدر بازار پر افت و خیز بورس، در ماه گذشته برندگان مسابقه پیش‌بینی موفق به دریافت اشتراک برنزی ۱ ماهه رایگان شدند 🥈\nبرای اطلاعات بیشتر درباره شرکت در مسابقه به پست‌های قبلی پروفایل تحلیل‌گر بورس مراجعه کنید.\nمعاملات پرسودی را برایتان آرزومندیم 🌱`
    : p.s
  return (
    <Modal side open={open} onClose={onClose} title="پست">
      <div className="space-y-4 text-sm">
        <div className="flex items-center gap-3"><Avatar n="ت" s={40} /><span className="flex-1"><b className="block">تحلیل‌گر بورس</b><span className="num text-xs text-muted">{p.d}</span></span></div>
        <p className="whitespace-pre-line leading-7">{text}</p>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-brand-light to-brand-dark p-5 text-white">
          <i aria-hidden className="absolute -left-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <span className="relative block text-xs opacity-85">{p.kind === 'cup' ? `سری مسابقات پیش‌بینی بازار ${p.y}` : 'تحلیل‌گر بورس'}</span>
          <b className="relative mt-1 block text-4xl">{p.t}</b>
          {p.kind === 'cup' && <div className="relative mt-4 space-y-2 text-xs">{[['🥇 نفرات اول', '۷۵٪'], ['🥈 نفرات دوم', '۶۰٪'], ['🥉 نفرات سوم', '۵۰٪']].map(([t, x]) => (
            <div key={t} className="rounded-lg bg-white/15 px-3 py-2"><b className="block text-amber-200">{t}</b><span className="opacity-85">کاربران موفق به پیش‌بینی صحیح بالای {x}</span></div>))}</div>}
          <span className="absolute bottom-3 left-4 text-6xl drop-shadow-lg">{p.kind === 'cup' ? '🏆' : '📱'}</span>
        </div>
        <div className="flex items-center gap-5 border-y border-line py-2.5 text-xs text-muted">
          <button onClick={() => setLiked(!liked)} className={`flex items-center gap-1 ${liked ? 'text-up' : 'hover:text-ink'}`}><svg strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 4 4 13h5v7h6v-7h5z" /></svg><span className="num">{fa(p.up + (liked ? 1 : 0))}</span></button>
          <span className="num">{fa(cs.length)} نظر</span>
          <span className="num mr-auto text-brand-light">{fa(p.v / 1000, 1)}k بازدید</span>
        </div>
        <div className="space-y-3">{cs.map(([u, t], i) => (
          <div key={i} className="flex gap-2.5"><button title="مشاهده پروفایل" onClick={u === me.name ? undefined : (e) => { onClose(); openUser(u)(e) }} className="self-start"><Avatar n={u} s={32} img={TONES[i % TONES.length]} /></button><div className="min-w-0 flex-1 rounded-xl bg-surface2/50 px-3 py-2"><b className="block text-xs">{u}</b><span className="text-sm leading-6">{t}</span></div></div>))}</div>
        <div className="sticky bottom-0 flex items-center gap-2 rounded-xl border border-line bg-surface p-1.5 focus-within:border-brand">
          <input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="نظر خود را بنویسید…" className="h-9 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted" />
          <button onClick={send} disabled={!v.trim()} className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white disabled:opacity-40">{ico(Send, 18)}</button>
        </div>
      </div>
    </Modal>
  )
}

function Chat_({ u }) {
  const x = DMS.find((d) => d.u === u) || { u, tone: TONES[u.length % TONES.length], d: 'اخیراً' }
  const [msgs, setMsgs] = useState(x.m ? [{ me: false, t: x.m, d: x.d }] : []), [v, setV] = useState('')
  const send = () => { if (!v.trim()) return; setMsgs([...msgs, { me: true, t: v.trim(), d: 'الان' }]); setV('') }
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-5 pb-3">
        <button title="مشاهده پروفایل" onClick={openUser(u)} className="flex flex-1 items-center gap-3 text-right"><Avatar n={u} s={40} img={x.tone} /><span className="flex-1"><b className="block text-sm hover:text-brand-light">{u}</b><span className="text-[11px] text-muted">آخرین بازدید {x.d}</span></span></button>
        <button onClick={() => setSt({ chat: null })} className="h-9 rounded-xl border border-line px-3 text-xs font-bold hover:bg-surface2">بستن گفت‌وگو</button>
      </div>
      <div className="scroll-y min-h-0 flex-1"><div className="space-y-2 px-5 py-4">{!msgs.length && <div className="grid h-48 place-items-center text-center"><div><b className="block text-sm">گفت‌وگو با {u}</b><span className="mt-1 block text-xs text-muted">اولین پیام خود را بنویسید</span></div></div>}{msgs.map((m, i) => (
        <div key={i} className={`flex ${m.me ? 'justify-start' : 'justify-end'}`}><div className={`max-w-[70%] rounded-2xl px-3.5 py-2 text-sm leading-7 ${m.me ? 'rounded-bl-md bg-brand text-white' : 'rounded-br-md bg-surface2'}`}>{m.t}<span className="mt-0.5 block text-left text-[10px] opacity-60">{m.d}</span></div></div>))}</div></div>
      <div className="shrink-0 px-5 pb-5"><div className="flex items-center gap-2 rounded-xl border border-line bg-surface2/40 p-1.5 focus-within:border-brand">
        <input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="پیام خود را بنویسید…" className="h-9 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted" />
        <button onClick={send} disabled={!v.trim()} className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white disabled:opacity-40">{ico(Send, 18)}</button></div></div>
    </div>
  )
}

const TXT = {
  pub: [['دعوای حقوقی‌ها متأسفانه ادامه دارد ولی بنیاد نماد خوب است و نگرانی ندارم.', '#خودرو', '۰۵/۰۴/۱۷', 5, 1, 3, 0], ['حجم امروز تقریباً سه برابر میانگین بود؛ برای سیگنال دیگر چه می‌خواهید؟ با پایانی مثبت.', '#فولاد', '۰۵/۰۴/۱۶', 5, 1, 1, 1], ['صبر کنید تا حمایت تثبیت شود، عجله نکنید.', '#شپنا', '۰۵/۰۳/۲۹', 12, 4, 0, 2]],
  an: [['به نظر به سمت سقف کانال حرکت می‌کند؛ اندیکاتورها فعلاً در اشباع خرید هستند و نشانه خروج وجود ندارد.', '#تحلیل شاخص کل بورس', '۵ روز پیش', 198, 0, 0, 0], ['تا سقف کانال جای رشد دارد.', '#تحلیل شاخص کل بورس', '۰۵/۰۹/۲۵', 3500, 2, 0, 3], ['قضاوت با خودتان: یا وارد کانال جدید می‌شود یا اصلاح به‌زودی شروع می‌شود.', '#تحلیل شاخص کل بورس', '۰۵/۰۹/۱۵', 2900, 3, 0, 1]],
}
function TextFeed({ u, tab }) {
  const [ps, setPs] = useState(() => TXT[tab].map(([t, tag, d, v, up, dn, c], i) => ({ id: i, u, t: t + '\n' + tag, d, v, up, dn, c, kind: tab === 'an' ? 'تحلیل' : 'نظر' })))
  const toggle = (id, k) => setPs(ps.map((p) => {
    if (p.id !== id) return p
    const q = { ...p, [k]: !p[k] }
    if (k === 'liked' && q.liked) q.disliked = false
    if (k === 'disliked' && q.disliked) q.liked = false
    return q
  }))
  const [menu, setMenu] = useState(null)
  useEffect(() => { if (!menu) return; const f = () => setMenu(null); window.addEventListener('scroll', f, true); window.addEventListener('resize', f); return () => { window.removeEventListener('scroll', f, true); window.removeEventListener('resize', f) } }, [menu])
  const I = (d) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
  const items = [
    ['پروفایل', I(<><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="2.5" /><path d="M8.5 17a3.5 3.5 0 0 1 7 0" /></>), () => openUser(menu.p.u)()],
    ['کپی', I(<><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2" /></>), () => { navigator.clipboard?.writeText(menu.p.t).catch(() => {}); toast('متن کپی شد') }],
    ['اشتراک', I(<><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" /></>), () => { navigator.clipboard?.writeText(location.href).catch(() => {}); toast('لینک پست کپی شد') }],
    ['گزارش', I(<path d="M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v3H5zM12 3v2M4.5 6l1.5 1.5M19.5 6 18 7.5" />), () => toast('گزارش شما ثبت شد و بررسی می‌شود'), true],
  ]
  return (
    <div className="space-y-3">
      {ps.map((p) => <OpinionPost key={p.id} p={p} me="" toggle={toggle} onMenu={(p, r) => setMenu({ p, r })} />)}
      <ActionMenu rect={menu?.r} onClose={() => setMenu(null)} items={items.map(([t, ic, f, red]) => [t, ic, f, red])} />
    </div>
  )
}

export function ProfileView() {
  const { chat, view } = useSt()
  if (chat) return <Chat_ key={chat} u={chat} />
  return <Feed key={view || 'me'} />
}

function Feed() {
  const { me, view, blocked } = useSt()
  const [tab, setTab] = useState(() => (st.view ? 'pub' : 'me'))
  const [mine, setMine] = useState([]), [compose, setCompose] = useState(false)
  const ref = useRef(null), fabHidden = useFabHidden(ref)
  return (
    <div className="relative h-full">
    <div ref={ref} className="scroll-y h-full">
      <div className="glass-bar sticky top-0 z-10 grid grid-cols-3 border-b border-line bg-surface">
        {[['me', 'شخصی', view ? 0 : POSTS.length], ['pub', 'عمومی', view ? TXT.pub.length : 0], ['an', 'تحلیل', view ? TXT.an.length : 0]].map(([k, t, n]) => (
          <button key={k} onClick={() => setTab(k)} className={`relative py-3 text-sm ${tab === k ? 'font-bold text-brand-light' : 'text-muted hover:text-ink'}`}>
            <span className="grid"><b className="invisible col-start-1 row-start-1 font-bold">{t}</b><span className="col-start-1 row-start-1">{t}</span></span>{tab === k && <motion.span layoutId="pf-tab" className="absolute inset-x-6 -bottom-px h-0.5 rounded-full bg-brand-light" />}
          </button>))}
      </div>
      <div className="px-5 py-4">
        {view && blocked.includes(view) ? <EmptyState icon="user" t="این کاربر را مسدود کرده‌اید" d="برای دیدن پست‌ها، او را از فهرست مسدودها خارج کنید" />
          : view && tab !== 'me' ? <TextFeed key={tab} u={view} tab={tab} />
          : tab === 'me' && !view ? <div className="grid grid-cols-4 gap-3 pb-20">{[...mine, ...POSTS].map((p) => <Post key={p.k} p={p} />)}</div>
          : <EmptyState icon={tab === 'an' ? 'chart' : 'post'} t={`هنوز ${tab === 'me' ? 'پست شخصی' : tab === 'pub' ? 'پست عمومی' : 'تحلیلی'} منتشر نشده است`} d={view ? 'این کاربر هنوز در این بخش پستی ندارد' : 'پست‌هایی که منتشر کنید اینجا نمایش داده می‌شوند'} />}
      </div>
    </div>
    {tab === 'me' && !view && <FabBar hidden={fabHidden} className="left-5"><button onClick={() => setCompose(true)} className={FAB_TEXT}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" /></svg>پست جدید</button></FabBar>}
    <NewPost open={compose} onClose={() => setCompose(false)} onPost={(x) => { setMine([x, ...mine]); setCompose(false); toast('پست منتشر شد') }} />
    </div>
  )
}

function NewPost({ open, onClose, onPost }) {
  const [img, setImg] = useState(null), [cap, setCap] = useState('')
  useEffect(() => { if (open) { setImg(null); setCap('') } }, [open])
  const pick = (f) => { if (!f) return; const r = new FileReader(); r.onload = () => setImg(r.result); r.readAsDataURL(f) }
  return (
    <Modal side open={open} onClose={onClose} title="پست جدید"
      actions={<><button onClick={onClose} className="h-11 flex-1 rounded-xl border border-line text-sm text-muted hover:text-ink">انصراف</button><button disabled={!img} onClick={() => onPost({ k: 'n' + Date.now(), kind: 'img', img, t: cap, d: 'اکنون', up: 0, c: 0, v: 0 })} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-40">انتشار</button></>}>
      <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]) }}
        className={`relative mx-auto grid aspect-square w-56 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${img ? 'border-transparent' : 'border-line hover:border-brand/50'}`}>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files[0])} />
        {img ? <><img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" /><span className="absolute bottom-2.5 left-2.5 flex h-8 items-center gap-1.5 rounded-lg bg-black/75 px-2.5 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" /></svg>تغییر تصویر</span><button type="button" title="حذف تصویر" aria-label="حذف تصویر" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setImg(null) }} className="absolute bottom-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-lg bg-black/75 text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-down"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg></button></>
          : <div className="text-center text-muted"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="mx-auto"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></svg><b className="mt-2 block text-sm text-ink">انتخاب تصویر</b><span className="mt-1 block px-4 text-[11px] leading-5">یا اینجا رها کنید<br />تصویر مربعی بهتر دیده می‌شود</span></div>}
      </label>
      <textarea value={cap} onChange={(e) => setCap(e.target.value.slice(0, 1000))} rows={8} placeholder="توضیح پست (اختیاری)" className="mt-4 w-full resize-none leading-6 rounded-xl border border-line bg-surface2/40 p-3 text-sm outline-none focus:border-brand" />
      <span className="num mt-1 block text-left text-[11px] text-muted">{fa(cap.length)}/۱۰۰۰</span>
    </Modal>
  )
}
