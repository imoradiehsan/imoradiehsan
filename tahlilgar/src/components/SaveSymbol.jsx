import GL from './glyphs'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { fa } from '../data/market'
import { atLimit } from '../data/session'
import { watchLists } from '../data/lists'
import { notes as noteStore, noteDate } from '../data/notes'
import { toast } from './Toast'
import Floating from './Floating'
import EmptyState from './Empty'
import ActionMenu from './ActionMenu'
import { Modal } from './SitePanel'

const G = ({ d, s = 18, fill }) => <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
const IconBtn = ({ on, children, ...p }) => <motion.button whileTap={{ scale: .85 }} {...p} className={`relative grid h-9 w-9 place-items-center rounded-xl transition-colors hover:bg-surface2 ${on ? 'text-amber-400' : 'text-muted hover:text-ink'}`}>{children}</motion.button>

/* ---------- star: choose which watchlists hold this symbol ---------- */
export function WatchStar({ s }) {
  const [lists, setLists] = watchLists.use()
  const [open, setOpen] = useState(false), [adding, setAdding] = useState(false), [name, setName] = useState('')
  const saved = lists.some((l) => l.items.includes(s))
  useEffect(() => { setOpen(false) }, [s])
  useEffect(() => { if (!open) { setAdding(false); setName('') } }, [open])
  const flip = (l) => {
    const has = l.items.includes(s)
    if (!has && atLimit('watchCap', l.items.length)) return setOpen(false)
    const before = l.items
    setLists((ls) => ls.map((x) => (x.id === l.id ? { ...x, items: has ? x.items.filter((y) => y !== s) : [...x.items, s] } : x)))
    if (has) toast(`${s} از «${l.name}» حذف شد`, 'info', { action: { label: 'بازگرداندن', onClick: () => setLists((ls) => ls.map((x) => (x.id === l.id ? { ...x, items: before } : x))) } })
    else toast(`${s} در «${l.name}» ذخیره شد`)
  }
  const create = () => {
    const n = name.trim(); if (!n) return
    if (lists.some((l) => l.name === n)) return toast('دیده‌بانی با این نام دارید', 'warn')
    setLists((ls) => [...ls, { id: 'l' + Date.now(), name: n, items: [s] }]); setAdding(false); setName('')
    toast(`«${n}» ساخته شد و ${s} در آن قرار گرفت`)
  }
  return (
    <div className="relative">
      <IconBtn on={saved} onClick={() => setOpen((v) => !v)} title={saved ? 'ذخیره شده در دیده‌بان' : 'ذخیره در دیده‌بان'} aria-expanded={open}><G d={saved ? GL['star-filled'] : GL.star} fill={saved} s={20} /></IconBtn>
      <AnimatePresence>{open && (
        <Floating gap={8} onClose={() => setOpen(false)} className="w-72 rounded-2xl border border-line bg-surface p-2 shadow-2xl">
          <div className="px-2 pb-2 pt-1 text-sm font-bold">ذخیره {s} در دیده‌بان</div>
          <div className="scroll-y max-h-60">
            {lists.map((l) => { const on = l.items.includes(s); return (
              <button key={l.id} role="checkbox" aria-checked={on} onClick={() => flip(l)} className="flex h-11 w-full items-center gap-2 rounded-xl px-2 text-right text-sm transition-colors hover:bg-surface2">
                <span className="min-w-0 flex-1 truncate">{l.name} <span className="num text-xs text-muted">({fa(l.items.length)})</span></span>
                <motion.span key={on} initial={{ scale: .6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }} className={on ? 'text-amber-400' : 'text-muted'}><G d={on ? GL['star-filled'] : GL.star} fill={on} /></motion.span>
              </button>) })}
          </div>
          <div className="mt-1 border-t border-line pt-1">
            {adding ? (
              <div className="flex h-11 items-center gap-2 px-1">
                <input autoFocus value={name} maxLength={30} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') create(); if (e.key === 'Escape') { e.stopPropagation(); setAdding(false); setName('') } }} placeholder="نام دیده‌بان" className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface2/50 px-3 text-sm outline-none focus:border-brand" />
                <button onClick={create} disabled={!name.trim()} className="h-9 rounded-lg bg-brand px-3 text-xs font-bold text-white transition-opacity hover:bg-brand-dark disabled:opacity-40">ذخیره</button>
              </div>
            ) : (
              <button onClick={() => { if (atLimit('watch', lists.length)) return setOpen(false); setAdding(true) }} className="flex h-11 w-full items-center gap-2 rounded-xl px-2 text-sm font-medium text-brand-light transition-colors hover:bg-brand/10"><G d={GL.plus} />ساخت دیده‌بان جدید</button>
            )}
          </div>
        </Floating>
      )}</AnimatePresence>
    </div>
  )
}

/* ---------- notes: this symbol's notes, all notes, and a composer in the same drawer ---------- */
export function NotesButton({ s, openSym }) {
  const [all, setAll] = noteStore.use()
  const [open, setOpen] = useState(false), [tab, setTab] = useState('sym')
  const [draft, setDraft] = useState(null)   // { id?, s, title, text }: kept when the drawer closes, so nothing typed is lost
  const [menu, setMenu] = useState(null)
  const body = useRef(null)
  const mine = all.filter((n) => n.s === s), rows = tab === 'sym' ? mine : all
  const orig = draft?.id && all.find((n) => n.id === draft.id)
  const dirty = draft && (orig ? draft.title !== orig.title || draft.text !== orig.text : !!(draft.title.trim() || draft.text.trim()))
  useEffect(() => { const f = () => show(); addEventListener('sym-notes', f); return () => removeEventListener('sym-notes', f) })
  const compose = (n) => { if (!n && atLimit('note', all.length)) return setOpen(false); setDraft(n ? { id: n.id, s: n.s, title: n.title, text: n.text } : { s, title: '', text: '' }) }
  const show = () => { setTab('sym'); if (!dirty || draft.s !== s) setDraft(null); setOpen(true) }
  const close = () => { setMenu(null); setOpen(false) }
  const ok = !!(draft && (draft.title.trim() || draft.text.trim()))
  const save = () => {
    if (!ok) return
    const v = { title: draft.title.trim(), text: draft.text.trim(), at: Date.now() }
    setAll((ns) => (orig ? [{ ...orig, ...v }, ...ns.filter((n) => n.id !== orig.id)] : [{ id: 'n' + Date.now(), s: draft.s, ...v }, ...ns]))
    setDraft(null); toast(orig ? 'یادداشت ویرایش شد' : 'یادداشت ذخیره شد')
  }
  const remove = (n) => { const i = all.indexOf(n); setAll((ns) => ns.filter((x) => x.id !== n.id)); toast('یادداشت حذف شد', 'info', { action: { label: 'بازگرداندن', onClick: () => setAll((ns) => (ns.some((x) => x.id === n.id) ? ns : [...ns.slice(0, i), n, ...ns.slice(i)])) } }) }
  const field = 'w-full rounded-xl border border-line bg-surface2/40 px-4 text-sm outline-none transition-colors focus:border-brand'
  const primary = 'flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-sm font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-40'
  return (
    <>
      <IconBtn onClick={show} title={mine.length ? `یادداشت‌ها (${fa(mine.length)})` : 'یادداشت'}><G d={GL.edit} s={20} />
        {mine.length > 0 && <span className="num absolute bottom-0.5 left-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-white">{fa(mine.length)}</span>}</IconBtn>
      <Modal side open={open} onClose={close} title={draft ? `${draft.id ? 'ویرایش یادداشت' : 'یادداشت جدید'} ${draft.s}` : `یادداشت‌های ${s}`}
        actions={draft
          ? <><button onClick={save} disabled={!ok || (orig && !dirty)} className={primary}>ذخیره</button><button onClick={() => setDraft(null)} className="h-11 flex-1 rounded-xl border border-line text-sm font-bold transition-colors hover:bg-surface2">انصراف</button></>
          : <button onClick={() => compose()} className={primary}><G d={GL.plus} />یادداشت جدید</button>}>
        {draft ? (
          <div className="flex flex-1 flex-col gap-3" onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save() }}>
            <input autoFocus={!draft.id} value={draft.title} maxLength={60} onChange={(e) => setDraft({ ...draft, title: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); body.current?.focus() } }} placeholder="عنوان یادداشت" aria-label="عنوان یادداشت" className={`${field} h-11 shrink-0 font-bold`} />
            <textarea ref={body} autoFocus={!!draft.id} value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} placeholder="متن یادداشت؛ مثلاً دلیل خرید، حد ضرر یا هدف قیمتی" aria-label="متن یادداشت" className={`${field} min-h-[200px] resize-none py-3 leading-7`} />
            <p className="text-[11px] text-muted">فقط خودتان می‌بینید و روی همین دستگاه می‌ماند.</p>
          </div>
        ) : (<>
          <div className="seg !flex mb-4">{[['sym', s, mine.length], ['all', 'همه یادداشت‌ها', all.length]].map(([k, t, n]) => (
            <button key={k} onClick={() => setTab(k)} className="seg-item flex-1">
              {tab === k && <motion.span layoutId="note-tab" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
              <span className={`relative ${tab === k ? 'font-bold text-brand-light' : ''}`}>{t} <span className="num">({fa(n)})</span></span>
            </button>))}</div>
          {rows.length === 0 ? <EmptyState icon="list" t={tab === 'sym' ? `برای ${s} یادداشتی ندارید` : 'هنوز یادداشتی ندارید'} d="دلیل خرید، حد ضرر یا هدف قیمتی را بنویسید تا بعداً یادتان بماند." />
            : <div className="divide-y divide-line">
              {rows.map((n) => (
                <div key={n.id} className="group relative py-3.5 first:pt-0">
                  <div className="flex items-center gap-2">
                    {tab === 'all' && <button onClick={() => { close(); openSym(n.s) }} title={`باز کردن ${n.s}`} className="shrink-0 rounded-lg bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand-light transition-colors hover:bg-brand/20">{n.s}</button>}
                    <span className="num flex-1 text-[11px] text-muted">{noteDate(n.at)}</span>
                    <button onClick={(e) => setMenu({ n, rect: e.currentTarget.getBoundingClientRect() })} aria-label="گزینه‌های یادداشت" className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-surface2 hover:text-ink"><G d={GL.more} /></button>
                  </div>
                  <button onClick={() => compose(n)} title="ویرایش یادداشت" className="mt-1 block w-full text-right">
                    {n.title && <b className="block break-words text-sm leading-6 transition-colors group-hover:text-brand-light">{n.title}</b>}
                    {n.text && <span className={`line-clamp-4 whitespace-pre-wrap break-words text-[13px] leading-6 ${n.title ? 'text-muted' : ''}`}>{n.text}</span>}
                  </button>
                </div>))}
            </div>}
        </>)}
      </Modal>
      {menu && <ActionMenu rect={menu.rect} onClose={() => setMenu(null)} items={[['ویرایش', <G d={GL.pencil} />, () => compose(menu.n)], ['حذف', <G d={GL.trash} />, () => remove(menu.n), true]]} />}
    </>
  )
}
