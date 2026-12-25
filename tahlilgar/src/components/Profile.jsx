import { useState, useSyncExternalStore } from 'react'
import { Search, Chat, Danger, EditSquare, ArrowLeft, Send } from 'react-iconly'
import { fa } from '../data/market'
import { Modal } from './SitePanel'
import { toast } from './Toast'

const ico = (I, s = 20) => <I set="light" size={s} primaryColor="currentColor" />
const card = 'rounded-2xl border border-line bg-surface2/25 dark:bg-card'

// shared: right panel picks a chat, left panel shows posts or that chat
let st = { chat: null, me: { name: 'علی رضایی', bio: 'تحلیل‌گر بازار سرمایه · تکنیکال و پرایس اکشن' } }; const subs = new Set()
const setSt = (p) => { st = { ...st, ...p }; subs.forEach((f) => f()) }
const useSt = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => st)

const Avatar = ({ n, s = 40, img }) => (
  <span style={{ width: s, height: s, fontSize: s * .38 }} className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${img || 'bg-gradient-to-br from-brand-light to-brand-dark'}`}>{n[0]}</span>
)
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
export function ProfileSide({ push }) {
  const { me } = useSt()
  const [edit, setEdit] = useState(false), [draft, setDraft] = useState(me)
  const okName = draft.name.trim().length >= 3 && /^[\u0600-\u06FFa-zA-Z0-9_ ]+$/.test(draft.name)
  const stats = [['تحلیل شخصی', 25], ['تحلیل کلی', 0], ['دنبال‌کننده', 569], ['دنبال‌کرده', 0]]
  const rows = [['dm', 'پیام‌های مستقیم', Chat, DMS.filter((x) => x.fresh).length], ['usearch', 'جستجوی کاربر', Search], ['blocked', 'کاربران مسدود شده', Danger]]
  return (
    <div className="scroll-y h-full space-y-3 p-3">
      <div className={`${card} p-4 text-center`}>
        <div className="mx-auto w-fit"><Avatar n={me.name} s={72} /></div>
        <b className="mt-3 flex items-center justify-center gap-1 text-base">{me.name}<svg width="16" height="16" viewBox="0 0 24 24" className="text-brand-light"><path fill="currentColor" d="m12 2 2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></b>
        <p className="mt-1 text-xs leading-6 text-muted">{me.bio}</p>
        <div className="mt-4 grid grid-cols-4 divide-x divide-x-reverse divide-line rounded-xl bg-surface2/40 py-2.5">{stats.map(([t, v]) => (
          <div key={t}><b className="num block text-sm">{fa(v)}</b><span className="text-[10px] text-muted">{t}</span></div>))}</div>
        <button onClick={() => { setDraft(me); setEdit(true) }} className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-line text-sm font-bold hover:bg-surface2">{ico(EditSquare, 16)}ویرایش پروفایل</button>
      </div>
      <div className={`${card} p-1.5`}>{rows.map(([k, t, I, n]) => (
        <button key={k} onClick={() => push({ k, title: t })} className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm hover:bg-surface2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-surface2 text-muted group-hover:bg-brand/15 group-hover:text-brand-light">{ico(I, 18)}</span>
          <span className="flex-1 text-right">{t}</span>
          {n > 0 && <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-down px-1.5 text-[10px] font-bold text-white">{fa(n)}</span>}
          <span className="text-muted">{ico(ArrowLeft, 16)}</span>
        </button>))}</div>

      <Modal open={edit} onClose={() => setEdit(false)} title="ویرایش پروفایل"
        actions={<><button disabled={!okName} onClick={() => { setSt({ me: draft }); setEdit(false); toast('پروفایل به‌روز شد') }} className="h-11 flex-1 rounded-xl bg-brand font-bold text-white disabled:opacity-40">تایید</button><button onClick={() => setEdit(false)} className="h-11 flex-1 rounded-xl border border-line font-bold hover:bg-surface2">بستن</button></>}>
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
  return (
    <div className="scroll-y h-full p-2">{DMS.map((x) => (
      <button key={x.u} onClick={() => setSt({ chat: x.u })} className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-right transition-colors ${chat === x.u ? 'bg-brand/10' : 'hover:bg-surface2'}`}>
        <Avatar n={x.u} s={40} img={x.tone} />
        <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><b className="truncate text-sm">{x.u}</b><span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted">{x.fresh && <i className="h-1.5 w-1.5 rounded-full bg-down" />}{x.d}</span></span>
          <span className={`mt-0.5 block truncate text-xs ${x.fresh ? 'text-ink' : 'text-muted'}`}>{x.m}</span></span>
      </button>))}</div>
  )
}

export function UserSearch() {
  const [q, setQ] = useState('سهام'), [fol, setFol] = useState({})
  const list = USERS.filter((u) => !q.trim() || u.includes(q.trim()))
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 p-3 pb-1"><label className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface2/40 px-3 text-muted focus-within:border-brand">
        {ico(Search, 18)}<input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="نام کاربری را جستجو کنید…" className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" /></label></div>
      <div className="scroll-y min-h-0 flex-1 p-2">{list.map((u, i) => (
        <div key={u} className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-surface2">
          <Avatar n={u} s={36} img={TONES[i % TONES.length]} /><b className="flex-1 truncate text-sm">{u}</b>
          <button onClick={() => setFol({ ...fol, [u]: !fol[u] })} className={`h-8 rounded-lg px-3.5 text-xs font-bold transition-colors ${fol[u] ? 'border border-line text-muted' : 'bg-brand text-white'}`}>{fol[u] ? 'دنبال شده' : 'دنبال کردن'}</button>
        </div>))}
        {!list.length && <div className="grid h-32 place-items-center text-xs text-muted">کاربری پیدا نشد</div>}</div>
    </div>
  )
}

export function Blocked() {
  return (
    <div className="grid h-full place-items-center p-6 text-center">
      <div><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface2/40 text-muted dark:bg-card">{ico(Danger, 24)}</span>
        <b className="mt-3.5 block text-sm">کاربر مسدود شده‌ای وجود ندارد</b>
        <span className="mt-1 block text-xs text-muted">کاربرانی که مسدود کنید اینجا نمایش داده می‌شوند</span></div>
    </div>
  )
}

/* ---------- left panel ---------- */
const MONTHS = ['اردیبهشت', 'فروردین', 'بهمن', 'دی', 'آذر', 'آبان', 'مهر', 'شهریور', 'مرداد', 'تیر', 'خرداد', 'شهریور']
const POSTS = [...MONTHS.map((m, i) => ({ k: 'p' + i, kind: 'cup', t: m, y: i < 3 ? '۱۴۰۴' : '۱۴۰۳', d: `${i < 3 ? '۰۴' : '۰۳'}/${fa(12 - i).padStart(2, '۰')}/۰۲`, up: 40 + i * 7, c: i % 4, v: 2400 + i * 310 })),
  { k: 'top', kind: 'promo', t: 'برترین‌های پیش‌بینی', s: 'برترین پیش‌بینی‌کنندگان بازار را در بخش پیش‌بینی ببینید.', d: '۰۳/۰۸/۲۰', up: 64, c: 2, v: 3100 }, { k: 'upd', kind: 'promo', t: 'به‌روزرسانی کنید', s: 'نسخه جدید تحلیل‌گر بورس منتشر شد؛ برنامه را به‌روزرسانی کنید.', d: '۰۳/۰۷/۰۵', up: 88, c: 5, v: 4200 }]

function Post({ p, me }) {
  const [liked, setLiked] = useState(false)
  return (
    <article className={`${card} p-4`}>
      <div className="flex items-center gap-3"><Avatar n={me.name} s={40} /><span className="min-w-0 flex-1"><b className="block truncate text-sm">{me.name}</b><span className="num text-xs text-muted">{p.d}</span></span></div>
      <p className="mt-3 text-sm leading-7">{p.kind === 'cup' ? `نتایج مسابقه پیش‌بینی بازار ماه ${p.t} ${p.y} اعلام شد. به برندگان این ماه تبریک می‌گوییم 🎉` : p.s}</p>
      <div className="relative mt-3 flex h-40 items-center justify-between overflow-hidden rounded-xl bg-gradient-to-l from-brand-light to-brand-dark px-6 text-white">
        <i aria-hidden className="absolute -left-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
        <span className="relative"><span className="block text-xs opacity-80">{p.kind === 'cup' ? `سری مسابقات پیش‌بینی بازار ${p.y}` : 'تحلیل‌گر بورس'}</span><b className="mt-1 block text-3xl">{p.t}</b></span>
        {p.kind === 'cup' ? <span className="relative text-7xl drop-shadow-lg">🏆</span> : <span className="relative text-6xl">📱</span>}
      </div>
      <div className="mt-3 flex items-center gap-5 border-t border-line/60 pt-3 text-xs text-muted">
        <button onClick={() => setLiked(!liked)} className={`flex items-center gap-1 ${liked ? 'text-up' : 'hover:text-ink'}`}><svg width="16" height="16" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 4 4 13h5v7h6v-7h5z" /></svg><span className="num">{fa(p.up + (liked ? 1 : 0))}</span></button>
        <span className="flex items-center gap-1"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 5h16v11H8l-4 4z" /></svg><span className="num">{fa(p.c)}</span></span>
        <span className="num mr-auto flex items-center gap-1 text-brand-light"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>{fa(p.v / 1000, 1)} k</span>
      </div>
    </article>
  )
}

function Chat_({ u }) {
  const x = DMS.find((d) => d.u === u)
  const [msgs, setMsgs] = useState([{ me: false, t: x.m, d: x.d }]), [v, setV] = useState('')
  const send = () => { if (!v.trim()) return; setMsgs([...msgs, { me: true, t: v.trim(), d: 'الان' }]); setV('') }
  return (
    <div className="flex h-full flex-col">
      <div className="mx-auto flex w-full max-w-3xl shrink-0 items-center gap-3 border-b border-line px-6 pb-3">
        <Avatar n={u} s={40} img={x.tone} /><span className="flex-1"><b className="block text-sm">{u}</b><span className="text-[11px] text-muted">آخرین بازدید {x.d}</span></span>
        <button onClick={() => setSt({ chat: null })} className="h-9 rounded-xl border border-line px-3 text-xs font-bold hover:bg-surface2">بستن گفت‌وگو</button>
      </div>
      <div className="scroll-y min-h-0 flex-1"><div className="mx-auto max-w-3xl space-y-2 px-6 py-4">{msgs.map((m, i) => (
        <div key={i} className={`flex ${m.me ? 'justify-start' : 'justify-end'}`}><div className={`max-w-[70%] rounded-2xl px-3.5 py-2 text-sm leading-7 ${m.me ? 'rounded-bl-md bg-brand text-white' : 'rounded-br-md bg-surface2'}`}>{m.t}<span className="mt-0.5 block text-left text-[10px] opacity-60">{m.d}</span></div></div>))}</div></div>
      <div className="mx-auto w-full max-w-3xl shrink-0 px-6 pb-5"><div className="flex items-center gap-2 rounded-xl border border-line bg-surface2/40 p-1.5 focus-within:border-brand">
        <input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="پیام خود را بنویسید…" className="h-9 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted" />
        <button onClick={send} disabled={!v.trim()} className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white disabled:opacity-40">{ico(Send, 18)}</button></div></div>
    </div>
  )
}

export function ProfileView() {
  const { chat, me } = useSt()
  const [tab, setTab] = useState('me')
  if (chat) return <Chat_ key={chat} u={chat} />
  return (
    <div className="scroll-y h-full">
      <div className="sticky top-0 z-10 grid grid-cols-3 border-b border-line bg-bg px-5">
        {[['me', 'شخصی', POSTS.length], ['pub', 'عمومی', 0], ['an', 'تحلیل', 0]].map(([k, t, n]) => (
          <button key={k} onClick={() => setTab(k)} className={`relative py-3 text-sm ${tab === k ? 'font-bold text-brand-light' : 'text-muted hover:text-ink'}`}>{t} <span className="num text-xs text-muted">({fa(n)})</span>{tab === k && <i className="absolute inset-x-6 -bottom-px h-0.5 rounded-full bg-brand" />}</button>))}
      </div>
      <div className="space-y-3 px-5 py-4">
        {tab === 'me' ? POSTS.map((p) => <Post key={p.k} p={p} me={me} />)
          : <div className="grid h-64 place-items-center text-center"><div><b className="block text-sm">هنوز {tab === 'pub' ? 'پست عمومی' : 'تحلیلی'} منتشر نشده است</b><span className="mt-1 block text-xs text-muted">پست‌هایی که منتشر کنید اینجا نمایش داده می‌شوند</span></div></div>}
      </div>
    </div>
  )
}
