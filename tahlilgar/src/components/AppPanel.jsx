import Gate from './Gate'
import { atLimit } from '../data/session'
import Tooltip from './Tooltip'
import { useEffect, useRef, useState } from 'react'
import { toast } from './Toast'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { createPortal } from 'react-dom'
import { LineChart, Line, YAxis, ResponsiveContainer } from 'recharts'
import { Search, Notification, Category, Chart, Wallet, Message, Plus, Delete, TimeCircle, InfoSquare } from 'react-iconly'
import { SYMBOLS, fa } from '../data/market'
import { Change } from './Count'
import { useSort, SortHead } from './sort'
import { Marquee } from './OverviewExtra'
import Watchlist from './Watchlist'
import { MENUS, READY, menuIco } from './SitePanel'
import DragRow from './DragRow'
import { IndustryList } from './Industry'
import { SettingsNav } from './Settings'
import { ProfileSide, DmList, UserSearch, Blocked, UserProfile } from './Profile'
import { LearnSide, LearnCat, FaqSide, DocSide } from './Learn'
import { FilterSide, FilterList } from './Filters'
import { StrategySide, StrategyList } from './Strategies'
import { ToolsList, TOOLS, useTools, toolTitle } from './Tools'
import { CreditSide, SubSide, SupportSide } from './AccountSide'
import { CompareToggle } from './Subscription'
import { selectInboxMsg } from './Account'
import { InboxList, useInbox, inboxUnread } from './Account'
import { OptionSide, OptionList } from './Option'
import { AlertsHome, AlertForm, AlertHistory, AlertHelp } from './Alerts'

const TABS = [
  { k: 'watch', t: 'دیده‌بان', I: Category },
  { k: 'port', t: 'پرتفوی', I: Wallet },
  { k: 'alert', t: 'هشدار', I: Notification },
  { k: 'ind', t: 'صنایع', I: Chart },
  { k: 'inbox', t: 'صندوق پیام', I: Message },
]

// app-panel views that accompany a site-panel page (not on the rail)
const MAX_PINS = 10
const DEF_PINS = ['r:port', 'r:alert', 'r:ind', 'r:inbox']
const HEAD_IC = (k) => function HeadIcon({ size = 20 }) { return menuIco(k, size) }   // same icons as the header menus
// same groups, order and names as the header menus
const AS_TAB = { alert: 'r:alert', vport: 'r:port' }
const CATALOG = () => {
  const inHead = new Set(MENUS.flatMap(([, items]) => items.map((x) => AS_TAB[x[0]]).filter(Boolean)))
  const panel = TABS.slice(1).filter((x) => !inHead.has('r:' + x.k)).map((x) => ['r:' + x.k, x.t, x.I])
  const seen = new Set()
  const groups = MENUS.map(([t, items]) => [t, items.filter((x) => x[0] !== 'watch').map((x) => {
    const k = AS_TAB[x[0]] || x[0], tab = k.startsWith('r:') && TABS.find((y) => 'r:' + y.k === k)
    return tab ? [k, x[1], tab.I] : [k, x[1], HEAD_IC(x[0]), !READY.has(x[0])]
  }).filter((x) => !seen.has(x[0]) && seen.add(x[0])).sort((a, b) => !!a[3] - !!b[3])])
  // panel-only tabs join the header group they belong to: portfolio and industries under امکانات, inbox under سایر
  const home = { 'r:inbox': 'سایر' }
  for (const it of panel) { const g = groups.find(([t]) => t === (home[it[0]] || 'امکانات')) || groups[0]; g[1].unshift(it) }
  return groups.filter((g) => g[1].length)
}
const findPin = (k) => { for (const [, items] of CATALOG()) { const f = items.find((x) => x[0] === k); if (f) return f } }
const PAGE_TABS = { option: 'آپشن', filter: 'فیلترنویسی', strategy: 'استراتژی‌ها', tools: 'ابزارها', settings: 'تنظیمات', credit: 'تاریخچه تراکنش‌ها', sub: 'اشتراک من', support: 'پشتیبانی', learn: 'آموزش', faq: 'سوالات متداول', about: 'درباره ما', rules: 'قوانین و مقررات', social: 'پروفایل' }

export default function AppPanel({ openPage, indView, setIndView, sym, setSym, tab, setTab, collapsed, setCollapsed, setAlertIntro, alertReq }) {
  const [curPage, setCurPage] = useState(() => window.__curPage || null)
  const [extOn, setExtOn] = useState(null)
  useEffect(() => { const f = (e) => setCurPage(e.detail); window.addEventListener('page-changed', f); return () => window.removeEventListener('page-changed', f) }, [])
  const pinsRef = useRef(null)
  const [pins, setPins] = useState(() => { try { return JSON.parse(localStorage.getItem('rail-pins')) || DEF_PINS } catch { return DEF_PINS } })
  const [edit, setEdit] = useState(false)
  pinsRef.current = pins
  const savePins = (n) => { setPins(n); try { localStorage.setItem('rail-pins', JSON.stringify(n)) } catch {} if (tab !== 'watch' && !n.includes('r:' + tab) && TABS.some((x) => x.k === tab)) goTab('watch') }
  useEffect(() => {
    const AS = { alert: 'r:alert', vport: 'r:port' }
    const tog = ({ detail: k0 }) => { const k = AS[k0] || (TABS.some((x) => x.k === k0) ? 'r:' + k0 : k0); if (k === 'watch' || k === 'r:watch') return; const cur = pinsRef.current; if (cur.includes(k)) { savePins(cur.filter((x) => x !== k)); toast('از منوی کناری برداشته شد') } else if (cur.length >= MAX_PINS) toast(`منوی کناری حداکثر ${MAX_PINS} مورد دارد`, 'warn'); else { savePins([...cur, k]); toast('به منوی کناری اضافه شد') } }
    const ed = () => setEdit(true)
    addEventListener('pin-toggle', tog); addEventListener('edit-pins', ed)
    return () => { removeEventListener('pin-toggle', tog); removeEventListener('edit-pins', ed) }
  }, [])
  // Each rail tab has its own page stack, like a phone app: root page + pushed sub-pages
  const [stack, setStack] = useState([])
  // a page opened from elsewhere (header, a button in the left panel) switches the tab too: start it at its root,
  // never on a sub-page left open in the previous tab
  const [stackTab, setStackTab] = useState(tab)
  if (stackTab !== tab) { setStackTab(tab); setStack([]) }
  const [dir, setDir] = useState(1)
  const [alerts, setAlerts] = useState([{ id: 1, s: 'خودرو', type: 'general', cond: 'از بین رفتن صف خرید' }, { id: 2, s: 'فولاد', type: 'value', metric: 'قیمت آخرین معامله', op: 'بزرگتر از', val: '۶۵۰۰' }])
  const [help, setHelp] = useState(false)
  const unread = inboxUnread(useInbox())
  useEffect(() => { if (tab === 'ind' && !indView) setIndView({ name: 'فلزات اساسی', mode: 'list' }) }, [tab])
  useEffect(() => { setAlertIntro?.(tab === 'alert' && alerts.length === 0) }, [tab, alerts.length])
  useEffect(() => { if (alertReq) { setDir(1); setTimeout(() => setStack([{ k: 'newAlert', title: 'هشدار جدید', a: alertReq.preset }]), 0) } }, [alertReq])
  const saveAlert = (a) => { if (!alerts.some((b) => b.id === a.id) && atLimit('alert', alerts.length)) return false; setAlerts((al) => (al.some((b) => b.id === a.id) ? al.map((b) => (b.id === a.id ? a : b)) : [...al, a])); back() }
  useEffect(() => {
    const f = (e) => { window.dispatchEvent(new CustomEvent('open-page', { detail: 'social' })); setTimeout(() => { setDir(1); setStack([{ k: 'uprof', u: e.detail, title: e.detail }]) }, 60) }
    window.addEventListener('open-user', f); return () => window.removeEventListener('open-user', f)
  }, [])
  const push = (page) => { setDir(1); setStack((st) => [...st, page]) }
  const back = () => { setDir(-1); setStack((st) => st.slice(0, -1)) }
  const goTab = (k) => { setDir(1); setStack([]); setTab(k) }
  const { tool, bar } = useTools()
  const root = (tab === 'tools' && toolTitle(tool)) || PAGE_TABS[tab] || TABS.find((x) => x.k === tab)?.t || ''
  const page = stack.at(-1)
  const crumbs = [root, ...stack.map((p) => p.title)]
  const pageKey = tab + (tab === 'tools' ? ':' + tool : '') + '/' + stack.map((p) => p.title).join('/')
  const nav = { push, back, setSym, sym }
  return (
    <aside className="glass-panel flex w-full bg-surface lg:h-full lg:w-auto lg:shrink-0">
      {/* Side rail — like an app's nav bar, pinned to the screen edge */}
      <nav className="relative z-40 flex w-[60px] shrink-0 flex-col items-center gap-1 overflow-y-auto overflow-x-hidden border-l border-line bg-surface py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:max-h-full">
        {[TABS[0], ...pins.map((k) => (k.startsWith('r:') ? TABS.find((x) => x.k === k.slice(2)) : (() => { const f = findPin(k); return f && { k, t: f[1], I: f[2], ext: true } })())).filter(Boolean)].map(({ k, t, I, ext }) => (
          <button key={k} data-rail={k} data-rail-t={t} onClick={() => { if (ext) { setExtOn(k); return window.dispatchEvent(new CustomEvent('open-feature', { detail: k })) } setExtOn(null); const now = Date.now(); if (tab === k) { if (now - (AppPanel.sw || 0) > 450) setCollapsed(!collapsed) } else { AppPanel.sw = now; goTab(k); setCollapsed(false); if (k === 'inbox') openPage?.('inbox') } }} className="group relative grid h-[clamp(34px,5.2vh,44px)] w-11 shrink-0 place-items-center">
            {(ext ? extOn === k && curPage === k : !(extOn && curPage === extOn) && tab === k && !collapsed) && <motion.span layoutId={ext ? 'tab-ext' : 'tab'} className="absolute inset-0 rounded-xl bg-brand/15" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            {k === 'inbox' && unread > 0 && <span className="num pointer-events-none absolute right-[3px] top-[3px] z-10 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-brand px-1 pt-px text-[10px] font-bold leading-none text-white ring-[2.5px] ring-surface">{fa(unread)}</span>}
            <span className={`relative ${(ext ? extOn === k && curPage === k : !(extOn && curPage === extOn) && tab === k && !collapsed) ? 'text-brand-light' : 'text-muted group-hover:text-ink'}`}>{k === TABS[0].k
              ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M15 4v16" />{!collapsed && <path d="M15 4h3a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-3z" fill="currentColor" fillOpacity=".25" stroke="none" />}<path d={collapsed ? 'M10.5 9.5 8 12l2.5 2.5' : 'M8 9.5 10.5 12 8 14.5'} /></svg>
              : <I set={tab === k && !collapsed ? 'bold' : 'light'} size={22} primaryColor="currentColor" />}</span>
            <Tooltip title={k === TABS[0].k ? (collapsed ? 'باز کردن پنل' : tab === k ? 'بستن پنل' : t) : t} side="left" />
          </button>
        ))}
        
        <PinEditor open={edit} close={() => setEdit(false)} pins={pins} save={savePins} />
        <div className="min-h-2 flex-1" />
        <button title="ویرایش منو" aria-label="ویرایش منو" onClick={() => setEdit(true)} className="sticky bottom-0 shrink-0 bg-surface grid h-11 w-11 place-items-center rounded-xl text-muted transition-colors hover:bg-surface2 hover:text-ink">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" /></svg>
        </button>
      </nav>

      <div data-content className="flex min-w-0 flex-1 flex-col lg:min-h-0 lg:w-[var(--right-w)] lg:flex-none lg:overflow-hidden">
        {/* App bar — phone style: back button, current page title, breadcrumb */}
        <div className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-2">
          <AnimatePresence initial={false}>
            {stack.length > 0 && (
              <motion.button key="back" onClick={back} title="بازگشت" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 40 }} exit={{ pointerEvents: 'none', opacity: 0, width: 0 }}
                className="grid h-10 shrink-0 place-items-center overflow-hidden rounded-xl text-ink hover:bg-surface2 active:scale-90">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </motion.button>
            )}
          </AnimatePresence>
          <div className="min-w-0 flex-1 overflow-hidden px-2 leading-tight">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div key={pageKey} custom={dir} initial={{ opacity: 0, x: dir * -24 }} animate={{ opacity: 1, x: 0 }} exit={{ pointerEvents: 'none', opacity: 0, x: dir * 24 }} transition={{ duration: .2 }}>
                <div className="truncate font-bold">{page ? page.title : root}</div>
              </motion.div>
            </AnimatePresence>
          </div>
          {!page && tab === 'tools' && bar}
          {!page && tab === 'sub' && <CompareToggle />}
          {!page && tab === 'alert' && <>
            <button onClick={() => push({ k: 'alertHistory', title: 'سابقه هشدارها' })} title="سابقه هشدارها" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><TimeCircle set="light" size={20} primaryColor="currentColor" /></button>
            <button onClick={() => setHelp(true)} title="راهنما" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><InfoSquare set="light" size={20} primaryColor="currentColor" /></button>
          </>}
          <AlertHelp open={help} close={() => setHelp(false)} />
        </div>

        <>
          <motion.div key={pageKey} custom={dir} className={`min-h-0 flex-1 bg-surface ${!page && (tab === 'watch' || tab === 'port' || tab === 'ind' || tab === 'inbox' || tab === 'credit') ? 'relative overflow-hidden' : 'scroll-y'}`} initial={{ opacity: 0, x: dir * -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .18, ease: [.2, .8, .2, 1] }}>
            {page?.k === 'newAlert' ? <AlertForm init={page.a || (page.x && { s: page.x.s })} onSave={saveAlert} onCancel={back} />
            : page?.k === 'alertHistory' ? <AlertHistory />
            : page?.k === 'learnCat' ? <LearnCat k={page.c} />
            : page?.k === 'optList' ? <OptionList c={page.c} />
            : page?.k === 'dm' ? <DmList />
            : page?.k === 'usearch' ? <UserSearch push={push} />
            : page?.k === 'uprof' ? <UserProfile u={page.u} tone={page.tone} />
            : page?.k === 'blocked' ? <Blocked />
            : page?.k === 'flist' ? <FilterList sec={page.sec} />
            : page?.k === 'slist' ? <StrategyList sec={page.sec} />
            : page ? (
              <div className="p-4">
                {page.k === 'symbol' && <SymbolPage x={page.x} nav={nav} />}
                                {page.k === 'holding' && <HoldingPage h={page.h} nav={nav} />}
                
              </div>
            ) : tab === 'watch' ? (
              <Watchlist sym={sym} setSym={setSym} initial="watch" />
            ) : tab === 'port' ? (
              <Gate k="port" name="پرتفوی" compact><Watchlist sym={sym} setSym={setSym} initial="port" /></Gate>
            ) : tab === 'credit' ? (
              <Gate k="credit" name="اعتبار" compact><CreditSide /></Gate>
            ) : tab === 'sub' ? (
              <SubSide />
            ) : tab === 'support' ? (
              <SupportSide openInbox={(id) => { selectInboxMsg(id); goTab('inbox'); openPage?.('inbox') }} />
            ) : tab === 'filter' ? (
              <Gate k="filter" name="فیلترنویسی" compact><FilterSide push={push} /></Gate>
            ) : tab === 'strategy' ? (
              <Gate k="strategy" name="استراتژی" compact><StrategySide push={push} /></Gate>
            ) : tab === 'social' ? (
              <Gate k="social" name="پروفایل من" compact><ProfileSide push={push} /></Gate>
            ) : tab === 'option' ? (
              <Gate k="option" name="آپشن" compact><OptionSide push={push} /></Gate>
            ) : tab === 'learn' ? (
              <LearnSide push={push} />
            ) : tab === 'faq' ? (
              <FaqSide />
            ) : tab === 'about' || tab === 'rules' ? (
              <DocSide k={tab} />
            ) : tab === 'tools' ? (
              <ToolsList open={() => openPage?.('tools')} />
            ) : tab === 'settings' ? (
              <Gate k="settings" name="تنظیمات" compact><SettingsNav openPage={() => openPage?.('settings')} /></Gate>
            ) : tab === 'inbox' ? (
              <Gate k="inbox" name="صندوق پیام" compact><InboxList openMsg={() => openPage?.('inbox')} openSupport={() => openPage?.('support')} /></Gate>
            ) : tab === 'ind' ? (
              <IndustryList active={indView} onPick={(name, mode) => setIndView({ name, mode })} />
            ) : (
              tab === 'alert' && <Gate k="alert" name="هشدار" compact><AlertsHome sym={sym} setSym={setSym} list={alerts} setList={setAlerts} add={() => !atLimit('alert', alerts.length) && push({ k: 'newAlert', title: 'هشدار جدید' })} edit={(i) => push({ k: 'newAlert', title: 'ویرایش هشدار', a: alerts[i] })} /></Gate>
            )}
          </motion.div>
        </>
      </div>
    </aside>
  )
}

function Watch({ sym, setSym, open }) {
  const [q, setQ] = useState('')
  const found = SYMBOLS.filter((x) => x.s.includes(q) || x.n.includes(q))
  const [list, st, toggle] = useSort(found, { s: (x) => x.s, p: (x) => x.p, c: (x) => x.c })
  return (
    <>
      <label className="mb-2 flex items-center gap-2 rounded-xl border border-line/70 bg-surface2/50 px-3 py-2 focus-within:border-brand/60">
        <Search set="light" size={18} primaryColor="currentColor" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نماد..." className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted" />
      </label>
      <div className="mb-2 flex justify-between px-2 text-xs text-muted"><span><SortHead label="نماد" k="s" s={st} toggle={toggle} align="start" /></span><span className="flex gap-3"><SortHead label="قیمت" k="p" s={st} toggle={toggle} /><SortHead label="تغییر" k="c" s={st} toggle={toggle} /></span></div>
      <div className="space-y-1.5">
        {list.map((x) => (
          <motion.button key={x.s} onClick={() => setSym(x)} whileTap={{ scale: .98 }}
            className={`relative flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-right transition-colors ${sym.s === x.s ? '' : 'hover:bg-surface2/60'}`}>
            {sym.s === x.s && <motion.span layoutId="sel" className="absolute inset-0 rounded-xl border border-brand/50 bg-brand/10" />}
            <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface2 text-xs font-bold text-brand-light">{x.s.slice(0, 2)}</span>
            <span className="relative min-w-0 flex-1">
              <span className="block font-semibold">{x.s}</span>
              <Marquee className="text-xs text-muted">{x.n}</Marquee>
            </span>
            <span className="relative h-8 w-14" dir="ltr">
              <ResponsiveContainer><LineChart data={x.spark}><YAxis hide domain={['dataMin', 'dataMax']} /><Line dataKey="v" dot={false} strokeWidth={1.6} isAnimationActive={false} stroke={x.c >= 0 ? 'rgb(var(--up))' : 'rgb(var(--down))'} /></LineChart></ResponsiveContainer>
            </span>
            <span className="relative w-16 text-left">
              <span className="num block text-sm font-semibold">{fa(x.p)}</span>
              <Change c={x.c} className="!text-xs" />
            </span>
            <span role="button" title="جزئیات" onClick={(e) => { e.stopPropagation(); open(x) }} className="relative grid h-8 w-6 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-brand-light">‹</span>
          </motion.button>
        ))}
      </div>
    </>
  )
}

const HOLD = [{ s: 'فولاد', q: 42000, avg: 5810 }, { s: 'شستا', q: 120000, avg: 1295 }, { s: 'خودرو', q: 60000, avg: 3050 }, { s: 'فارس', q: 8000, avg: 10600 }]

function Portfolio({ open }) {
  const rows = HOLD.map((h) => { const x = SYMBOLS.find((y) => y.s === h.s); return { ...h, x, val: h.q * x.p, pl: ((x.p - h.avg) / h.avg) * 100 } })
  const total = rows.reduce((a, b) => a + b.val, 0)
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-light via-brand to-[#14247a] p-5 text-white shadow-glow">
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="relative text-sm opacity-80">ارزش کل پرتفوی</div>
        <div className="num relative mt-1 text-2xl font-bold">{fa(total / 10)} <small className="text-sm font-normal">تومان</small></div>
        <div className="relative mt-3 flex gap-2 text-xs"><span className="rounded-full bg-white/15 px-2.5 py-1">سود امروز: ↑ ۱٫۸۴٪</span><span className="rounded-full bg-white/15 px-2.5 py-1">۴ نماد</span></div>
      </div>
      {rows.map((r) => (
        <motion.button whileHover={{ x: -3 }} key={r.s} onClick={() => open(r)} className="flex w-full items-center gap-3 rounded-2xl border border-line/60 bg-surface2/40 p-3 text-right">
          <div className="flex-1"><div className="font-semibold">{r.s}</div><div className="num text-xs text-muted">{fa(r.q)} سهم · میانگین {fa(r.avg)}</div></div>
          <div className="text-left"><div className="num text-sm">{fa(r.val / 10)}</div><Change c={r.pl} className="!text-xs" /></div>
        </motion.button>
      ))}
    </div>
  )
}

function SymbolPage({ x, nav }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-light to-brand-dark text-lg font-bold text-white shadow-glow">{x.s.slice(0, 2)}</span>
        <div className="flex-1"><div className="text-lg font-bold">{x.s}</div><div className="text-xs text-muted">{x.n}</div></div>
        <div className="text-left"><div className="num text-lg font-bold">{fa(x.p)}</div><Change c={x.c} /></div>
      </div>
      <div className="h-24 rounded-2xl bg-surface2/40 p-2" dir="ltr">
        <ResponsiveContainer><LineChart data={x.spark}><YAxis hide domain={['dataMin', 'dataMax']} /><Line dataKey="v" dot={false} strokeWidth={2} stroke={x.c >= 0 ? 'rgb(var(--up))' : 'rgb(var(--down))'} /></LineChart></ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {[['صنعت', x.ind], ['ارزش بازار', x.mc], ['حجم', x.vol], ['P/E', x.pe ? fa(x.pe, 1) : '—']].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-surface2/40 p-3"><div className="text-xs text-muted">{k}</div><div className="num font-semibold">{v}</div></div>
        ))}
      </div>
      <button onClick={() => nav.push({ k: 'newAlert', title: `هشدار ${x.s}`, x })} className="flex w-full items-center justify-between rounded-2xl border border-line/60 p-3 text-sm hover:border-brand/50">
        <span className="flex items-center gap-2"><Notification set="light" size={18} primaryColor="currentColor" />تنظیم هشدار قیمت</span><span className="text-muted">‹</span>
      </button>
    </div>
  )
}

function HoldingPage({ h, nav }) {
  const rows = [['تعداد سهم', fa(h.q)], ['میانگین خرید', fa(h.avg) + ' ریال'], ['قیمت روز', fa(h.x.p) + ' ریال'], ['ارزش روز', fa(h.val / 10) + ' تومان'], ['سود / زیان', fa(((h.x.p - h.avg) * h.q) / 10) + ' تومان']]
  return (
    <div className="space-y-4">
      <div className={`rounded-3xl p-5 text-white ${h.pl >= 0 ? 'bg-gradient-to-br from-emerald-600 to-emerald-800' : 'bg-gradient-to-br from-rose-600 to-rose-800'}`}>
        <div className="text-sm opacity-80">بازده این سهم</div>
        <div className="num text-3xl font-bold" dir="ltr" style={{ textAlign: 'right' }}>{h.pl >= 0 ? '+' : '−'}{fa(Math.abs(h.pl), 2)}٪</div>
      </div>
      <dl className="divide-y divide-line/60 rounded-2xl border border-line/60 px-4 text-sm">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between py-3"><dt className="text-muted">{k}</dt><dd className="num font-semibold">{v}</dd></div>)}
      </dl>
    </div>
  )
}


function PinEditor({ open, close, pins, save }) {
  const full = pins.length >= MAX_PINS
  const [fly, setFly] = useState(null)   // { k, I, from, to }
  const mv = (i, d) => { const n = [...pins]; [n[i], n[i + d]] = [n[i + d], n[i]]; save(n) }
  const ic = (I, s = 20) => <I set="light" size={s} primaryColor="currentColor" />
  useEffect(() => {
    if (!fly || fly.to) return
    const el = document.querySelector(`[data-pin="${fly.k}"]`)
    if (!el) return setFly(null)
    const r = el.getBoundingClientRect(); setFly({ ...fly, to: { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
  }, [fly])
  const add = (k, I, e) => {
    if (pins.includes(k)) return save(pins.filter((x) => x !== k))
    if (full) return
    const r = e.currentTarget.querySelector('[data-ic]').getBoundingClientRect()
    setFly({ k, I, from: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); save([...pins, k])
  }
  useEffect(() => { if (!open) return; const f = (e) => e.key === 'Escape' && close(); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [open])
  return createPortal(
    <AnimatePresence>{open && (
      <div className="fixed inset-0 z-[60] grid place-items-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} onClick={close} className="absolute inset-0 bg-black/60" />
        <motion.div data-overlay initial={{ opacity: 0, scale: .97, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, scale: .97, y: 20 }} transition={{ duration: .2, ease: [.32, .72, 0, 1] }}
          className="glass relative flex max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl">
          {/* simulated side rail */}
          <div className="flex w-48 shrink-0 flex-col items-center border-l border-line bg-surface2/30 px-4 py-4">
            <b className="text-sm">منوی کناری شما</b>
            <span className="num mt-1 text-[11px] text-muted">{fa(pins.length)} از {fa(MAX_PINS)}</span>
            <div className="mt-3 flex w-[60px] flex-col items-center gap-1 rounded-2xl border border-line bg-surface py-3">
              <div className="group relative grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand-light">{ic(Category, 20)}
                <span className="glass pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-muted opacity-0 shadow-lg transition-opacity group-hover:opacity-100">دیده‌بان · ثابت</span></div>
              <i className="my-0.5 h-px w-8 bg-line" />
              <Reorder.Group axis="y" values={pins} onReorder={save} className="flex flex-col items-center gap-1">
                {pins.map((k) => { const f = findPin(k); if (!f) return null; return (
                  <Reorder.Item key={k} value={k} data-pin={k} initial={{ opacity: 0, scale: .6 }} animate={{ opacity: fly?.k === k ? 0 : 1, scale: 1 }} exit={{ opacity: 0, scale: .6 }}
                    whileDrag={{ scale: 1.12, zIndex: 20, boxShadow: '0 10px 30px rgba(0,0,0,.45)' }}
                    className="group relative grid h-[clamp(30px,5vh,40px)] w-10 cursor-grab touch-none place-items-center rounded-xl bg-surface text-muted hover:bg-surface2 hover:text-ink active:cursor-grabbing">
                    <span className="transition-opacity group-hover:opacity-0">{ic(f[2], 20)}</span>
                    <svg className="absolute opacity-0 transition-opacity group-hover:opacity-100" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>
                    <button onPointerDown={(e) => e.stopPropagation()} onClick={() => save(pins.filter((x) => x !== k))} aria-label="حذف"
                      className="absolute -left-2 -top-2 z-10 grid h-[22px] w-[22px] scale-75 place-items-center rounded-full border-2 border-surface bg-down text-white opacity-0 shadow-md transition-all hover:brightness-110 group-hover:scale-100 group-hover:opacity-100"><svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 7l10 10M17 7 7 17" /></svg></button>
                    <span className="glass pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2 whitespace-nowrap rounded-lg border border-line bg-surface px-2 py-1 text-[11px] opacity-0 shadow-lg transition-opacity group-hover:opacity-100">{f[1]}</span>
                  </Reorder.Item>) })}
              </Reorder.Group>
              {Array.from({ length: MAX_PINS - pins.length }, (_, i) => <span key={'e' + i} className="h-[clamp(30px,5vh,40px)] w-10 shrink-0 rounded-xl border border-dashed border-line/60" />)}
            </div>
            <span className="mt-3 text-center text-[11px] leading-5 text-muted">برای جابه‌جایی آیکن را بکشید؛ برای حذف روی ضربدر گوشه آن بزنید</span>
          </div>
          {/* catalog */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-5">
              <div className="flex-1"><h3 className="font-bold">شخصی‌سازی منوی کناری</h3><p className="mt-0.5 text-xs text-muted">روی هر امکان بزنید تا به منو اضافه شود؛ دوباره بزنید تا برداشته شود.{full && <span className="text-[#F5A524]"> منو پر است.</span>}</p></div>
              <button onClick={close} className="h-9 rounded-xl bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark">تمام</button>
            </div>
            <div className="scroll-y min-h-0 flex-1 px-6">
              {CATALOG().map(([t, items]) => { const n = items.filter((x) => pins.includes(x[0])).length; return (
                <section key={t} className="border-b border-line py-[clamp(10px,2vh,18px)] last:border-0">
                  <div className="mb-[clamp(6px,1.2vh,10px)] flex items-center gap-2"><b className="text-xs text-muted">{t}</b><span className="num text-[11px] text-muted/70">{fa(items.length)}</span>{n > 0 && <span className="num mr-auto text-[11px] font-bold text-brand-light">{fa(n)} در منو</span>}</div>
                  <div className="grid grid-cols-3 gap-2 xl:grid-cols-4">
                    {items.map(([k, name, I, soon]) => { const on = pins.includes(k); return (
                      <button key={k} disabled={soon || (!on && full)} onClick={(e) => add(k, I, e)} aria-pressed={on} title={on ? 'برداشتن از منو' : 'افزودن به منو'}
                        className={`group relative flex h-[clamp(40px,6vh,46px)] items-center gap-2.5 rounded-xl border px-2.5 text-right text-xs transition-colors disabled:pointer-events-none disabled:opacity-35 ${on ? 'border-brand/50 bg-brand/10 font-bold text-ink' : 'border-line text-ink hover:border-brand/40 hover:bg-surface2/50'}`}>
                        <span data-ic className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors ${on ? 'bg-brand text-white' : 'bg-surface2 text-muted group-hover:text-brand-light'}`}>{ic(I, 16)}</span>
                        <span className="line-clamp-2 min-w-0 flex-1 leading-4">{name}</span>
                        {soon ? <span className="shrink-0 rounded-md bg-surface2 px-1 py-px text-[10px] text-muted">به‌زودی</span>
                          : <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors ${on ? 'bg-brand text-white' : 'border border-line text-transparent group-hover:border-brand/50 group-hover:text-brand-light'}`}>{on
                            ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                            : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>}</span>}
                      </button>) })}
                  </div>
                </section>) })}
            </div>
          </div>
          {fly?.to && createPortal(<motion.div className="pointer-events-none fixed left-0 top-0 z-[70] grid h-10 w-10 place-items-center rounded-xl bg-brand text-white shadow-glow"
            initial={{ x: fly.from.x - 20, y: fly.from.y - 20, scale: 1 }} animate={{ x: fly.to.x - 20, y: fly.to.y - 20, scale: [1, 1.15, 1] }} transition={{ duration: .5, ease: [.32, .72, 0, 1] }}
            onAnimationComplete={() => setFly(null)}>{ic(fly.I, 22)}</motion.div>, document.body)}
        </motion.div>
      </div>)}
    </AnimatePresence>, document.body)
}


