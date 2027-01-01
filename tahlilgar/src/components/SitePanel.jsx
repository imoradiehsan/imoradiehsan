import { avatarUri } from '../data/avatar'
import { atLimit, spend } from '../data/session'
import { OptionView } from './Option'
import { ico as _ico } from './Icon'
import { FilterView } from './Filters'
import { StrategyView } from './Strategies'
import { createPortal } from 'react-dom'
import Tooltip, { HoverCard } from './Tooltip'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, startTransition } from 'react'
import { toast } from './Toast'
import { AlertIntro } from './Alerts'
import MarketMap from './MarketMap'
import MarketTrend from './MarketTrend'
import IndicesDash from './IndicesDash'
import Subscription from './Subscription'
import { Credit, InboxView, Support } from './Account'
import Settings from './Settings'
import { LearnView, FaqView, DocView } from './Learn'
import { ProfileView } from './Profile'
import { IndustryView } from './Industry'
import { TOOLS, TOOL_KEYS, selectTool, ToolView, useTools, MENU_TOOLS, toolTitle, PairIcon, Disc } from './Tools'
import CloseIcon from './CloseIcon'
import { motion, AnimatePresence } from 'framer-motion'
import { InfoSquare, ChevronDown, Star, Notification, EditSquare, Search, TwoUsers, Discovery, Category, InfoCircle, Graph, TimeCircle, People, Work, Chart, Paper, Activity, Chat, Show } from 'react-iconly'
import TVChart, { makeBars } from './TVChart'
import { useSort, SortHead } from './sort'
import SRChart from './SRChart'
import Floating from './Floating'
import RealPower from './RealPower'
import Opinions from './Social'
import { Intraday, RealLegal, Returns, Compare, Poll, Marquee } from './OverviewExtra'
import { Change } from './Count'
import { fa, SYMBOLS } from '../data/market'
import { symbolData } from '../data/symbol'
import EmptyState from './Empty'
import MarketHome from './Home'
import { GateCard, FeatureLanding } from './Gate'
import { currentPlan } from './Subscription'
import { useSession, NEED_AUTH, NEED_PLAN, setPlan, needPlan, planBlocked, PLAN_KEYS, PLAN_NAMES, PLAN_GRAD, PLAN_INK } from '../data/session'

// one line icon per header menu item (keyed by item id)
const MENU_PATHS = {
  faq: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01',
  about: 'M4 20V9l8-5 8 5v11M4 20h16M9.5 20v-5.5h5V20M12 10.5h.01',
  'map': 'M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z',
  'indices': 'M3 3v18h18M7 15l4-4 3 3 5-6',
  'alert': 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
  'filter': 'M3 4h18l-7 8v6l-4 2v-8z',
  'strategy': 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 11a1 1 0 1 0 1 1M21 3l-9 9M16 3h5v5',
  'holders': 'M12 3v9h9M21 12a9 9 0 1 1-9-9',
  'watch': 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  'vport': 'M3 7a2 2 0 0 1 2-2h14v4M3 7v11a2 2 0 0 0 2 2h16V9H5a2 2 0 0 1-2-2M17 14.5h.01',
  'bourse': 'M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10h20L12 3z',
  'option': 'M12 3 2 8l10 5 10-5zM2 16l10 5 10-5M2 12l10 5 10-5',
  'crypto': 'M9 6h5a3 3 0 0 1 0 6H9zM9 12h6a3 3 0 0 1 0 6H9zM9 4v16M11 4v2M11 18v2M14 4v2M14 18v2',
  'forex': 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  'global': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  'trend': 'M3 17l6-6 4 4 8-8M15 7h6v6',
  'optmap': 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  'latest': 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5',
  'support': 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19a4 4 0 0 1-4 2h-1',
  'news': 'M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v10a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3',
  'social': 'M21 12a8 8 0 0 1-11.8 7L3 21l2-6A8 8 0 1 1 21 12',
  'learn': 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6',
  'rules': 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  't:sr': 'M3 6h18M3 18h18M4 14l4-4 4 3 4-5 4 3',
  't:pullback': 'M3 9h18M4 18l5-7 3 3 3-6 3 5 2-2',
  't:patterns': 'M3 18 12 5l9 13zM7 12h10',
  't:diverge': 'M3 6l8 5 10-4M3 18l8-5 10 4',
  't:growth': 'M12 21V11M12 11C12 7 9 4 4 4c0 4 3 7 8 7M12 13c0-3 3-6 8-6 0 4-3 6-8 6',
  't:filters': 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4',
  't:pdiffUp': 'M12 19V5M5 12l7-7 7 7M4 21h16',
  't:pdiffDn': 'M12 5v14M5 12l7 7 7-7M4 3h16',
  't:vol': 'M4 20v-8M9 20V8M14 20v-6M19 20V4M3 20h18',
  't:qbuy': 'M4 7h16M4 12h10M4 17h5M17 14l3 3-3 3',
  't:qsell': 'M4 7h5M4 12h10M4 17h16M17 4l3 3-3 3',
  't:qtom': 'M8 3v3M16 3v3M3 9h18M5 5h14a2 2 0 0 1 2 2v4M3 7v12a2 2 0 0 0 2 2h6M17 21a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17 15.5V17l1 1',
  't:holders': 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-4-6.3',
  't:capital': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 8v8M8 12h8',
  't:rights': 'M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4zM10 6v12',
  't:agm': 'M3 4h18M5 4v10h14V4M12 14v4M8 21l4-3 4 3',
  't:funds': 'M4 7h16v13H4zM9 7V4h6v3M4 12h16',
  't:fx': 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3M4 5v5c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 10v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5M4 15v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4',
  't:crypto': 'M9 6h5a3 3 0 0 1 0 6H9zM9 12h6a3 3 0 0 1 0 6H9zM9 4v16M11 4v2M11 18v2M14 4v2M14 18v2',
  't:option': 'M12 3 2 8l10 5 10-5zM2 16l10 5 10-5M2 12l10 5 10-5',
  't:news': 'M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v10a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3',
}
export const menuIco = (k, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={MENU_PATHS[k] || MENU_PATHS.about} /></svg>
// symbol avatar: a gradient tile whose hue comes from the symbol, with its first two letters
export function SymTile({ s, size = 56 }) {
  const h = [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)
  return (
    <span className="relative grid shrink-0 place-items-center overflow-hidden rounded-2xl font-extrabold text-white shadow-lg ring-1 ring-white/10"
      style={{ width: size, height: size, fontSize: size * .34, background: `linear-gradient(135deg, hsl(${h} 70% 58%), hsl(${(h + 40) % 360} 65% 42%))` }}>
      <span className="absolute inset-x-0 top-0 h-1/2 bg-white/15" />
      <span className="relative drop-shadow-sm">{s.slice(0, 2)}</span>
    </span>
  )
}
const MARKET_TOOLS = ['funds', 'fx', 'crypto'], INFO_TOOLS = ['news']
const tItem = (x) => ['t:' + x.k, x.t, x.d, Discovery]
export const MENUS = [
  ['امکانات', [
    ['map', 'نقشه بازار', 'نمای رنگی تغییر قیمت نمادها', Category],
    ['indices', 'شاخص‌ها', 'شاخص کل، هم‌وزن و صنایع', Chart],
    ['trend', 'روند بازار', 'شاخص کل و جریان پول', Graph],
    ['watch', 'دیده‌بان', 'نمادهای زیر نظر شما', Show],
    ['alert', 'هشدار', 'اطلاع از رسیدن قیمت به هدف', Notification],
    ['filter', 'فیلترنویسی', 'ساخت فیلتر با شرط دلخواه', Discovery],
    ['strategy', 'استراتژی', 'استراتژی‌های آماده و شخصی', Activity],
    ['social', 'شبکه اجتماعی', 'دیدگاه و استوری فعالان بازار', Chat],
  ]],
  ['ابزارها', MENU_TOOLS.filter((x) => x.on && !MARKET_TOOLS.includes(x.k) && !INFO_TOOLS.includes(x.k)).map(tItem)],
  ['بازارها', [
    ...MARKET_TOOLS.map((k) => tItem(TOOLS.find((x) => x.k === k))),
    ['option', 'آپشن', 'قراردادهای اختیار معامله', Category],
  ]],
  ['سایر', [
    ...INFO_TOOLS.map((k) => tItem(TOOLS.find((x) => x.k === k))),
    ['learn', 'آموزش', 'مقاله‌ها و دوره‌های آموزشی', InfoCircle],
    ['faq', 'سوالات متداول', 'پاسخ پرتکرارترین پرسش‌ها', InfoSquare],
    ['support', 'پشتیبانی', 'گفت‌وگو با تیم پشتیبانی', Chat],
    ['about', 'درباره ما و قوانین', 'آشنایی با ما و شرایط استفاده', People],
  ]],
]
// symbol-page drawers the free plan does not include (see the plan comparison)
const PLAN_LINKS = { peers: 'برنزی، نقره‌ای یا طلایی', real: 'برنزی، نقره‌ای یا طلایی', history: 'برنزی، نقره‌ای یا طلایی', big: 'برنزی، نقره‌ای یا طلایی' }
const TABS = ['نمای کلی', 'چارت', 'اخبار و اطلاعیه‌ها', 'حمایت/مقاومت', 'نظرات و تحلیل‌ها', 'تکنیکال']
const LINKS = [
  ['peers', 'هم‌گروه‌ها', TwoUsers], ['strategy', 'استراتژی', Discovery], ['option', 'آپشن', Category], ['details', 'جزئیات نماد', InfoCircle],
  ['real', 'قدرت حقیقی', Graph], ['history', 'سابقه معاملات', TimeCircle], ['big', 'سابقه سهامداران', People], ['holders', 'سهامداران', Work],
]
const ico = (I, s = 18) => _ico(I, s)

function Card({ title, actions, children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-line bg-surface2/25 dark:bg-card p-4 ${className}`}>
      {(title || actions) && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{title}</h3><div className="flex gap-2">{actions}</div></div>}
      {children}
    </div>
  )
}
const Pill = ({ on, onClick, children }) => (
  <button onClick={onClick} className={`btn ${on ? 'btn-on' : ''}`}>{children}</button>
)

// open any ticker as the active symbol (falls back to a sample profile for tickers outside the watchlist)
// ref-counted page scroll lock shared by drawers and dialogs
let locks = 0
function useScrollLock(on) {
  useEffect(() => {
    if (!on) return
    if (locks++ === 0) document.documentElement.classList.add('lock')
    return () => { if (--locks === 0) document.documentElement.classList.remove('lock') }
  }, [on])
}

function toSymbol(code) {
  const hit = SYMBOLS.find((y) => y.s === code)
  if (hit) return hit
  const seed = [...code].reduce((a, c) => a * 31 + c.charCodeAt(0), 1)
  const p = 1000 + (seed % 9000), c = ((seed % 700) - 300) / 100
  const ind = (PORTFOLIO_POOL.find(([x]) => x === code) || [0, 'سایر'])[1]
  return { s: code, n: code, p, c, ind, pe: 4 + (seed % 90) / 10, mc: fa(20 + seed % 300) + ' همت', vol: fa(20 + seed % 200) + ' م', spark: SYMBOLS[seed % SYMBOLS.length].spark }
}

export const READY = new Set(['option', 'filter', 'strategy', 'social', 'learn', 'faq', 'about', 'rules', 'support', 'indices', 'map', 'alert', 'watch', 'trend', ...[...TOOL_KEYS].map((k) => 't:' + k)])   // header items that already have a real page
const APP_LINKS = { alert: 'alert', watch: 'watch', vport: 'port' }   // header items that live in the app panel
// hover-intent timer for header menus (short delays avoid flicker while moving between items)
let hoverT
export default function SitePanel({ pageReq, ui, setUi, appTab, indView, setIndView, openIndustry, sym, dark, setDark, setSym, openApp, alertIntro, newAlert }) {
  const toolSt = useTools()
  const [tab, setTab] = useState('نمای کلی')
  const symRef = useRef(sym); symRef.current = sym
  const [menu, setMenu] = useState(null)
  useEffect(() => { const f = (e) => setMenu(e.detail); addEventListener('open-menu', f); return () => removeEventListener('open-menu', f) }, [])
  const [navy, setNavy] = useState(() => document.documentElement.classList.contains('navy'))
  const [dlg, setDlg] = useState(null)
  // hover-intent: open after a short pause, close shortly after the pointer leaves trigger+dropdown
  const hover = (t) => ({
    onMouseEnter: () => { clearTimeout(hoverT); hoverT = setTimeout(() => setMenu(t), 80) },
    onMouseLeave: () => { clearTimeout(hoverT); hoverT = setTimeout(() => setMenu((m) => (m === t ? null : m)), 150) },
  })
  const [drawer, setDrawer] = useState(null)
  const [page, setPage_] = useState('home')
  // a symbol picked in the watchlist leaves the market summary
  useEffect(() => { const f = () => { setPage_(null); setTab('نمای کلی') }; window.addEventListener('sym-picked', f); return () => window.removeEventListener('sym-picked', f) }, [])
  const setPage = (v) => startTransition(() => setPage_(v))
  const sess = useSession()
  // a tool row that stands for a symbol opens the regular symbol page instead of the tool page
  const symFromTool = page === 'tools' && toolSt.item?.mode === 'symbol'
  useEffect(() => { if (symFromTool) setSym(toolSt.item.sym) }, [symFromTool, toolSt.item])
  const onlyTabs = symFromTool ? toolSt.item.sym.tabs : null
  useEffect(() => { if (onlyTabs) setTab(toolSt.item.view === 'comments' ? 'نظرات و تحلیل‌ها' : 'تکنیکال') }, [onlyTabs, toolSt.item])
  // each account page drives a matching view in the app panel; leaving it returns the app panel to the watchlist
  const PAGE_APP = { option: 'option', settings: 'settings', inbox: 'inbox', credit: 'credit', sub: 'sub', support: 'support', tools: 'tools', learn: 'learn', faq: 'faq', about: 'about', rules: 'rules', social: 'social', filter: 'filter', strategy: 'strategy' }
  useEffect(() => {
    if (PAGE_APP[page]) { if (appTab !== PAGE_APP[page]) openApp(PAGE_APP[page]) }
    else if (Object.values(PAGE_APP).includes(appTab)) openApp('watch')
  }, [page])
  // and the reverse: switching the app panel to another tab closes the page that belonged to the old one
  useEffect(() => { if ((PAGE_APP[page] && appTab !== PAGE_APP[page]) || (page === 'home' && !['watch', 'port'].includes(appTab))) setPage(null) }, [appTab])
  // no empty tools page: leaving the tool list (back in the right panel) closes it
  useEffect(() => { if (page === 'tools' && !toolSt.tool) setPage(null) }, [page, toolSt.tool])
  const [indBack, setIndBack] = useState(null)
  useEffect(() => { if (pageReq) { setIndView?.(null); setPage(pageReq.pg) } }, [pageReq])   // page to return to from an industry (e.g. the indices dashboard)
  const [fav, setFav] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false), [note, setNote] = useState('')
  const d = useMemo(() => symbolData(sym), [sym])

  // Chart tab: scrolling snaps the tab bar to the top, and the chart then fills everything below it
  const scroller = useRef(null), tabsBar = useRef(null)
  const [fill, setFill] = useState(600)
  const isChart = ['چارت', 'حمایت/مقاومت', 'تکنیکال'].includes(tab)
  const cardH = Math.max(380, fill - 40)   // card fills the space under the stuck tab bar (p-5 = 20px top + bottom)
  useEffect(() => {
    const sc = scroller.current, bar = tabsBar.current
    const measure = () => setFill(sc.clientHeight - bar.offsetHeight)
    measure(); const ro = new ResizeObserver(measure); ro.observe(sc); return () => ro.disconnect()
  }, [])
  useEffect(() => {
    if (!isChart) return
    const sc = scroller.current, snapTop = () => tabsBar.current.offsetTop
    let busy = false, last = sc.scrollTop
    const go = (top) => { busy = true; sc.scrollTo({ top, behavior: 'smooth' }); setTimeout(() => { busy = false; last = sc.scrollTop }, 500) }
    // capture phase: runs before the chart sees the wheel, so even a tiny scroll snaps first
    const onWheel = (e) => {
      const t = snapTop(), snapped = sc.scrollTop >= t - 1
      if (!snapped && e.deltaY > 0) { e.preventDefault(); e.stopPropagation(); if (!busy) go(t); return }
      if (busy) { e.preventDefault(); e.stopPropagation(); return }
      if (snapped && e.deltaY < 0 && !e.target.closest('[data-chart]')) { e.preventDefault(); if (sc.scrollTop <= t + 1) go(0) }
    }
    // scrollbar drag / keyboard / touch momentum: any movement in the header zone snaps
    const onScroll = () => {
      if (busy) return
      const t = snapTop(), y = sc.scrollTop
      if (y > 0 && y < t - 1) go(y > last ? t : 0)
      last = y
    }
    sc.addEventListener('wheel', onWheel, { passive: false, capture: true })
    sc.addEventListener('scroll', onScroll, { passive: true })
    return () => { sc.removeEventListener('wheel', onWheel, { capture: true }); sc.removeEventListener('scroll', onScroll) }
  }, [isChart])
  const chg = sym.chg != null ? sym.chg : sym.p - d.prev

  const hdrRef = useRef(null), [hw, setHw] = useState(1400)
  useEffect(() => { const el = hdrRef.current; if (!el) return; const ro = new ResizeObserver(([e]) => setHw(e.contentRect.width)); ro.observe(el); return () => ro.disconnect() }, [])
  const wideH = hw >= 1260, midH = hw >= 700, tightH = hw < 860
  const [srch, setSrch] = useState(false)
  useEffect(() => {
    const srch = () => setSrch(true)
    const alert = () => newAlert?.({ s: symRef.current.s })
    const open = ({ detail }) => { const { s, tab: t } = typeof detail === 'string' ? { s: detail } : detail; const x = SYMBOLS.find((y) => y.s === s); if (!x) return toast('این نماد صفحه جداگانه ندارد', 'info'); setSym(x); setPage_(null); setTab(t === 'tech' ? 'تکنیکال' : 'نمای کلی') }
    addEventListener('open-search', srch); addEventListener('sym-alert', alert); addEventListener('open-sym', open)
    return () => { removeEventListener('open-search', srch); removeEventListener('sym-alert', alert); removeEventListener('open-sym', open) }
  }, [])
  useEffect(() => { const f = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSrch(true) } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [])
  useEffect(() => { const f = (e) => setPage(e.detail); window.addEventListener('open-page', f); return () => window.removeEventListener('open-page', f) }, [])
  useEffect(() => { window.__curPage = page === 'tools' ? 't:' + toolSt.tool : page; window.dispatchEvent(new CustomEvent('page-changed', { detail: window.__curPage })) }, [page, toolSt.tool])
  useEffect(() => { const f = ({ detail: k }) => { setMenu(null); setDrawer(null); if (APP_LINKS[k]) { setPage(null); openApp?.(APP_LINKS[k]) } else if (k.startsWith('t:')) { selectTool(k.slice(2)); setPage('tools') } else setPage(k) }; window.addEventListener('open-feature', f); return () => window.removeEventListener('open-feature', f) })
  return (
    <section className="glass-panel relative flex min-w-0 flex-1 flex-col bg-surface lg:h-full" onClick={() => menu && setMenu(null)}>
      {/* Site header */}
      <header ref={hdrRef} className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => { setMenu(null); setPage('home'); openApp?.('watch') }} title="صفحه اصلی" className="group flex shrink-0 items-center gap-2 rounded-lg"><img src="./logo.png" alt="تحلیل‌گر بورس" className="h-8 w-8 rounded-lg transition-transform group-hover:scale-105" />{!tightH && <b className="whitespace-nowrap text-[15px] font-black tracking-tight">تحلیل‌گر <span className="text-brand-light">بورس</span></b>}</button>
        {/* one search control that smoothly shrinks to an icon on narrower screens */}
        <button type="button" onClick={() => setSrch(true)} title="جست‌وجوی نماد" className={`group flex h-9 w-9 shrink-0 cursor-pointer items-center gap-2 overflow-hidden rounded-xl border px-[9px] text-sm transition-[width,background-color,border-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${midH ? (hw >= 980 ? '!w-56' : '!w-40') + ' !px-3 border-line bg-surface2/40 hover:border-brand/40' : 'border-transparent hover:bg-surface2'}`}>
          <span className="shrink-0 text-muted">{ico(Search, 16)}</span>
          <span className={`w-0 min-w-0 flex-1 truncate text-right text-muted opacity-0 transition-opacity duration-300 ${midH ? 'opacity-100 delay-200' : ''}`}>جست‌وجوی نماد</span>
          {wideH && <kbd className="shrink-0 text-[10px] text-muted" dir="ltr">Ctrl K</kbd>}
        </button>
        <SymSearch open={srch} close={() => setSrch(false)} pick={(x) => { setSrch(false); setPage(null); setTab('نمای کلی'); setSym(x) }} />
        <nav className="hidden items-center lg:flex">
          {MENUS.map(([t, items]) => (
            <div key={t} className="relative" {...hover(t)}>
              <button onClick={() => setMenu(t)} className={`flex items-center gap-1 whitespace-nowrap rounded-lg py-2 text-sm transition-colors ${tightH ? 'px-1.5' : 'px-2.5'} ${menu === t ? 'bg-surface2 text-ink' : 'text-muted hover:text-ink'}`}>
                {t}<motion.span animate={{ rotate: menu === t ? 180 : 0 }}>{ico(ChevronDown, 14)}</motion.span>
              </button>
              <AnimatePresence>{menu === t && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: -6 }} transition={{ duration: .15 }} ref={(el) => { if (!el) return; el.style.right = '0px'; const box = el.closest('section')?.getBoundingClientRect() || { left: 0, right: innerWidth }; if (el.offsetWidth > 700 && box.right - box.left < 860) { el.style.width = '560px'; el.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))' } const r = el.getBoundingClientRect(); const lack = box.left + 12 - r.left; if (lack > 0) el.style.right = -Math.min(lack, Math.max(0, box.right - 12 - r.right)) + 'px' }} className={`absolute right-0 top-11 z-50 grid max-h-[calc(100vh-130px)] max-w-[calc(100vw-24px)] overflow-y-auto gap-x-2 gap-y-1 rounded-2xl border border-line bg-surface p-3 shadow-2xl glass ${items.length > 12 ? 'w-[820px] grid-cols-3' : items.length > 5 ? 'w-[560px] grid-cols-2' : 'w-72'}`}>
                  {[...items].sort((a, b) => READY.has(b[0]) - READY.has(a[0])).map(([k, label, desc, I], n) => (
                    <motion.button key={k} data-feat={READY.has(k) ? k : undefined} data-feat-t={label} initial={{ opacity: 0, y: 4 }} animate={{ opacity: READY.has(k) ? 1 : .3, y: 0 }} transition={{ delay: n * .025 }} disabled={!READY.has(k)} onClick={() => { setMenu(null); if (k.startsWith('t:')) { selectTool(k.slice(2)); setPage('tools') } else if (APP_LINKS[k]) { setPage(null); openApp?.(APP_LINKS[k]) } else setPage(k) }}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-right transition-colors ${page === k ? 'bg-surface2' : ''} ${READY.has(k) ? 'hover:bg-surface2' : 'pointer-events-none cursor-default'}`}>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-light transition-colors group-hover:bg-brand group-hover:text-white">{menuIco(k, 18)}</span>
                      <span className="min-w-0 flex-1"><b className="flex items-center gap-1.5 text-sm font-bold leading-5">{label}{!READY.has(k) && <span className="rounded-md bg-surface2 px-1.5 py-0.5 text-[10px] font-medium text-muted">به‌زودی</span>}</b><span className="mt-1 block truncate text-[11px] leading-4 text-muted">{desc}</span></span>
                    </motion.button>
                  ))}
                </motion.div>
              )}</AnimatePresence>
            </div>
          ))}
        </nav>
        <div className="flex-1" />
        {sess.guest ? <button onClick={() => window.dispatchEvent(new Event('logout'))} className="h-9 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark">ورود / ثبت‌نام</button> :
        <div className="relative" {...hover('profile')}>
          <button onClick={() => setMenu('profile')} title="حساب کاربری" className="relative grid h-9 w-9 place-items-center rounded-full"><img src={avatarUri('احسان مرادی')} alt="" className="h-9 w-9 rounded-full" /></button>
          <AnimatePresence>{menu === 'profile' && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: -6 }} transition={{ duration: .15 }} className="glass absolute left-0 top-11 z-50 w-72 rounded-2xl border border-line bg-surface p-2 shadow-2xl">
              {/* account card: who, which plan, how long it lasts */}
              <div role="button" title="مشاهده پروفایل" onClick={() => { setMenu(null); setPage('social') }} className={`relative cursor-pointer overflow-hidden rounded-xl bg-gradient-to-br ${PLAN_GRAD[sess.plan]} px-3 pb-2.5 pt-3 text-white transition hover:brightness-105`}>
                <i aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_120%_at_0%_0%,rgba(255,255,255,.22),transparent_60%)]" />
                <div className="relative flex items-center gap-2.5">
                  <span className="relative shrink-0"><img src={avatarUri('احسان مرادی')} alt="" className="h-10 w-10 rounded-full ring-2 ring-white/40" />
                    {sess.plan !== 'free' && <i aria-hidden className={`absolute -bottom-1 -left-1 grid h-[18px] w-[18px] place-items-center rounded-full bg-white ${PLAN_INK[sess.plan]} shadow-md`}><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5Zm0 2h14v2H5z" /></svg></i>}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm">احسان مرادی</b><span className="mt-0.5 flex items-center gap-1 whitespace-nowrap text-[11px] opacity-90">{sess.plan === 'free' ? 'بدون اشتراک فعال' : <>{sess.plan !== 'adfree' && 'اشتراک '}{PLAN_NAMES[sess.plan]}<i className="mx-0.5 opacity-60">·</i><b className="num">{fa(currentPlan(sess)?.days || 0)}</b> روز</>}</span></span>
                  <button onClick={(e) => { e.stopPropagation(); setMenu(null); setPage('sub') }} className="shrink-0 rounded-lg bg-white/25 px-2.5 py-1 text-[11px] font-bold hover:bg-white/35">{sess.plan === 'free' ? 'خرید' : 'تمدید'}</button>
                </div>
                {sess.plan !== 'free' && <div className="relative mt-2.5 h-1 overflow-hidden rounded-full bg-white/25"><i className="block h-full w-[80%] rounded-full bg-white" /></div>}
              </div>
              <div className="mt-2">
              {/* theme */}
              <div className="flex items-center gap-3 rounded-lg px-2 py-1 text-[13px]">
                {(() => { const T = [[false, 'روشن', <svg strokeLinejoin="round" key="s" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>], [true, 'تیره مشکی', <svg key="m" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>], ['navy', 'تیره سرمه‌ای', <svg key="n" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" /><path d="M17 3.5v3M15.5 5h3M20.5 8.5v2M19.5 9.5h2" /></svg>]]; const cur = !dark ? false : navy ? 'navy' : true; return <>
                <span className="grid h-7 w-7 place-items-center text-muted">{T.find((x) => x[0] === cur)[2]}</span><span className="flex-1 text-right">پوسته</span>
                <div className="flex gap-0.5 rounded-lg bg-surface2/70 p-0.5">
                  {T.map(([v, t, svg]) => <button key={t} title={t} aria-label={t} onClick={() => { const n = v === 'navy'; document.documentElement.classList.toggle('navy', n); setNavy(n); setDark(v !== false) }} className={`grid h-7 w-8 place-items-center rounded-md transition-colors ${cur === v ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink'}`}>{svg}</button>)}
                </div></> })()}
              </div>
                                          </div>
              <div className="mb-1" />
              {/* links */}
              <div>
                {[['inbox', 'پیام‌ها', <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7l9 6 9-6M4 5h16v14H4z" /></svg>, '۲'], ['credit', 'اعتبار', <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h18v12H3zM3 11h18M7 15h3" /></svg>], ['support', 'پشتیبانی', <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v11H8l-4 4V5Z" /></svg>], ['settings', 'تنظیمات', <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.1V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1Z" /></svg>]].map(([k, t, svg, badge]) => (
                  <button key={k} onClick={() => { setMenu(null); setPage(k) }} className="group flex w-full items-center gap-3 rounded-lg px-2 py-1 text-[13px] transition-colors hover:bg-surface2/60">
                    <span className="grid h-7 w-7 place-items-center rounded-lg text-muted transition-colors group-hover:text-brand-light">{svg}</span><span className="flex-1 text-right">{t}</span>
                    {badge && <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">{badge}</span>}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-muted/70 transition-transform group-hover:-translate-x-0.5 group-hover:text-ink"><path d="m15 6-6 6 6 6" /></svg>
                  </button>
                ))}
              </div>
              <div className="my-2 border-t border-line" />
              <div className="px-2 py-1"><span className="mb-1.5 block text-[11px] text-muted">نمایش با اشتراک (آزمایشی)</span><div className="grid grid-cols-3 gap-1">{PLAN_KEYS.map((k) => (
                <button key={k} onClick={() => setPlan(k)} className={`h-7 rounded-lg border text-[11px] transition-colors ${sess.plan === k ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`}>{PLAN_NAMES[k]}</button>))}</div></div>
              <div className="my-2 border-t border-line" />
              <button onClick={() => { setMenu(null); setDlg('logout') }} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-[13px] text-down transition-colors hover:bg-down/10 [&>svg]:mx-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 12H3m0 0 4-4m-4 4 4 4M10 5V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-1" /></svg>خروج از حساب کاربری</button>
            </motion.div>
          )}</AnimatePresence>
        </div>}
        <motion.button onClick={() => { setMenu(null); setPage('sub') }} whileHover={{ y: -1 }} whileTap={{ scale: .95 }} className={`btn-flow whitespace-nowrap rounded-xl py-2 font-bold text-white shadow-glow ${tightH ? 'px-3 text-xs' : 'px-4 text-sm'}`}>{tightH ? 'ارتقا' : 'ارتقای اشتراک'}</motion.button>
      <Modal open={dlg === 'logout'} onClose={() => setDlg(null)} title="خروج از حساب کاربری" actions={<><button onClick={() => { setDlg(null); toast('از حساب کاربری خارج شدید'); window.dispatchEvent(new Event('logout')) }} className="h-11 flex-1 rounded-xl bg-down font-bold text-white">خروج</button><button onClick={() => setDlg(null)} className="h-11 flex-1 rounded-xl border border-line font-bold hover:bg-surface2">انصراف</button></>}>
        <p className="text-sm leading-7 text-muted">آیا می‌خواهید از حساب کاربری خود خارج شوید؟</p>
      </Modal>
      <Modal side open={dlg === 'invite'} onClose={() => setDlg(null)} title="معرفی به دوستان" actions={<button onClick={() => { navigator.clipboard?.writeText('https://tahlilgar.app/r/AR2481'); toast('لینک دعوت کپی شد'); setDlg(null) }} className="h-11 flex-1 rounded-xl bg-brand font-bold text-white">کپی لینک دعوت</button>}>
        <p className="text-sm leading-7 text-muted">با هر دوستی که با لینک شما اشتراک بخرد، <b className="text-ink">۷ روز اشتراک هدیه</b> می‌گیرید.</p>
        <div className="mt-3 flex h-11 items-center justify-between rounded-xl border border-dashed border-line bg-surface2/40 px-3 text-sm"><span className="text-muted">کد معرف</span><b className="num tracking-widest">AR2481</b></div>
      </Modal>
      </header>

      <div ref={scroller} className="scroll-y min-h-0 flex-1">
        {/* Breadcrumb + symbol header */}
        <AnimatePresence mode="wait">
          <motion.div key="symhead" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: -8 }} transition={{ duration: .22 }} className="px-5">
            {/* same row as every page's breadcrumb: 48px tall, text centered */}
            <div className="flex h-12 items-center gap-1.5 text-xs text-muted">
              <button onClick={() => setPage('home')} className="hover:text-brand-light">بازار</button><span>/</span><button onClick={() => openIndustry?.(sym.ind)} title={`صنعت ${sym.ind}`} className="hover:text-brand-light">{sym.ind}</button><span>/</span><b className="text-ink">{sym.s}</b>
              <span className="mr-auto flex items-center gap-1.5"><Clock /> · ۱۴۰۵/۰۷/۲۴</span>
              <i className="mx-1 h-4 w-px bg-line" /><div className="flex items-center gap-0.5">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-down/15" title="در حال معامله"><i className="h-2.5 w-2.5 animate-pulse rounded-full bg-down" /></span>
                  <motion.button whileTap={{ scale: .7 }} onClick={() => { setFav(!fav); toast(fav ? `${sym.s} از دیده‌بان حذف شد` : `${sym.s} به دیده‌بان اضافه شد`, fav ? 'info' : 'ok') }} title="افزودن به دیده‌بان" className={`grid h-7 w-7 place-items-center rounded-lg hover:bg-surface2 ${fav ? 'text-amber-400' : 'text-muted hover:text-ink'}`}><Star set={fav ? 'bold' : 'light'} size={15} primaryColor="currentColor" /></motion.button>
                  <button title="هشدار قیمت" onClick={() => newAlert?.({ s: sym.s })} className="grid h-7 w-7 place-items-center rounded-lg hover:bg-surface2 text-muted hover:text-ink">{ico(Notification, 15)}</button>
                  <button title="یادداشت" onClick={() => { setNote(localStorage.getItem('note:' + sym.s) || ''); setNoteOpen(true) }} className="grid h-7 w-7 place-items-center rounded-lg hover:bg-surface2 text-muted hover:text-ink">{ico(EditSquare, 15)}</button>
                </div>
            </div>
            <div className="mt-3 flex flex-wrap items-stretch justify-between gap-4">
              <div className="flex items-center gap-3">
                {sym.pair ? <span className="grid h-14 w-14 shrink-0 place-items-center"><PairIcon s={sym.pair} size={52} /></span> : sym.disc ? <span className="grid h-14 w-14 shrink-0 place-items-center"><Disc svg={sym.disc} size={52} /></span> : sym.img ? <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl shadow ring-1 ring-line"><img src={sym.img} alt="" className="h-full w-full object-cover" /></span> : <SymTile s={sym.s} />}
                <div>
                  <div className="flex items-center gap-2"><h1 className="text-2xl font-extrabold" dir="auto">{sym.s}</h1><span className="rounded-md bg-surface2/60 px-2 py-0.5 text-[11px] text-muted"><b className="text-ink">{sym.n}</b> · {sym.mk || d.market}</span></div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={`num text-xl font-extrabold ${chg >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{fa(sym.p, sym.dp || 0)}</span>
                    <span dir="ltr" className={`num flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-bold ${chg >= 0 ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`}>{chg >= 0 ? '▲' : '▼'} {chg >= 0 ? '+' : '−'}{fa(Math.abs(chg), sym.cdp || 0)} <i className="h-4 w-px bg-current opacity-30" /> {fa(Math.abs(sym.c), 2)}٪</span>
                  </div>
                </div>
              </div>
              {d.stats && <div className="flex flex-wrap items-stretch self-center rounded-2xl bg-surface2/40 px-1.5 py-2 dark:bg-card/70">
                {d.stats.map(([k, v], i) => {
                  const [num, ...u] = String(v).split(' ')
                  return <div key={k} className={`whitespace-nowrap px-4 ${i ? 'border-r border-line/70' : ''}`}>
                    <div className="text-[11px] text-muted" title={k}>{k.replace(" ۱ ماهه", "")}</div>
                    <div className="mt-1 flex items-baseline gap-1"><b className="num text-base font-extrabold leading-none">{num}</b>{u.length > 0 && <span className="text-[11px] text-muted">{u.join(' ')}</span>}</div>
                  </div>
                })}
              </div>}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Symbol tabs */}
        <div ref={tabsBar} data-symtabs className="sticky top-0 z-30 mt-4 flex gap-1 overflow-x-auto border-b border-line bg-surface px-5">
          {(onlyTabs || TABS).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative flex h-12 shrink-0 items-center whitespace-nowrap px-3 text-sm transition-colors ${tab === t ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>
              {t}{tab === t && <motion.span layoutId="sym-tab" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-light" />}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: -6 }} transition={{ duration: .2 }} className="space-y-4 p-5">
            {tab === 'نمای کلی' && <Overview sym={sym} d={d} open={(k) => { if (k === 'details' && spend('detail', sym.s)) return; setDrawer(k) }} dark={dark} />}
            {tab === 'چارت' && <div data-chart style={{ height: cardH }} className="overflow-hidden rounded-2xl border border-line"><TVChart sym={sym} dark={dark} /></div>}
            {tab === 'اخبار و اطلاعیه‌ها' && <News d={d} />}
            {tab === 'حمایت/مقاومت' && <div data-chart style={{ height: cardH }} className="overflow-hidden rounded-2xl border border-line"><SRChart sym={sym} dark={dark} /></div>}
            {tab === 'نظرات و تحلیل‌ها' && <Opinions bleed key={sym.s} sym={sym} />}
            {tab === 'تکنیکال' && <div data-chart style={{ height: cardH }} className="overflow-hidden rounded-2xl border border-line"><TVChart sym={sym} dark={dark} technical dp={sym.dp || 0} /></div>}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>{appTab === 'ind' && indView && !page && (
        <motion.div key="industry" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .2 }} className="absolute inset-x-0 bottom-0 top-14 z-20 flex flex-col bg-surface">
          <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-3">
            {indBack && (
              <button onClick={() => { const b = indBack; setIndBack(null); setIndView(null); setPage(b) }} title="بازگشت" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            )}
            <nav className={`flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted ${indBack ? 'px-1' : 'px-2'}`}>
              <button onClick={() => { setIndBack(null); setIndView(null) }} className="hover:text-brand-light">بازار</button><span>/</span>
              {indBack === 'indices' && <><button onClick={() => { setIndBack(null); setIndView(null); setPage('indices') }} className="hover:text-brand-light">شاخص‌ها</button><span>/</span></>}
              <span>صنایع</span><span>/</span><b className="truncate text-ink">{indView.name}</b>
            </nav>
          </div>
          <div className="min-h-0 flex-1"><IndustryView view={indView} setView={setIndView} dark={dark} pick={(x) => { setIndBack(null); setIndView(null); setTab('نمای کلی'); setSym(x) }} /></div>
        </motion.div>
      )}</AnimatePresence>
      <AnimatePresence>{appTab === 'alert' && !page && planBlocked('alert', sess) && (
        <motion.div key="alert-lock" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .2 }} className="absolute inset-x-0 bottom-0 top-14 z-20 bg-surface">
          <div className="flex h-full flex-col"><PageBar title="هشدار" group="امکانات" close={() => window.dispatchEvent(new CustomEvent('open-tab', { detail: 'watch' }))} /><div className="min-h-0 flex-1"><FeatureLanding k="alert" name="هشدار" /></div></div>
        </motion.div>
      )}</AnimatePresence>
      <AnimatePresence>{alertIntro && !page && !planBlocked('alert', sess) && (
        <motion.div key="alert-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .2 }} className="absolute inset-x-0 bottom-0 top-14 z-20 bg-surface">
          <div className="flex h-full flex-col"><PageBar title="هشدار" group="امکانات" close={() => window.dispatchEvent(new CustomEvent('open-tab', { detail: 'watch' }))} /><div className="min-h-0 flex-1"><AlertIntro create={newAlert} /></div></div>
        </motion.div>
      )}</AnimatePresence>
      <Modal side open={noteOpen} onClose={() => setNoteOpen(false)} title={`یادداشت ${sym.s}`}>
        <p className="mb-3 text-xs leading-6 text-muted">یادداشت شخصی شما فقط روی همین دستگاه ذخیره می‌شود.</p>
        <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={10} placeholder={`مثلاً: حد ضرر ${sym.s}، دلیل خرید، هدف قیمتی…`} className="w-full resize-none rounded-xl border border-line bg-surface2/40 p-3 text-sm leading-7 outline-none focus:border-brand" />
        <div className="mt-3 flex gap-2">
          <button onClick={() => { const mk = 'note:' + sym.s; if (note.trim() && !localStorage.getItem(mk) && atLimit('note', Object.keys(localStorage).filter((x) => x.startsWith('note:')).length)) return; note.trim() ? localStorage.setItem('note:' + sym.s, note) : localStorage.removeItem('note:' + sym.s); setNoteOpen(false); toast('یادداشت ذخیره شد') }} className="h-11 flex-1 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">ذخیره</button>
          {note && <button onClick={() => { setNote(''); localStorage.removeItem('note:' + sym.s); toast('یادداشت حذف شد') }} className="btn !h-11">حذف</button>}
        </div>
      </Modal>
      <AnimatePresence>{page && !symFromTool && (
        <motion.div key={page} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, y: 12 }} transition={{ duration: .2 }} className="absolute inset-x-0 bottom-0 top-14 z-30 flex flex-col bg-surface">
          {(() => { const gk = page === 'tools' ? 't:' + toolSt.tool : page; const g = sess.guest && NEED_AUTH.has(gk) ? 'auth' : planBlocked(gk, sess) ? 'plan' : null; return g && <><PageBar title={MENU_ITEMS[gk]?.label || PAGE_NAMES[gk] || 'صفحه'} group={MENU_ITEMS[gk]?.g || 'حساب کاربری'} close={() => setPage(null)} /><div className="min-h-0 flex-1">{g === 'plan' ? <FeatureLanding k={gk} name={MENU_ITEMS[gk]?.label || PAGE_NAMES[gk]} /> : <GateCard kind={g} name={MENU_ITEMS[gk]?.label || PAGE_NAMES[gk]} />}</div></> })()
          || (page === 'home'
            ? <MarketHome openSym={(x) => { setPage(null); setTab('نمای کلی'); setSym(x) }} />
            : page === 'settings'
            ? <><PageBar title="تنظیمات" group="حساب کاربری" close={() => setPage(null)} /><div className="min-h-0 flex-1"><Settings ui={ui} setUi={setUi} dark={dark} setDark={setDark} /></div></>
            : page === 'support'
            ? <><PageBar title="پشتیبانی" group="حساب کاربری" close={() => setPage(null)} /><div className="min-h-0 flex-1"><Support done={() => setPage('inbox')} /></div></>
            : page === 'inbox'
            ? <><PageBar title="صندوق پیام" group="حساب کاربری" close={() => setPage(null)} /><div className="min-h-0 flex-1"><InboxView openSupport={() => setPage('support')} /></div></>
            : page === 'credit'
            ? <><PageBar title="اعتبار" group="حساب کاربری" close={() => setPage(null)} /><div className="min-h-0 flex-1"><Credit openSub={() => setPage('sub')} /></div></>
            : page === 'sub'
            ? <><PageBar title="خرید اشتراک" group="حساب کاربری" close={() => setPage(null)} /><div className="min-h-0 flex-1"><Subscription /></div></>
            : page === 'strategy'
            ? <><PageBar title="استراتژی" group="امکانات" close={() => setPage(null)} /><div className="min-h-0 flex-1"><StrategyView /></div></>
            : page === 'filter'
            ? <><PageBar title="فیلترنویسی" group="امکانات" close={() => setPage(null)} /><div className="min-h-0 flex-1"><FilterView /></div></>
            : page === 'social'
            ? <><PageBar title="پروفایل من" group="شبکه اجتماعی" close={() => setPage(null)} /><div className="min-h-0 flex-1"><ProfileView /></div></>
            : page === 'option'
            ? <><PageBar title="آپشن" group="بازارها" close={() => setPage(null)} /><div className="min-h-0 flex-1"><OptionView /></div></>
            : page === 'learn'
            ? <><PageBar title="آموزش" group="سایر" close={() => setPage(null)} /><div className="min-h-0 flex-1"><LearnView /></div></>
            : page === 'about' || page === 'rules'
            ? <><PageBar title={page === 'about' ? 'درباره ما' : 'قوانین و مقررات'} group="سایر" close={() => setPage(null)} /><div className="min-h-0 flex-1"><DocView k={page} /></div></>
            : page === 'feed'
            ? <><PageBar title="تحلیل‌ها" group="امکانات" close={() => setPage(null)} /><div className="scroll-y min-h-0 flex-1"><Opinions feed sym={{ s: 'بازار', n: 'بازار', p: 0, c: 0 }} /></div></>
            : page === 'faq'
            ? <><PageBar title="سوالات متداول" group="سایر" close={() => setPage(null)} /><div className="min-h-0 flex-1"><FaqView /></div></>
            : page === 'tools'
            ? <><PageBar title={toolTitle(toolSt.tool) || 'ابزارها'} group={MENU_ITEMS['t:' + toolSt.tool]?.g || 'ابزارها'} close={() => setPage(null)} /><div className="min-h-0 flex-1"><ToolView /></div></>
            : page === 'indices'
            ? <><PageBar title="شاخص‌ها" group="امکانات" close={() => setPage(null)} /><div className="min-h-0 flex-1"><IndicesDash setSym={(x) => { setPage(null); setTab('نمای کلی'); setSym(x) }} openIndustry={(n, m) => { setIndBack('indices'); setPage(null); openIndustry(n, m) }} /></div></>
            : page === 'trend'
            ? <><PageBar title="روند بازار" group="امکانات" close={() => setPage(null)} /><div className="min-h-0 flex-1"><MarketTrend setSym={(x) => { setPage(null); setTab('نمای کلی'); setSym(x) }} /></div></>
            : page === 'map'
            ? <><PageBar title="نقشه بازار" group="امکانات" close={() => setPage(null)} /><div className="min-h-0 flex-1"><MarketMap openSym={(code) => { const x = SYMBOLS.find((y) => y.s === code); if (x) { setPage(null); setTab('نمای کلی'); setSym(x) } else toast(`صفحه نماد ${code} در داده نمونه نیست`, 'info') }} /></div></>
            : page === 'holders'
            ? <MajorHolders close={() => setPage(null)} openSym={(code) => { setPage(null); setTab('نمای کلی'); setSym(toSymbol(code)) }} />
            : MENU_ITEMS[page] ? <SoonPage k={page} close={() => setPage(null)} /> : <NotFound close={() => setPage(null)} />)}
        </motion.div>
      )}</AnimatePresence>
      <Drawer k={drawer} close={() => setDrawer(null)} sym={sym} d={d} openSym={(code) => { setDrawer(null); setTab('نمای کلی'); setSym(toSymbol(code)) }} />
    </section>
  )
}

// external sources for the symbol, tucked behind «بیشتر» at the end of the quick links
const EXT = [['TSETMC', 'سایت مدیریت فناوری بورس'], ['پیام ناظر', 'پیام‌های ناظر بازار'], ['کدال', 'صورت‌های مالی و اطلاعیه‌ها']]
const linkGo = (k, t, open) => (k === 'strategy' ? window.dispatchEvent(new CustomEvent('open-feature', { detail: 'strategy' })) : PLAN_LINKS[k] && needPlan(t, PLAN_LINKS[k]) ? null : open(k))
// one row of quick links; whatever does not fit moves into «بیشتر»
function QuickLinks({ sym, open }) {
  const row = useRef(null), meas = useRef(null), [fit, setFit] = useState(LINKS.length)
  useLayoutEffect(() => {
    const calc = () => {
      const W = row.current?.clientWidth, items = meas.current ? [...meas.current.children] : []; if (!W || !items.length) return
      const gap = 6, more = items[items.length - 1].offsetWidth + gap
      let used = 0, n = 0
      for (let i = 0; i < LINKS.length; i++) { const w = items[i].offsetWidth + (i ? gap : 0); if (used + w + more > W) break; used += w; n++ }
      setFit(n)
    }
    calc(); const ro = new ResizeObserver(calc); row.current && ro.observe(row.current); return () => ro.disconnect()
  }, [])
  const btn = (k, t, I) => <button key={k} onClick={() => linkGo(k, t, open)} className="btn !h-8 shrink-0 text-brand-light hover:!text-brand-light">{ico(I, 15)}{t}</button>
  return (
    <div ref={row} className="relative flex gap-1.5 overflow-hidden">
      <div ref={meas} aria-hidden className="pointer-events-none invisible absolute flex gap-1.5 whitespace-nowrap">{LINKS.map(([k, t, I]) => btn(k, t, I))}<span className="btn !h-8"><i className="w-[15px]" />بیشتر</span></div>
      {LINKS.slice(0, fit).map(([k, t, I]) => btn(k, t, I))}
      <MoreLinks sym={sym} extra={LINKS.slice(fit)} open={open} />
    </div>
  )
}
function MoreLinks({ sym, extra = [], open }) {
  const [on, setOn] = useState(false)
  return (
    <span className="relative shrink-0">
      <button onClick={() => setOn(!on)} aria-expanded={on} className={`btn !h-8 ${on ? '!border-brand/50 !text-brand-light' : 'text-brand-light hover:!text-brand-light'}`}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg>بیشتر</button>
      <AnimatePresence>{on && (
        <Floating align="right" onClose={() => setOn(false)} className="w-60 rounded-xl border border-line bg-surface p-1 shadow-2xl">
          {extra.map(([k, t, I]) => (
            <button key={k} onClick={() => { setOn(false); linkGo(k, t, open) }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-right text-sm font-bold transition-colors hover:bg-surface2"><span className="text-brand-light">{ico(I, 16)}</span>{t}</button>))}
          {extra.length > 0 && <div className="my-1 h-px bg-line" />}
          {EXT.map(([t, d]) => (
            <a key={t} href="#" onClick={(e) => { e.preventDefault(); setOn(false); toast(`${t} برای ${sym.s} در پنجره جدید باز می‌شود`) }} className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-surface2">
              <span className="min-w-0 flex-1"><b className="block text-sm">{t}</b><span className="block truncate text-[11px] text-muted">{d}</span></span>
              <svg className="shrink-0 text-muted group-hover:text-brand-light" strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
            </a>))}
        </Floating>)}</AnimatePresence>
    </span>
  )
}
function Overview({ sym, d, open, dark }) {
  return (
    <>
      <QuickLinks sym={sym} open={open} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="flex flex-col" title="دفتر سفارش" actions={<><Pill onClick={() => open('rows')}><svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg> همه مظنه‌ها</Pill><Pill onClick={() => open('depth')}>{ico(Show, 14)} نمودار عمق</Pill></>}>
          <OrderBook d={d} prev={d.prev} rows cum={false} />
        </Card>
        <div className="flex flex-col gap-4">
          <Card title="دامنه قیمت امروز"><Range sym={sym} d={d} /></Card>
          <Card className="flex flex-1 flex-col" title="اطلاعات بنیادی">
            <Fundamentals d={d} />
          </Card>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Intraday sym={sym} dark={dark} />
        <RealLegal sym={sym} />
        <Returns sym={sym} />
        <Compare sym={sym} />
      </div>
      <Poll sym={sym} />
    </>
  )
}

function OrderBook({ d, prev, rows, cum }) {
  const book = rows ? d.book : d.book.slice(0, 3)
  let cb = 0, ca = 0
  const data = book.map((r) => ({ ...r, cb: (cb += r.bq), ca: (ca += r.aq) }))
  const mx = Math.max(...data.flatMap((r) => cum ? [r.cb, r.ca] : [r.bq, r.aq]))
  const pc = (p) => ((p - prev) / prev) * 100
  const vol = (n) => n >= 1e5 ? fa(n / 1000, 1) + ' K' : fa(n)
  const pct = (p) => { const v = pc(p); return (v >= 0 ? '+' : '−') + fa(Math.abs(v), 2) + '٪' }
  // Volume bars grow outward from the price columns in the middle
  const Vol = ({ v, w, buy }) => (
    <td className="px-0.5 py-1">
      <div className={`relative flex h-7 items-center ${buy ? 'justify-end' : 'justify-start'}`}>
        <motion.span initial={{ width: 0 }} animate={{ width: `${Math.max(4, w)}%` }} transition={{ duration: .5, ease: 'easeOut' }}
          className={`absolute inset-y-0 rounded-lg ${buy ? 'left-0 bg-up/20' : 'right-0 bg-down/20'}`} />
        <span className="relative whitespace-nowrap px-1.5 font-semibold" dir="ltr">{vol(v)}</span>
      </div>
    </td>
  )
  return (
    <div className="flex flex-1 flex-col overflow-x-auto">
      <div className="flex min-w-[360px] flex-1 flex-col">
        <div className="grid grid-cols-2 text-center font-bold">
          <div className="border-b-2 border-up pb-1.5 text-up">تقاضا</div>
          <div className="border-b-2 border-down pb-1.5 text-down">عرضه</div>
        </div>
        <table className="num w-full table-fixed text-center text-sm">
          <thead className="text-xs text-muted"><tr>{['تعداد', 'حجم', 'قیمت', 'قیمت', 'حجم', 'تعداد'].map((h, i) => <th key={i} className="py-2 font-normal">{h}</th>)}</tr></thead>
          <tbody>
            {data.map((r, i) => (
              <motion.tr key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} className="transition-colors hover:bg-surface2/40">
                <td className="py-1">{fa(r.bn)}</td>
                {Vol({ v: r.bq, w: ((cum ? r.cb : r.bq) / mx) * 100, buy: true })}
                <td className="leading-tight"><b className="text-sm">{fa(r.bp)}</b><div className="text-[10px] text-up" dir="ltr">{pct(r.bp)}</div></td>
                <td className="leading-tight"><b className="text-sm">{fa(r.ap)}</b><div className="text-[10px] text-down" dir="ltr">{pct(r.ap)}</div></td>
                {Vol({ v: r.aq, w: ((cum ? r.ca : r.aq) / mx) * 100 })}
                <td>{fa(r.an)}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        <div className="mb-2 mt-auto flex items-center gap-3 pt-2 text-xs text-muted"><i className="flex-1 border-t border-dashed border-line" />جمع سفارش‌ها<i className="flex-1 border-t border-dashed border-line" /></div>
        <div className="num grid grid-cols-2 overflow-hidden rounded-xl text-[15px] font-bold">
          <div className="grid grid-cols-2 bg-up/10 py-2 text-center text-up"><span>{fa(data.reduce((a, r) => a + r.bn, 0))}</span><span>{fa(data.at(-1).cb)}</span></div>
          <div className="grid grid-cols-2 bg-down/10 py-2 text-center text-down"><span>{fa(data.at(-1).ca)}</span><span>{fa(data.reduce((a, r) => a + r.an, 0))}</span></div>
        </div>
      </div>
    </div>
  )
}

// live market clock with seconds; own component so only it re-renders each tick
function Clock() {
  const [t, setT] = useState(() => 12 * 3600 + 29 * 60)
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(id) }, [])
  const p2 = (n) => String(n).padStart(2, '0').replace(/\d/g, (x) => '۰۱۲۳۴۵۶۷۸۹'[x])
  return <span className="num tabular-nums" dir="ltr">{p2(Math.floor(t / 3600) % 24)}:{p2(Math.floor(t / 60) % 60)}:{p2(t % 60)}</span>
}

// candle name for today's open/high/low/close
function candleName(o, h, l, c) {
  const r = h - l || 1, body = Math.abs(c - o), upper = h - Math.max(o, c), lower = Math.min(o, c) - l
  if (body / r < .1) return upper / r < .15 ? 'دوجی سنجاقک' : lower / r < .15 ? 'دوجی سنگ قبر' : 'دوجی'
  if (body / r > .85) return c >= o ? 'ماروبوزو صعودی' : 'ماروبوزو نزولی'
  if (lower / r > .55 && upper / r < .15) return c >= o ? 'چکش' : 'مرد آویزان'
  return c >= o ? 'صعودی' : 'نزولی'
}

// day-range hover card: shared app tooltip with title, value and change vs yesterday
const RTip = ({ t, v, pct, tone, up }) => <Tooltip title={t} value={fa(v)} pct={pct} tone={tone} side={up ? 'top' : 'bottom'} />

function Range({ sym, d }) {
  // axis = allowed daily band; the coloured part is today's traded range
  const lo = d.limLo, hi = d.limHi, span = hi - lo || 1
  const pos = (v) => Math.min(100, Math.max(0, ((v - lo) / span) * 100))
  const close = Math.round(sym.p * 0.998), last = sym.p
  const dLo = Math.min(d.low, last, close), dHi = Math.max(d.high, last, close)
  const pct = (v) => (v >= d.prev ? '' : '−') + fa(Math.abs((v - d.prev) / d.prev * 100), 2) + '٪'
  const tone = (v) => (v >= d.prev ? 'text-up' : 'text-down')
  const base = 30 + ((sym.s.charCodeAt(0) * 7 + sym.p) % 71)          // volume vs base volume, sample data
  const name = candleName(d.open, dHi, dLo, last), up = last >= d.open
  // mini candle scaled to the day range
  const cy = (v) => 4 + (1 - (v - dLo) / ((dHi - dLo) || 1)) * 40
  const doji = name.startsWith('دوجی')
  const Dot = ({ v, hollow, t }) => (
    <span className="group absolute top-1/2 z-10 grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-default place-items-center" style={{ left: `${pos(v)}%` }}>
      <span className={`h-3 w-3 rounded-full transition-transform group-hover:scale-125 ${hollow ? 'border-2 border-ink bg-surface' : v >= d.prev ? 'bg-up' : 'bg-down'}`} />
      <RTip t={t} v={v} pct={pct(v)} tone={tone(v)} />
    </span>
  )
  const Marker = ({ v, top }) => (
    <motion.div initial={{ left: '50%', opacity: 0 }} animate={{ left: `${pos(v)}%`, opacity: 1 }} transition={{ type: 'spring', stiffness: 110, damping: 16 }}
      style={{ x: pos(v) > 70 ? '-100%' : pos(v) < 30 ? '0%' : '-50%' }}
      className={`group num absolute z-20 flex cursor-default items-center gap-1 whitespace-nowrap text-sm ${top ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}`}>
      <span className="text-[10px]">{top ? '▼' : '▲'}</span><b>{fa(v)}</b><span className={`text-xs ${tone(v)}`}>({pct(v)})</span>
      <RTip t={top ? 'آخرین قیمت معامله‌شده' : 'قیمت پایانی'} v={v} pct={pct(v)} tone={tone(v)} up={top} />
    </motion.div>
  )
  const segs = [
    dLo < d.prev && [dLo, Math.min(dHi, d.prev), 'bg-down'],
    dHi > d.prev && [Math.max(dLo, d.prev), dHi, 'bg-up'],
  ].filter(Boolean)
  return (
    <div className="flex min-h-[92px] items-stretch gap-4">
      <div className="flex items-center gap-1.5" title="کندل امروز">
        <svg width="12" height="48" viewBox="0 0 12 48" className={doji ? 'text-up' : up ? 'text-up' : 'text-down'}>
          <line x1="6" x2="6" y1={cy(dHi)} y2={cy(dLo)} stroke="currentColor" strokeWidth="1.5" />
          {doji ? <line x1="1" x2="11" y1={cy(d.open)} y2={cy(d.open)} stroke="currentColor" strokeWidth="2" />
            : <rect x="1" width="10" y={Math.min(cy(d.open), cy(last))} height={Math.max(2, Math.abs(cy(d.open) - cy(last)))} fill="currentColor" rx="1" />}
        </svg>
        <span className="text-[10px] leading-none text-muted [writing-mode:vertical-rl]">{name}</span>
      </div>
      <div className="flex-1 pb-7" dir="ltr">
        <div className="num relative h-5 text-xs text-muted">
          <span className="group absolute left-0 cursor-default hover:text-ink">{fa(lo)}<RTip t="کمترین قیمت مجاز امروز" v={lo} /></span>
          <span className="group absolute -translate-x-1/2 cursor-default hover:text-ink" style={{ left: `${pos(d.prev)}%` }}>{fa(d.prev)}<RTip t="قیمت دیروز" v={d.prev} /></span>
          <span className="group absolute right-0 cursor-default hover:text-ink">{fa(hi)}<RTip t="بیشترین قیمت مجاز امروز" v={hi} /></span>
        </div>
        <div className="relative mx-1.5 mt-7 h-1.5 rounded-full bg-muted/30">
          <i className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-muted/60" style={{ left: `${pos(d.prev)}%` }} />
          {segs.map(([a, b, c]) => (
            <motion.div key={c} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .5 }} style={{ left: `${pos(a)}%`, width: `${pos(b) - pos(a)}%`, originX: c === 'bg-up' ? 0 : 1 }} className={`absolute inset-y-0 ${c}`} />
          ))}
          <Dot v={dLo} hollow={dLo === d.prev} t="کمترین قیمت معامله‌شده امروز" />
          <Dot v={dHi} hollow={dHi === d.prev} t="بالاترین قیمت معامله‌شده امروز" />
          {Marker({ v: last, top: true })}
          {Marker({ v: close })}
        </div>
      </div>
      <div className="flex items-center gap-1.5" title="حجم معاملات نسبت به حجم مبنا">
        <span className="num text-[10px] leading-none text-muted [writing-mode:vertical-rl]">{fa(base)}٪ حجم مبنا</span>
        <span className="relative h-full w-1.5 overflow-hidden rounded-full bg-surface2 ring-1 ring-line">
          <motion.span initial={{ height: 0 }} animate={{ height: `${base}%` }} transition={{ duration: .8 }} className="absolute inset-x-0 bottom-0 rounded-full bg-brand" />
        </span>
      </div>
    </div>
  )
}

// metric label with a short explanation on hover / focus
function Tip({ label, tip }) {
  return (
    <span tabIndex={0} className="cursor-help border-b border-dotted border-muted/60 text-[11px] leading-4 text-muted outline-none">
      {label}<Tooltip title={label} text={tip} />
    </span>
  )
}

const TIPS = {
  'ارزش بازار': 'قیمت فعلی سهم ضرب در تعداد کل سهام؛ اندازه شرکت در بازار را نشان می‌دهد.',
  'P/E': 'نسبت قیمت به سود هر سهم؛ نشان می‌دهد بازار چند برابر سود سالانه برای سهم پول می‌دهد.',
  'EPS': 'سود خالص هر سهم در یک سال (ریال)؛ سود شرکت تقسیم بر تعداد سهام.',
  'P/E گروه': 'میانگین P/E شرکت‌های هم‌صنعت؛ برای مقایسه ارزان یا گران بودن سهم نسبت به گروه.',
  'P/S': 'نسبت ارزش بازار به فروش سالانه؛ برای شرکت‌های کم‌سود یا زیان‌ده کاربرد دارد.',
  'سهام شناور': 'درصدی از سهام که در دست سهامداران خرد است و در بازار معامله می‌شود.',
  'تعداد سهام': 'تعداد کل سهام منتشرشده شرکت.',
}

function Fundamentals({ d }) {
  const f = Object.fromEntries(d.fundamentals)
  // grid keeps overflow visible for tooltips, so corner cells carry their own radius
  const Cell = ({ k, label = k, r = '' }) => (
    <div className={`flex flex-col items-center justify-center gap-0.5 bg-surface px-2 py-2 text-center ${r}`}>
      <Tip label={label} tip={TIPS[k]} />
      <b className="num text-sm">{f[k]}</b>
    </div>
  )
  const [num, unit] = String(f['ارزش بازار']).split(' ')
  return (
    <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-px rounded-xl border border-line bg-line sm:grid-cols-4">
      <div className="col-span-2 flex flex-col items-center justify-center gap-0.5 rounded-t-[11px] bg-[rgb(var(--surface))] bg-gradient-to-b from-brand/10 to-brand/10 px-2 py-2 text-center sm:rounded-tl-none">
        <Tip label="ارزش بازار" tip={TIPS['ارزش بازار']} />
        <b className="num text-[17px] leading-6">{num} <small className="text-xs font-normal text-muted">{unit}</small></b>
      </div>
      {Cell({ k: "P/E" })}
      {Cell({ k: "EPS", r: "sm:rounded-tl-[11px]" })}
      {Cell({ k: "P/E گروه", r: "sm:rounded-br-[11px]" })}
      {Cell({ k: "P/S" })}
      {Cell({ k: "سهام شناور", label: "درصد شناور", r: "rounded-br-[11px] sm:rounded-br-none" })}
      {Cell({ k: "تعداد سهام", r: "rounded-bl-[11px]" })}
    </div>
  )
}

function Real({ d }) {
  const b = Math.min(90, Math.max(10, d.real.buyPct)), s = Math.min(90, Math.max(10, d.real.sellPct))
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {[['خرید حقیقی', b, 'bg-up'], ['فروش حقیقی', s, 'bg-down']].map(([t, v, c]) => (
        <div key={t}><div className="mb-1.5 flex justify-between text-sm"><span>{t}</span><b className="num">{fa(v)}٪</b></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface2"><motion.div initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: .8 }} className={`h-full ${c}`} /></div>
          <div className="mt-1 text-xs text-muted">حقوقی: <span className="num">{fa(100 - v)}٪</span></div></div>
      ))}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-surface2/50 p-3 text-center"><div className="text-xs text-muted">قدرت خریدار</div><div className={`num text-lg font-extrabold ${d.real.power >= 1 ? 'text-up' : 'text-down'}`}>{fa(d.real.power, 2)}</div></div>
        <div className="rounded-xl bg-surface2/50 p-3 text-center"><div className="text-xs text-muted">ورود پول حقیقی</div><div className={`num text-lg font-extrabold ${d.real.money >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{d.real.money >= 0 ? '+' : '−'}{fa(Math.abs(d.real.money))}<small className="text-xs"> میلیارد</small></div></div>
      </div>
    </div>
  )
}

function News({ d }) {
  const [open, setOpen] = useState(null)
  const list = d.news
  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="font-bold">اخبار و اطلاعیه‌ها</h3>
      </div>
      <AnimatePresence initial={false}>
        {list.map((n, i) => (
          <motion.article key={n.t} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0, height: 0 }} transition={{ delay: i * .04 }}
            onClick={() => setOpen(open === i ? null : i)} className="cursor-pointer rounded-2xl border border-line bg-surface2/25 dark:bg-card p-4 transition-colors hover:border-brand/40">
            <h4 className="font-bold">{n.t}</h4>
            <p className={`mt-2 text-sm leading-7 text-muted ${open === i ? '' : 'line-clamp-2'}`}>{n.b}</p>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className={`flex items-center gap-1.5 font-semibold ${n.k === 'پیام ناظر' ? 'text-amber-400' : 'text-brand-light'}`}>{ico(Paper, 15)}{n.k}</span>
              <span className="num text-muted" dir="ltr">{n.at}</span>
            </div>
          </motion.article>
        ))}
      </AnimatePresence>
    </>
  )
}


const DRAWER_TITLES = Object.fromEntries(LINKS.map(([k, t]) => [k, t]))
function Drawer({ k, close, sym, d, openSym }) {
  useScrollLock(!!k)
  return (
    <AnimatePresence>
      {k && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} onClick={close} className="fixed inset-0 z-40 bg-black/50" />
          <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ pointerEvents: 'none', x: '-100%' }} transition={{ duration: .24, ease: [.32, .72, 0, 1] }} style={{ willChange: 'transform' }}
            data-overlay className={`glass glass-drawer fixed inset-y-0 left-0 z-50 flex w-full flex-col border-r border-line bg-surface shadow-2xl max-w-lg`}>
            {k !== 'holders' && k !== 'big' && <div className="flex h-14 items-center justify-between border-b border-line px-4"><b>{k === 'rows' ? `همه مظنه‌ها ${sym.s}` : k === 'depth' ? `نمودار عمق ردیف‌ها ${sym.s}` : k === 'holders' ? `سهامداران عمده ${sym.s}` : k === 'real' ? `سابقه قدرت حقیقی ${sym.s}` : k === 'peers' ? `هم‌گروه‌های ${sym.s}` : `${DRAWER_TITLES[k]} · ${sym.s}`}</b><span className="flex items-center gap-1">{k === 'holders' && <HoldersHelp />}<button onClick={close} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2"><CloseIcon /></button></span></div>}
            <div className={`flex-1 space-y-2 p-4 text-sm ${k === 'real' || k === 'peers' || k === 'holders' || k === 'big' || k === 'history' ? 'flex min-h-0 flex-col overflow-hidden !space-y-0 !p-0' : 'scroll-y'}`}>
              {k === 'rows' && <FullBook sym={sym} prev={d.prev} />}
              {k === 'depth' && <DepthChart sym={sym} />}
              {k === 'peers' && <Peers sym={sym} openSym={openSym} />}
              {k === 'holders' && <Holders sym={sym} close={close} openSym={openSym} />}
              {k === 'big' && <HolderHistory sym={sym} close={close} openSym={openSym} />}
              {k === 'history' && <TradeHistory sym={sym} />}
              {k === 'real' && <RealPower sym={sym} />}
              {k === 'details' && <SymbolFlags sym={sym} />}
              {k === 'strategy' && ['کاورد کال روی ' + sym.s, 'خرید پله‌ای در نواحی حمایتی', 'معامله شکست مقاومت ۱'].map((t, i) => <div key={t} className="rounded-xl bg-surface2/40 p-3"><b>{t}</b><div className="mt-1 text-xs text-muted">ریسک: {['کم', 'متوسط', 'زیاد'][i]} · افق: {['۱ ماه', '۳ ماه', '۲ هفته'][i]}</div></div>)}
              {k === 'option' && [0.95, 1, 1.05, 1.1].map((m) => <div key={m} className="num flex justify-between rounded-xl bg-surface2/40 p-3"><span>ض{sym.s.slice(0, 3)}{fa(Math.round(sym.p * m / 100))}</span><span>اعمال {fa(Math.round(sym.p * m))}</span><b className="text-brand-light">{fa(Math.round(sym.p * .06 / m))}</b></div>)}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

/* ---------- جزئیات نماد: وضعیت سیگنال‌ها ---------- */
const FLAGS = [
  ['حمایت/مقاومت', 'قیمت نزدیک یکی از سطوح مهم حمایت یا مقاومت است.'],
  ['واگرایی', 'بین روند قیمت و اندیکاتورهایی مثل RSI یا MACD واگرایی دیده می‌شود.'],
  ['الگو', 'یک الگوی کلاسیک (مثل مثلث، سر و شانه یا پرچم) روی نمودار شناسایی شده است.'],
  ['مجمع', 'مجمع عمومی نماد به‌زودی برگزار می‌شود.'],
  ['پولبک', 'قیمت پس از شکست یک سطح، به آن برگشته و در حال تست مجدد است.'],
  ['مستعد رشد', 'ترکیب حجم، روند و قدرت خریدار نشانه احتمال رشد است.'],
  ['حجم مشکوک', 'حجم معاملات امروز به‌طور غیرعادی بیشتر از میانگین ماهانه است.'],
  ['جمع شدن صف', 'صف خرید یا فروش نماد در حال جمع شدن است.'],
  ['صف فردا', 'احتمال تشکیل صف در جلسه معاملاتی فردا وجود دارد.'],
]
function SymbolFlags({ sym }) {
  const seed = [...sym.s].reduce((a, c) => a + c.charCodeAt(0), 0)
  const on = FLAGS.map((_, i) => ((seed * (i + 3) * 7919) % 100) < (sym.c > 0 ? 45 : 30))
  const [tip, setTip] = useState(null)
  // support/resistance: which line (support green, resistance red) and how long it has held
  const res = seed % 2 === 0, months = ['یک ماهه', 'دو ماهه', 'سه ماهه', 'شش ماهه', 'یک ساله'][seed % 5]
  const sr = { t: `نزدیک خط ${res ? 'مقاومت' : 'حمایت'} ${months}`, c: res ? 'down' : 'up', d: `قیمت ${sym.s} در فاصله کمی از خط ${res ? 'مقاومت' : 'حمایت'} ${months} است؛ ${res ? 'احتمال برخورد به فروشنده‌ها و برگشت قیمت' : 'احتمال ورود خریدار و برگشت قیمت به بالا'} وجود دارد.` }
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>وضعیت سیگنال‌های {sym.s}</span>
        <span className="num"><b className="text-brand-light">{fa(on.filter(Boolean).length)}</b> از {fa(FLAGS.length)} فعال</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {FLAGS.map(([t, desc], i) => (
          <motion.button key={t} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * .04 }}
            onMouseEnter={() => setTip(i)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(i)} onBlur={() => setTip(null)}
            className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition-colors ${on[i] ? 'border-brand/40 bg-brand/10' : 'border-line bg-surface2/30'} ${tip === i ? 'border-brand/70' : ''}`}>
            <span className="text-xs font-semibold">{t}</span>
            {i === 0 && on[0] && <span className={`-mt-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${sr.c === 'up' ? 'bg-up/15 text-up' : 'bg-down/15 text-down'}`}>{sr.t.replace('نزدیک خط ', '')}</span>}
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .15 + i * .04, type: 'spring', stiffness: 400, damping: 15 }}
              className={`grid h-5 w-5 place-items-center rounded-full ${on[i] ? 'bg-brand text-white' : 'bg-down text-on-signal'}`} aria-label={on[i] ? 'دارد' : 'ندارد'}>
              {on[i]
                ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>
                : <svg strokeLinejoin="round" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>}
            </motion.span>
          </motion.button>
        ))}
      </div>
      <div className="min-h-[52px] rounded-xl bg-surface2/40 p-3 text-xs leading-6 text-muted">
        {tip == null ? 'برای دیدن توضیح هر مورد، ماوس را روی آن ببرید.' : tip === 0 && on[0] ? <><b className={sr.c === 'up' ? 'text-up' : 'text-down'}>{sr.t}: </b>{sr.d}</> : <><b className="text-ink">{FLAGS[tip][0]}: </b>{FLAGS[tip][1]}</>}
      </div>
      <div className="flex justify-center gap-4 text-[11px] text-muted">
        <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-brand" />دارد</span>
        <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-down" />ندارد</span>
      </div>
    </div>
  )
}

/* ---------- مقایسه هم‌گروه‌ها ---------- */
const PEER_POOL = ['فولاد', 'فملی', 'کگل', 'فخوز', 'ذوب', 'فاسمین', 'کچاد', 'فسپا', 'فلامی', 'فجهان', 'شپنا', 'شبندر', 'شتران', 'فارس', 'پارسان', 'شپدیس', 'وبملت', 'وتجارت', 'وبصادر', 'وپاسار', 'خودرو', 'خساپا', 'خگستر', 'رمپنا', 'شستا', 'وغدیر', 'تاپیکو']
const SORTS = [['chg', 'درصد آخرین قیمت'], ['pe', 'P/E'], ['eps', 'EPS'], ['ps', 'P/S'], ['mc', 'ارزش بازار'], ['r1m', 'بازده ۱ ماهه'], ['r1y', 'بازده ۱ ساله']]
const tri = (n) => n >= 1e12 ? fa(n / 1e12, 1) + ' T' : n >= 1e9 ? fa(n / 1e9, 1) + ' B' : n >= 1e6 ? fa(n / 1e6, 1) + ' M' : fa(n)
function peerRows(sym) {
  let x = [...sym.s].reduce((a, c) => a * 31 + c.charCodeAt(0), 3) % 2147483647
  const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
  return PEER_POOL.filter((s) => s !== sym.s).slice(0, 16).map((s) => {
    const p = Math.round(1000 + r() * 30000), chg = (r() - .3) * 6, eps = Math.round((r() - .1) * 4000)
    return { s, mkt: ['بورس', 'فرابورس', 'فرابورس پایه'][Math.floor(r() * 3)], p, chg, vol: Math.round(r() * 1.2e8), avg: Math.round(r() * 1e8),
      eps, pe: eps > 0 ? p / eps : null, ps: r() > .5 ? .5 + r() * 4 : null, mc: Math.round((1 + r() * 600) * 1e12), r1m: (r() - .25) * 40, r1y: (r() - .1) * 400 }
  })
}
// the one dropdown of the app: bordered trigger, chevron, surface2 panel with a check on the chosen item
export function Dropdown({ value, options, onChange, up = false, full = false, small = false, icon = null, align = 'right', wide = false }) {
  const [open, setOpen] = useState(false), ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const off = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', off); return () => document.removeEventListener('pointerdown', off)
  }, [open])
  const cur = options.find((o) => o[0] === value)
  const h = full ? 'h-10 w-full px-3 text-sm' : small ? 'h-8 px-2.5 text-xs' : 'h-8 px-3 text-xs'
  return (
    <div ref={ref} className={`relative ${full ? 'w-full' : ''}`}>
      <button type="button" onClick={() => setOpen(!open)} className={`flex items-center gap-1.5 rounded-xl border bg-surface2/40 text-ink transition-colors ${h} ${open ? 'border-brand/60' : 'border-line hover:border-brand/40'}`}>
        {icon}<b className={`min-w-0 truncate text-right ${full ? 'flex-1 font-medium' : ''}`}>{cur ? cur[1] : ''}</b>
        <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div className={`glass-2 scroll-y absolute z-40 max-h-72 overflow-x-hidden rounded-xl border border-line bg-surface2 py-1 shadow-2xl ${full && !wide ? 'inset-x-0' : `${align === 'left' ? 'left-0' : 'right-0'} min-w-full ${wide ? 'w-72' : 'w-max max-w-[18rem]'}`} ${up ? 'bottom-full mb-1' : 'top-full mt-1'}`}>
          {options.map(([k, t]) => (
            <button type="button" key={String(k)} onClick={() => { onChange(k); setOpen(false) }} className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-right ${full ? 'text-sm' : 'text-xs'} transition-colors hover:bg-surface ${k === value ? 'font-bold text-brand-light' : 'text-ink'}`}>
              <span className="min-w-0 flex-1 whitespace-normal leading-5">{t}</span>{k === value && <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0"><path d="m5 12 5 5 9-10" /></svg>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
function Peers({ sym, openSym }) {
  const [by, setBy] = useState('mc')
  const [dir, setDir] = useState('desc')
  const rows = useMemo(() => {
    const v = (x) => x[by] ?? -Infinity
    return peerRows(sym).sort((a, b) => (dir === 'desc' ? v(b) - v(a) : v(a) - v(b)))
  }, [sym, by, dir])
  const [list, st, toggle] = useSort(rows, { s: (x) => x.s, p: (x) => x.chg, vol: (x) => x.vol, eps: (x) => x.eps, pe: (x) => x.pe, mc: (x) => x.mc, r: (x) => x.r1m })
  const pct = (v, cls = true) => <span className={`num ${cls ? (v >= 0 ? 'text-up' : 'text-down') : ''}`} dir="ltr">{v >= 0 ? '' : '−'}{fa(Math.abs(v), 2)}٪</span>
  const two = (a, b) => <div className="leading-5"><div>{a}</div><div className="text-muted">{b}</div></div>
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-sm">
        <span className="text-muted">ترتیب بر حسب:</span>
        <Dropdown value={by} options={SORTS} onChange={setBy} />
        <Dropdown value={dir} options={[['desc', 'نزولی'], ['asc', 'صعودی']]} onChange={setDir} />
      </div>
      <div className="overflow-x-auto">
        <table className="num w-full min-w-[500px] text-[11px]">
          <thead className="sticky top-0 z-10 bg-surface2 text-muted">
            <tr className="text-center">
              <th className="px-3 py-2.5 font-normal"><SortHead label="نماد" k="s" s={st} toggle={toggle} align="start" /></th>
              <th className="font-normal"><SortHead label="قیمت" k="p" s={st} toggle={toggle} /></th>
              <th className="font-normal"><SortHead label={two('حجم', 'م. حجم')} k="vol" s={st} toggle={toggle} /></th>
              <th className="font-normal"><SortHead label="EPS" k="eps" s={st} toggle={toggle} /></th>
              <th className="font-normal"><SortHead label={two('P/E', 'P/S')} k="pe" s={st} toggle={toggle} /></th>
              <th className="font-normal"><SortHead label="ارزش بازار" k="mc" s={st} toggle={toggle} /></th>
              <th className="font-normal"><SortHead label={two('بازده ۱ ماهه', 'بازده ۱ ساله')} k="r" s={st} toggle={toggle} /></th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {list.map((x, i) => (
                <motion.tr key={x.s} onClick={() => openSym(x.s)} transition={{ type: 'spring', stiffness: 400, damping: 36 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="cursor-pointer border-b border-line/50 text-center transition-colors hover:bg-surface2/40">
                  <td className="px-3 py-2.5 text-right"><div className="flex items-center gap-2"><i className={`h-2.5 w-2.5 rounded-sm ${x.chg >= 0 ? 'bg-up' : 'bg-down'}`} /><div><b className="text-sm">{x.s}</b><div className="text-[10px] text-muted">({x.mkt})</div></div></div></td>
                  <td>{two(<b>{fa(x.p)}</b>, pct(x.chg))}</td>
                  <td>{two(tri(x.vol), tri(x.avg))}</td>
                  <td className={x.eps < 0 ? 'text-down' : ''}>{fa(x.eps)}</td>
                  <td>{two(x.pe ? fa(x.pe, 2) : '-', x.ps ? fa(x.ps, 2) : '-')}</td>
                  <td>{tri(x.mc)}</td>
                  <td>{two(pct(x.r1m), pct(x.r1y))}</td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ---------- Modal (bottom sheet on phones, centered dialog on desktop) ---------- */
function SymSearch({ open, close, pick }) {
  const [q, setQ] = useState(''), [i, setI] = useState(0)
  useEffect(() => { if (open) { setQ(''); setI(0) } }, [open])
  const list = useMemo(() => { const t = q.trim(); return (t ? SYMBOLS.filter((x) => x.s.includes(t) || (x.n || '').includes(t)) : SYMBOLS).slice(0, 8) }, [q])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-black/55 pt-[12vh]" onMouseDown={close}>
      <div dir="rtl" onMouseDown={(e) => e.stopPropagation()} className="glass w-[min(560px,92vw)] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex h-14 items-center gap-3 border-b border-line px-4">
          <span className="text-muted">{ico(Search, 18)}</span>
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0) }} placeholder="نماد یا نام شرکت را بنویسید" className="h-full flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
            onKeyDown={(e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(v + 1, list.length - 1)) } else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(v - 1, 0)) } else if (e.key === 'Enter' && list[i]) pick(list[i]) }} />
          <button onClick={close} aria-label="بستن" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2 hover:text-ink"><CloseIcon /></button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {!q.trim() && <div className="px-2 pb-1.5 pt-1 text-[11px] text-muted">نمادهای پربازدید</div>}
          {list.length ? list.map((x, k) => (
            <button key={x.s} onMouseEnter={() => setI(k)} onClick={() => pick(x)} className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right ${k === i ? 'bg-surface2' : ''}`}>
              <SymTile s={x.s} size={36} />
              <span className="min-w-0 flex-1"><b className="block text-sm">{x.s}</b><span className="block truncate text-xs text-muted">{x.n}</span></span>
              <span className="num text-left text-sm" dir="ltr"><b className="block">{fa(x.p)}</b><span className={`text-[11px] ${x.c >= 0 ? 'text-up' : 'text-down'}`}>{x.c >= 0 ? '+' : '−'}{fa(Math.abs(x.c), 2)}٪</span></span>
            </button>
          )) : <EmptyState t="نمادی پیدا نشد" d="نام یا نماد دیگری را جستجو کنید" />}
        </div>
      </div>
    </div>, document.body)
}

const MODAL_STACK = []
export function Modal({ open, title, onClose, children, closeText, visible = false, actions, primary = false, side = false, bare = false }) {
  useScrollLock(open)
  const closeRef = useRef(onClose); closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    // only the top-most dialog reacts to Escape when dialogs are stacked
    const id = {}; MODAL_STACK.push(id)
    const k = (e) => { if (e.key === 'Escape' && MODAL_STACK[MODAL_STACK.length - 1] === id) { e.stopImmediatePropagation(); closeRef.current() } }
    window.addEventListener('keydown', k); return () => { window.removeEventListener('keydown', k); MODAL_STACK.splice(MODAL_STACK.indexOf(id), 1) }
  }, [open])
  // one card: header (title + close) · body · footer actions — bottom sheet on phones, centered dialog on desktop
  return createPortal(
    <AnimatePresence>
      {open && (
        // the frame never takes clicks itself, so a closing dialog can never leave an invisible layer over the page
        <div className={`pointer-events-none fixed inset-0 z-[60] flex ${side ? 'justify-end' : 'items-end justify-center sm:items-center'}`}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} onClick={onClose} className={`pointer-events-auto absolute inset-0 ${side ? 'bg-black/50' : 'bg-black/60'}`} />
          <motion.div data-overlay role="dialog" aria-modal="true" aria-label={title}
            {...(side ? { initial: { x: '-100%' }, animate: { x: 0 }, exit: { pointerEvents: 'none', x: '-100%' }, transition: { duration: .24, ease: [.32, .72, 0, 1] }, style: { willChange: 'transform' } }
              : { initial: { y: 60, opacity: 0, scale: .97 }, animate: { y: 0, opacity: 1, scale: 1 }, exit: { pointerEvents: 'none', y: 60, opacity: 0, scale: .97 }, transition: { duration: .2, ease: [.32, .72, 0, 1] } })}
            className={side ? 'glass glass-drawer pointer-events-auto relative flex h-full w-full max-w-lg flex-col border-r border-line bg-surface shadow-2xl' : `glass pointer-events-auto relative flex max-h-[90vh] w-full max-w-xl flex-col rounded-t-3xl border border-line bg-surface shadow-2xl sm:m-3 sm:rounded-3xl ${visible ? '' : 'overflow-hidden'}`}>
            {!side && <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line sm:hidden" />}
            <div className={`flex items-center gap-3 border-b border-line px-5 ${side ? 'h-14' : 'py-3.5'}`}>
              <h3 className="flex-1 font-bold">{title}</h3>
              <button onClick={onClose} aria-label="بستن" className="grid h-8 w-8 place-items-center rounded-lg text-lg text-muted hover:bg-surface2 hover:text-ink"><CloseIcon /></button>
            </div>
            <div className={`min-h-0 ${bare ? '' : 'px-5 py-4 '}${side ? `flex flex-1 flex-col ${bare ? '' : '[&>*]:shrink-0 '}` : ''}${visible ? '' : 'scroll-y'}`}>{children}</div>
            {/* the header ✕ already closes: a footer only when there is a real action */}
            {!bare && (actions || closeText) && <div className="flex items-center gap-2 border-t border-line px-5 py-3.5">
              {actions || <motion.button whileTap={{ scale: .97 }} onClick={onClose} className={`h-11 flex-1 rounded-xl font-bold transition-colors ${primary ? 'bg-gradient-to-l from-brand-light to-brand-dark text-white shadow-glow' : 'border border-line bg-surface2/50 hover:border-brand/40'}`}>{closeText}</motion.button>}
            </div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}

function deepBook(sym) {
  let x = [...sym.s].reduce((a, c) => a * 17 + c.charCodeAt(0), 5) % 2147483647
  const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
  const tick = Math.max(1, Math.round(sym.p * 0.0006))
  let bp = sym.p, ap = sym.p + tick
  const bids = Array.from({ length: 14 }, () => { const row = { p: bp, q: Math.round(r() < .3 ? r() * 3e6 : r() * 6e5) + 1000, n: 1 + Math.floor(r() * 5) }; bp -= tick * (1 + Math.floor(r() * 4)); return row })
  const asks = Array.from({ length: 16 }, () => { const row = { p: ap, q: Math.round(r() < .3 ? r() * 3e6 : r() * 6e5) + 1000, n: 1 + Math.floor(r() * 5) }; ap += tick * (1 + Math.floor(r() * 5)); return row })
  return { bids, asks }
}

function FullBook({ sym, prev }) {
  const { bids, asks } = useMemo(() => deepBook(sym), [sym])
  const n = Math.max(bids.length, asks.length), mx = Math.max(...bids.map((b) => b.q), ...asks.map((a) => a.q))
  const pc = (p) => { const v = (p - prev) / prev * 100; return <div className={`text-[10px] ${v >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{v >= 0 ? '+' : '−'}{fa(Math.abs(v), 2)}٪</div> }
  const Vol = ({ q, buy }) => (
    <td className="px-1 py-1"><div className={`relative flex h-7 items-center ${buy ? 'justify-end' : 'justify-start'}`}>
      <motion.span initial={{ width: 0 }} animate={{ width: `${Math.max(3, q / mx * 100)}%` }} transition={{ duration: .5 }} className={`absolute inset-y-0 rounded-lg ${buy ? 'left-0 bg-up/20' : 'right-0 bg-down/20'}`} />
      <span className="relative px-1.5" dir="ltr">{fa(q)}</span></div></td>
  )
  const empty = <><td className="py-3 text-muted/50">۰</td><td className="text-muted/50">۰</td><td className="text-muted/50">۰</td></>
  return (
    <div className="overflow-x-auto">
      <table className="num w-full min-w-[460px] table-fixed text-center text-xs">
        <thead>
          <tr className="text-sm font-bold"><th colSpan={3} className="border-b-2 border-up pb-2 text-up">تقاضا</th><th colSpan={3} className="border-b-2 border-down pb-2 text-down">عرضه</th></tr>
          <tr className="text-muted">{['تعداد', 'حجم', 'قیمت', 'قیمت', 'حجم', 'تعداد'].map((h, i) => <th key={i} className={`py-2 font-normal ${i === 3 ? 'border-r border-line' : ''}`}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: n }, (_, i) => { const b = bids[i], a = asks[i]; return (
            <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .02 }} className="hover:bg-surface2/40">
              {b ? <><td>{fa(b.n)}</td>{Vol({ q: b.q, buy: true })}<td className="leading-tight"><b>{fa(b.p)}</b>{pc(b.p)}</td></> : empty}
              {a ? <><td className="border-r border-line leading-tight"><b>{fa(a.p)}</b>{pc(a.p)}</td>{Vol({ q: a.q })}<td>{fa(a.n)}</td></> : <><td className="border-r border-line py-3 text-muted/50">۰</td><td className="text-muted/50">۰</td><td className="text-muted/50">۰</td></>}
            </motion.tr>) })}
        </tbody>
      </table>
    </div>
  )
}

function DepthChart({ sym }) {
  const { bids, asks } = useMemo(() => deepBook(sym), [sym])
  const [hover, setHover] = useState(null)
  let cb = 0, ca = 0
  const B = bids.map((b) => ({ p: b.p, v: (cb += b.q) })), A = asks.map((a) => ({ p: a.p, v: (ca += a.q) }))
  const W = 520, H = 300, pl = 44, pr = 44, pt = 16, pb = 44
  // round y steps (1, 2, 2.5 or 5 × 10ⁿ) so the axis reads 2M, 4M, 6M… instead of uneven values
  const raw = Math.max(cb, ca) / 5, mag = 10 ** Math.floor(Math.log10(raw)), ystep = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= raw)
  const lo = B.at(-1).p, hi = A.at(-1).p, vmax = Math.ceil(Math.max(cb, ca) * 1.04 / ystep) * ystep
  const x = (p) => pl + (p - lo) / (hi - lo) * (W - pl - pr), y = (v) => pt + (1 - v / vmax) * (H - pt - pb)
  const mid = (bids[0].p + asks[0].p) / 2
  // step paths: bids accumulate leftwards from best bid, asks rightwards from best ask
  const step = (pts) => pts.map((q, i) => (i ? `L${x(q.p)},${y(pts[i - 1].v)} L${x(q.p)},${y(q.v)}` : `M${x(q.p)},${y(0)} L${x(q.p)},${y(q.v)}`)).join(' ')
  const bPath = step(B), aPath = step(A)
  const yt = Array.from({ length: Math.round(vmax / ystep) }, (_, i) => ystep * (i + 1))
  const xt = Array.from({ length: 7 }, (_, i) => lo + (hi - lo) * i / 6)
  const vfmt = (v) => fa(+(v / 1e6).toFixed(2)) + ' M'
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W
    const price = lo + (px - pl) / (W - pl - pr) * (hi - lo)
    const side = price <= mid ? B.filter((q) => q.p >= price).at(-1) : A.filter((q) => q.p <= price).at(-1)
    setHover(side ? { ...side, buy: price <= mid } : null)
  }
  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="dg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="rgb(var(--up))" stopOpacity=".45" /><stop offset="1" stopColor="rgb(var(--up))" stopOpacity=".03" /></linearGradient>
          <linearGradient id="dr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="rgb(var(--down))" stopOpacity=".45" /><stop offset="1" stopColor="rgb(var(--down))" stopOpacity=".03" /></linearGradient>
        </defs>
        {yt.map((v) => <g key={v}><line x1={pl} x2={W - pr} y1={y(v)} y2={y(v)} stroke="rgb(var(--line))" strokeDasharray="3 4" />
          <text x={pl - 6} y={y(v) + 4} fontSize="10" textAnchor="end" fill="rgb(var(--muted))">{vfmt(v)}</text><text x={W - pr + 6} y={y(v) + 4} fontSize="10" fill="rgb(var(--muted))">{vfmt(v)}</text></g>)}
        {xt.map((p) => <g key={p}><line x1={x(p)} x2={x(p)} y1={pt} y2={H - pb} stroke="rgb(var(--line))" strokeDasharray="3 4" />
          <text x={x(p)} y={H - pb + 16} fontSize="10" textAnchor="end" fill="rgb(var(--muted))" transform={`rotate(-40 ${x(p)} ${H - pb + 16})`}>{fa(p)}</text></g>)}
        <line x1={pl} x2={pl} y1={pt} y2={H - pb} stroke="rgb(var(--muted))" /><line x1={W - pr} x2={W - pr} y1={pt} y2={H - pb} stroke="rgb(var(--muted))" /><line x1={pl} x2={W - pr} y1={H - pb} y2={H - pb} stroke="rgb(var(--muted))" />
        <motion.path d={`${bPath} L${x(B.at(-1).p)},${y(0)} Z`} fill="url(#dg)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .6 }} />
        <motion.path d={bPath} fill="none" stroke="rgb(var(--up))" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .9 }} />
        <motion.path d={`${aPath} L${x(A.at(-1).p)},${y(0)} Z`} fill="url(#dr)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .6 }} />
        <motion.path d={aPath} fill="none" stroke="rgb(var(--down))" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .9 }} />
        <line x1={x(mid)} x2={x(mid)} y1={pt} y2={H - pb} stroke="rgb(var(--muted))" strokeWidth="1.5" strokeDasharray="8 6" />
        <text x={x(mid) + 5} y={pt + 12} fontSize="11" fill="rgb(var(--muted))">{fa(Math.round(mid))}</text>
        {hover && <g pointerEvents="none">
          <circle cx={x(hover.p)} cy={y(hover.v)} r="5" fill={hover.buy ? 'rgb(var(--up))' : 'rgb(var(--down))'} stroke="rgb(var(--surface))" strokeWidth="2" />
          <rect x={Math.min(W - pr - 120, Math.max(pl, x(hover.p) - 60))} y={Math.max(pt, y(hover.v) - 46)} width="120" height="36" rx="8" fill="rgb(var(--surface2))" stroke="rgb(var(--line))" />
          <text x={Math.min(W - pr - 60, Math.max(pl + 60, x(hover.p)))} y={Math.max(pt, y(hover.v) - 46) + 15} fontSize="11" textAnchor="middle" fill="rgb(var(--ink))">{fa(hover.p)}</text>
          <text x={Math.min(W - pr - 60, Math.max(pl + 60, x(hover.p)))} y={Math.max(pt, y(hover.v) - 46) + 29} fontSize="10" textAnchor="middle" fill={hover.buy ? 'rgb(var(--up))' : 'rgb(var(--down))'}>{(hover.buy ? 'تقاضا ' : 'عرضه ') + vfmt(hover.v)}</text>
        </g>}
      </svg>
      <div className="mt-1 flex justify-center gap-5 text-xs text-muted" dir="rtl">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-up" />تقاضای تجمعی</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-down" />عرضه تجمعی</span>
      </div>
      <DepthSummary bids={bids} asks={asks} cb={cb} ca={ca} />
    </div>
  )
}

// numbers under the depth chart: buy/sell balance, best prices and spread, and the biggest order walls
function DepthSummary({ bids, asks, cb, ca }) {
  const bp = cb / (cb + ca) * 100, spread = asks[0].p - bids[0].p
  const walls = (rows) => [...rows].sort((a, b) => b.q - a.q).slice(0, 3)
  const vf = (v) => fa(v / 1e6, 2) + ' M'
  const Stat = ({ t, v, c = '' }) => <div className="rounded-xl bg-surface2/40 px-3 py-2.5"><div className="text-[11px] text-muted">{t}</div><b className={`num mt-0.5 block text-sm ${c}`}>{v}</b></div>
  return (
    <div className="mt-5 space-y-4" dir="rtl">
      <div>
        <div className="mb-1.5 flex justify-between text-xs"><span className="text-up">تقاضا {fa(bp, 1)}٪</span><span className="text-muted">توازن عرضه و تقاضا</span><span className="text-down">عرضه {fa(100 - bp, 1)}٪</span></div>
        <div className="flex h-2 overflow-hidden rounded-full bg-surface2"><i className="bg-up" style={{ width: bp + '%' }} /><i className="flex-1 bg-down" /></div>
        <div className="num mt-1.5 flex justify-between text-[11px] text-muted"><span>{vf(cb)}</span><span>{vf(ca)}</span></div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat t="بهترین تقاضا" v={fa(bids[0].p)} c="text-up" />
        <Stat t="بهترین عرضه" v={fa(asks[0].p)} c="text-down" />
        <Stat t="اسپرد" v={`${fa(spread)} (${fa(spread / bids[0].p * 100, 2)}٪)`} />
      </div>
      <div>
        <div className="mb-2 text-xs font-bold">بزرگ‌ترین سفارش‌ها</div>
        <div className="grid grid-cols-2 gap-2">
          {[[bids, 'تقاضا', 'text-up', 'bg-up'], [asks, 'عرضه', 'text-down', 'bg-down']].map(([rows, t, c, bg]) => (
            <div key={t} className="overflow-hidden rounded-xl border border-line">
              <div className={`border-b border-line px-3 py-1.5 text-[11px] font-bold ${c}`}>{t}</div>
              {walls(rows).map((r) => (
                <div key={r.p} className="num relative flex justify-between px-3 py-1.5 text-xs">
                  <i className={`absolute inset-y-0 right-0 opacity-10 ${bg}`} style={{ width: r.q / walls(rows)[0].q * 100 + '%' }} />
                  <span className="relative">{fa(r.p)}</span><span className="relative text-muted">{vf(r.q)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- سهامداران عمده ---------- */
const HOLDER_NAMES = ['صندوق س. بازارگردانی امید لوتوس پارسیان', 'سبد-شرکت سرمایه‌گذاری PRX', 'صندوق س. در اوراق بهادار با درآمد ثابت تصمیم', 'شخص حقیقی', 'شرکت سرمایه‌گذاری گروه صنایع بهشهر ایران-سهامی', 'صندوق بازنشستگی کشوری', 'شرکت سرمایه‌گذاری تأمین اجتماعی']
const OTHER_CO = ['فملی', 'شپنا', 'وبملت', 'خودرو', 'کگل', 'فارس', 'شستا', 'رمپنا']
function holdersData(sym) {
  let x = [...sym.s].reduce((a, c) => a * 23 + c.charCodeAt(0), 7) % 2147483647
  const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
  const shares = (2 + r() * 8) * 1e9
  const list = HOLDER_NAMES.slice(0, 5).map((n, i) => { const p = +(Math.max(.5, (6 - i * 1.1) * (.6 + r() * .8))).toFixed(3); return { n, p, v: shares * p / 100, d: Math.round((r() - .5) * 6e6),
    others: OTHER_CO.filter((c) => c !== sym.s).filter(() => r() > .55).slice(0, 4).map((c) => ({ c, p: +(r() * 5 + .2).toFixed(2) })) } })
  const sum = list.reduce((a, h) => a + h.p, 0)
  return { list, sum, float: 100 - sum }
}
const bigN = (n) => n >= 1e9 ? fa(n / 1e9, 1) + ' B' : n >= 1e6 ? fa(n / 1e6, 1) + ' M' : fa(Math.round(n))

const PORTFOLIO_POOL = [
  ['هامون', 'صندوق سرمایه‌گذاری قابل معامله'], ['تاپیکو', 'رایانه و فعالیت‌های وابسته به آن'], ['رتاپ', 'رایانه و فعالیت‌های وابسته به آن'], ['وبملت', 'بانک‌ها و موسسات اعتباری'],
  ['ونوین', 'بانک‌ها و موسسات اعتباری'], ['وپارس', 'بانک‌ها و موسسات اعتباری'], ['شوینده', 'محصولات شیمیایی'], ['غچین', 'محصولات غذایی و آشامیدنی'], ['قنیشا', 'قند و شکر'],
  ['شستا', 'سرمایه‌گذاری‌ها'], ['فولاد', 'فلزات اساسی'], ['فملی', 'فلزات اساسی'], ['کگل', 'استخراج کانه‌های فلزی'], ['شپنا', 'فراورده‌های نفتی'], ['هوشمند', 'صندوق سرمایه‌گذاری قابل معامله'], ['عرش', 'صندوق سرمایه‌گذاری قابل معامله'],
]
function holderPortfolio(h, sym) {
  if (h.n === 'شخص حقیقی') return []
  let x = [...h.n].reduce((a, c) => a * 29 + c.charCodeAt(0), 11) % 2147483647
  const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
  const picks = PORTFOLIO_POOL.filter(([c]) => c !== sym.s).filter(() => r() > .55).slice(0, 2 + Math.floor(r() * 8))
  return [{ c: sym.s, ind: sym.ind, v: h.v * sym.p, q: h.v, p: h.p }, ...picks.map(([c, ind]) => { const q = (1 + r() * 200) * 1e6; return { c, ind, q, v: q * (800 + r() * 20000), p: +(1 + r() * 4).toFixed(3) } })].sort((a, b) => b.v - a.v)
}

// donut + linked legend: hovering a row highlights its slice (and vice versa); "سایر" expands to its parts
function IndustryPie({ rows }) {
  const total = rows.reduce((a, r) => a + r.v, 0)
  const by = Object.entries(rows.reduce((m, r) => ((m[r.ind] = (m[r.ind] || 0) + r.v), m), {})).map(([k, v]) => ({ k, v, pct: v / total * 100 })).sort((a, b) => b.pct - a.pct)
  const main = by.filter((x) => x.pct >= 10), rest = by.filter((x) => x.pct < 10)
  const slices = rest.length ? [...main, { k: 'سایر', v: rest.reduce((a, x) => a + x.v, 0), pct: rest.reduce((a, x) => a + x.pct, 0) }] : main
  const PAL = ['#2E62FF', '#14B8A6', '#F59E0B', '#A855F7', '#EC4899', '#22C55E']
  const color = (sl, i) => (sl.k === 'سایر' ? '#94A3B8' : PAL[i % PAL.length])
  const [hot, setHot] = useState(null), [openRest, setOpenRest] = useState(false)
  const R = 60, r0 = 40, C = 70
  let ang = -Math.PI / 2
  const arcs = slices.map((sl) => { const a0 = ang, a1 = (ang += sl.pct / 100 * Math.PI * 2); return [a0, a1] })
  const pt = (a, rr) => `${C + rr * Math.cos(a)},${C + rr * Math.sin(a)}`
  const arc = ([a0, a1], grow) => {
    const R2 = R + grow, big = a1 - a0 > Math.PI ? 1 : 0
    if (a1 - a0 >= Math.PI * 2 - 1e-6) return `M${C - R2},${C} a${R2},${R2} 0 1,0 ${R2 * 2},0 a${R2},${R2} 0 1,0 ${-R2 * 2},0 M${C - r0},${C} a${r0},${r0} 0 1,1 ${r0 * 2},0 a${r0},${r0} 0 1,1 ${-r0 * 2},0`
    return `M${pt(a0, R2)} A${R2},${R2} 0 ${big} 1 ${pt(a1, R2)} L${pt(a1, r0)} A${r0},${r0} 0 ${big} 0 ${pt(a0, r0)} Z`
  }
  const cur = hot != null ? slices[hot] : null
  return (
    <div className="mt-4 rounded-2xl border border-line bg-surface2/25 dark:bg-card p-4">
      <div className="mb-3 text-xs font-semibold text-muted">ترکیب صنایع پرتفوی</div>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 140 140" className="h-36 w-36 shrink-0">
          {slices.map((sl, i) => (
            <motion.path key={sl.k} d={arc(arcs[i], hot === i ? 5 : 0)} fill={color(sl, i)} fillRule="evenodd" stroke="rgb(var(--surface))" strokeWidth="1.5"
              opacity={hot == null || hot === i ? 1 : .35} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}
              initial={{ opacity: 0 }} animate={{ opacity: hot == null || hot === i ? 1 : .35 }} transition={{ duration: .25, delay: hot == null ? i * .06 : 0 }} className="cursor-pointer" />
          ))}
          <text x="70" y="66" textAnchor="middle" fontSize="15" fontWeight="800" fill="rgb(var(--ink))">{cur ? fa(cur.pct, 1) + '٪' : fa(slices.length)}</text>
          <text x="70" y="84" textAnchor="middle" fontSize="9" fill="rgb(var(--muted))">{cur ? (cur.k.length > 14 ? cur.k.slice(0, 13) + '…' : cur.k) : 'صنعت'}</text>
        </svg>
        <div className="min-w-0 flex-1 space-y-1">
          {slices.map((sl, i) => (
            <div key={sl.k}>
              <button onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} onClick={() => sl.k === 'سایر' && setOpenRest(!openRest)}
                className={`w-full rounded-lg px-2 py-1.5 text-right text-xs transition-colors ${hot === i ? 'bg-surface2' : ''} ${sl.k === 'سایر' ? 'cursor-pointer' : 'cursor-default'}`}>
                <div className="flex items-center gap-2">
                  <i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: color(sl, i) }} />
                  <span className="min-w-0 flex-1 leading-5">{sl.k}{sl.k === 'سایر' && <span className="text-muted"> ({fa(rest.length)} صنعت) {openRest ? '▴' : '▾'}</span>}</span>
                  <b className="num w-12 shrink-0 text-left tabular-nums">{fa(sl.pct, 1)}٪</b>
                </div>
                <div className="mr-4.5 mt-1 h-1 overflow-hidden rounded-full bg-surface2"><motion.div initial={{ width: 0 }} animate={{ width: `${sl.pct}%` }} transition={{ duration: .6, delay: i * .05 }} className="h-full rounded-full" style={{ background: color(sl, i) }} /></div>
              </button>
              <AnimatePresence initial={false}>{sl.k === 'سایر' && openRest && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ pointerEvents: 'none', height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mr-6 space-y-1 border-r border-line py-1 pl-2 pr-3 text-[11px]">
                    {rest.map((x) => <div key={x.k} className="num flex items-center gap-2"><span className="min-w-0 flex-1 text-muted">{x.k}</span><span className="w-12 shrink-0 text-left tabular-nums">{fa(x.pct, 1)}٪</span></div>)}
                  </div>
                </motion.div>
              )}</AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function HolderPage({ h, sym, hist, setHist, openSym }) {
  const rows = useMemo(() => holderPortfolio(h, sym), [h, sym])
  const total = rows.reduce((a, r) => a + r.v, 0)
  const [prows, pst, ptog] = useSort(rows, { c: (r) => r.c, p: (r) => r.p, v: (r) => r.v, q: (r) => r.q })
  // ownership changes: old/new holding, delta, and a badge for full exit / new entry
  const trades = useMemo(() => {
    if (!rows.length) return []
    let x = [...h.n].reduce((a, c) => a * 7 + c.charCodeAt(0), 3) % 2147483647
    const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
    const pool = [...rows.map((q) => q.c), 'فیرا', 'ذرت', 'نورا', 'رز', 'وهنر']
    return Array.from({ length: 8 }, (_, i) => {
      const c = pool[Math.floor(r() * pool.length)], kind = r()
      const oldP = kind < .3 ? 0 : +(r() * 6 + .5).toFixed(3)
      const newP = kind > .7 ? 0 : kind < .3 ? +(r() * 3 + .5).toFixed(3) : +Math.max(0, oldP + (r() - .5) * 1.5).toFixed(3)
      const per = (40 + r() * 60) * 1e6
      return { c, oldP, newP, dP: newP - oldP, oldV: oldP * per, newV: newP * per, d: `۱۴۰۵/۰۸/${fa(27 - i * 2).padStart(2, '۰')}`,
        tag: newP === 0 ? 'خروج کامل' : oldP === 0 ? 'ورود جدید' : null }
    })
  }, [rows, h])
  return (
    <div className="flex h-full flex-col">
      <AnimatePresence initial={false}>{!hist && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ pointerEvents: 'none', height: 0, opacity: 0 }} transition={{ duration: .2 }} className="shrink-0 overflow-hidden">
      <div className="border-b border-line bg-surface2/40 px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <b className="text-sm leading-6">{h.n}</b>
          {<button onClick={() => setHist(true)} className="btn btn-on shrink-0">سابقه معاملات <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 6-6 6 6 6" /></svg></button>}
        </div>
        <div className="num mt-1 flex items-center gap-2 text-xs text-muted">تعداد شرکت: <b className="text-ink">{fa(rows.length)}</b><i className="h-3 w-px bg-line" />ارزش کل سرمایه در سهام: <b className="text-ink" dir="ltr">{bigN(total).replace('B', 'B').replace(/^(.*)$/, (m) => total >= 1e12 ? fa(total / 1e12, 1) + ' T' : m)}</b></div>
      </div>
        </motion.div>
      )}</AnimatePresence>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={hist ? 'h' : 'p'} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .18 }} className="scroll-y min-h-0 flex-1 p-4">
          {hist ? (
            <div className="space-y-2">
              {trades.length ? trades.map((t, i) => <TradeCard key={i} i={i} t={t} title={t.c} onClick={() => openSym(t.c)} />) : <Empty text="معامله‌ای برای این سهامدار ثبت نشده است." />}
            </div>
          ) : (
            <>
              {rows.length ? (
                <div>
                  {/* one flat list: hairline dividers instead of a box per row; ownership shown as a bar */}
                  <div className="overflow-hidden rounded-2xl border border-line">
                    <div className="grid grid-cols-[1fr_78px_70px] gap-2 bg-surface2/50 px-4 py-2 text-[11px] text-muted">
                      <span className="flex justify-between gap-2"><span><SortHead label="نماد" k="c" s={pst} toggle={ptog} align="start" /></span><span><SortHead label="درصد مالکیت" k="p" s={pst} toggle={ptog} align="end" /></span></span>
                      <SortHead label="ارزش" k="v" s={pst} toggle={ptog} align="end" /><SortHead label="حجم" k="q" s={pst} toggle={ptog} align="end" />
                    </div>
                    {prows.map((r, i) => {
                      const maxP = Math.max(...rows.map((x) => x.p))
                      return (
                        <motion.div key={r.c} role="button" tabIndex={0} onClick={() => openSym(r.c)} onKeyDown={(e) => e.key === 'Enter' && openSym(r.c)}
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .03 }}
                          className="num group grid cursor-pointer grid-cols-[1fr_78px_70px] items-center gap-2 border-t border-line/60 px-4 py-3 text-xs transition-colors hover:bg-brand/5">
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <b className="text-sm text-ink group-hover:text-brand-light">{r.c}</b>
                              <span className="text-muted" dir="ltr">{fa(r.p, 3)}٪</span>
                            </div>
                            <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-surface2"><motion.div initial={{ width: 0 }} animate={{ width: `${r.p / maxP * 100}%` }} transition={{ duration: .5, delay: i * .03 }} className="h-full rounded-full bg-muted/50 group-hover:bg-brand" /></div>
                          </div>
                          <span className="text-left font-semibold" dir="ltr">{r.v >= 1e12 ? fa(r.v / 1e12, 1) + ' T' : bigN(r.v)}</span>
                          <span className="text-left text-muted" dir="ltr">{bigN(r.q)}</span>
                        </motion.div>
                      )
                    })}
                  </div>
                  <IndustryPie rows={rows} />
                </div>
              ) : <Empty text="این سهامدار مالکیت عمده دیگری در بازار ندارد." />}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
const Empty = ({ text }) => <EmptyState icon="list" t={text} />

function Holders({ sym, close, openSym }) {
  const { list, sum, float } = useMemo(() => holdersData(sym), [sym])
  const [sel, setSel] = useState(null)
  const [hist, setHist] = useState(false)
  const [hlist, hst, htog] = useSort(list, { n: (h) => h.n, v: (h) => h.v, p: (h) => h.p })
  const back = () => (hist ? setHist(false) : setSel(null))
  const title = sel == null ? `سهامداران عمده ${sym.s}` : hist ? `سابقه معاملات ${list[sel].n}` : 'سهامدار عمده'
  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* app bar: back arrow appears on inner pages, title follows the current page */}
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3">
        <AnimatePresence initial={false}>{sel != null && (
          <motion.button key="back" onClick={back} title="بازگشت" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 36 }} exit={{ pointerEvents: 'none', opacity: 0, width: 0 }} className="grid h-9 shrink-0 place-items-center overflow-hidden rounded-xl text-ink hover:bg-surface2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </motion.button>
        )}</AnimatePresence>
        <AnimatePresence mode="wait" initial={false}>
          <motion.b key={title} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ pointerEvents: 'none', opacity: 0, x: 12 }} transition={{ duration: .15 }} className="min-w-0 flex-1"><Marquee>{title}</Marquee></motion.b>
        </AnimatePresence>
        <HoldersHelp />
        <button onClick={close} title="بستن" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2"><CloseIcon /></button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {sel != null ? (
          <motion.div key="page" className="min-h-0 flex-1" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ pointerEvents: 'none', x: -40, opacity: 0 }} transition={{ duration: .22 }}>
            <HolderPage h={list[sel]} sym={sym} hist={hist} setHist={setHist} openSym={openSym} />
          </motion.div>
        ) : (
          <motion.div key="list" className="flex min-h-0 flex-1 flex-col" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ pointerEvents: 'none', x: 40, opacity: 0 }} transition={{ duration: .22 }}>
            <div className="num flex items-center justify-between border-b border-line bg-surface2/40 px-4 py-3 text-xs">
              <span className="text-muted">مجموع سهم سهامداران عمده: <b className="text-ink">{fa(sum, 2)}٪</b></span>
              <span className="text-muted">سهام شناور: <b className="text-ink">{fa(float, 2)}٪</b></span>
            </div>
            <div className="scroll-y min-h-0 flex-1 p-4">
              <div className="mb-2 grid grid-cols-[1fr_80px_64px] px-3 text-[11px] text-muted"><SortHead label="نام سهامدار" k="n" s={hst} toggle={htog} align="start" /><SortHead label="حجم" k="v" s={hst} toggle={htog} /><SortHead label="درصد" k="p" s={hst} toggle={htog} align="end" /></div>
              <div className="space-y-2">
                {hlist.map((h, i) => (
                  <motion.button key={h.n} onClick={() => { setHist(false); setSel(list.indexOf(h)) }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} whileTap={{ scale: .98 }}
                    className="group grid w-full grid-cols-[1fr_80px_64px] items-center gap-2 rounded-2xl border border-line bg-surface2/25 dark:bg-card px-3 py-3 text-right text-sm transition-colors hover:border-brand/40">
                    <span className="min-w-0 font-medium text-ink transition-colors group-hover:text-brand-light"><Marquee>{h.n}</Marquee></span>
                    <span className="num text-center text-xs" dir="ltr">{bigN(h.v)}</span>
                    <span className="num text-left text-xs font-bold" dir="ltr">{fa(h.p, 3)}٪</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const HOLDERS_HELP = [
    ['این بخش چه اطلاعاتی را در اختیار ما می‌گذارد؟', 'در این صفحه لیست تمامی سهامداران عمده حقیقی و حقوقی نماد نمایش داده می‌شود. در کنار نام هر سهامدار عمده، تعداد و درصد سهام وی نسبت به تعداد و درصد کل سهام آن نماد نوشته شده است. همچنین مجموع سهام سهامداران عمده و سهام شناور (درصد سهامی که در اختیار معامله‌گران خرد است) قابل مشاهده است. درصد سهام شناور در این صفحه ممکن است با اطلاعات اعلام‌شده از طرف سازمان بورس متفاوت باشد؛ چرا که محاسبات این صفحه دقیق‌تر و به‌روزتر است.'],
    ['این بخش شامل چه امکاناتی می‌باشد؟', 'سهامداران عمده ممکن است در سایر شرکت‌ها نیز سهامدار باشند؛ با انتخاب هرکدام از این سهامداران عمده، می‌توانید سایر مالکیت‌های این سهامدار را نیز مشاهده کنید.'],
]
const HISTORY_HELP = [
  ['چرا سهامداران عمده اقدام به خرید و فروش سهام می‌کنند؟', 'انگیزه سهامداران عمده از خرید و فروش سهام شامل مواردی همچون داشتن حق رأی در تصمیم‌گیری‌های شرکت و افزایش قدرت مالکیت، ایجاد تعادل بین عرضه و تقاضا، حمایت از سهم، کسب سود و ... می‌باشد.'],
  ['انگیزه اصلی معاملات سهامداران عمده را چگونه تشخیص دهیم؟', 'با بررسی روند معاملات هر سهامدار عمده بر روی نمودار می‌توانید به اهداف وی پی ببرید. اگر سهامدار عمده در قله اقدام به فروش و در کف اقدام به خرید نماید هدف وی کسب سود است، لذا بهتر است رفتار آن سهامدار عمده را زیر نظر گرفته و مطابق با آن اقدام به معامله کنیم.'],
  ['این بخش شامل چه امکاناتی می‌باشد؟', 'برای حذف معاملات کم‌ارزش با حجم پایین می‌توانید از تنظیمات فیلتر استفاده کنید. همچنین در صورتی که قصد بررسی تحرکات سهامدار خاصی را داشته باشید می‌توانید از این گزینه استفاده کنید.\nنمایش نمودار این امکان را در اختیار ما قرار می‌دهد تا واکنش قیمت سهام به رفتار سهامدار عمده را شناسایی کنیم. در صورتی که روند ثابتی مشاهده شد می‌توان از آن برای نوسان‌گیری بهره برد.\nاین نکته را در نظر داشته باشید که اگر لیست سابقه سهامداران نماد را فیلتربندی کنید، نمودار نیز بر اساس پارامترهای فیلتر شما تنظیم می‌شود.'],
]
function HoldersHelp({ items = HOLDERS_HELP }) {
  const [open, setOpen] = useState(false), [acc, setAcc] = useState(0)
  return (
    <>
      <button onClick={() => setOpen(true)} title="راهنما" aria-label="راهنما" className="btn-icon"><InfoSquare set="light" size={18} primaryColor="currentColor" /></button>
      <Modal side open={open} title="راهنما" onClose={() => setOpen(false)} closeText="متوجه شدم" primary>
        <div className="space-y-2">
          {items.map(([q, a], i) => (
            <div key={q} className={`overflow-hidden rounded-2xl border ${acc === i ? 'border-brand/40' : 'border-line'}`}>
              <button onClick={() => setAcc(acc === i ? null : i)} className="flex w-full items-center justify-between px-4 py-3 text-right text-sm font-semibold">
                {q}<motion.svg animate={{ rotate: acc === i ? 180 : 0 }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></motion.svg>
              </button>
              <AnimatePresence initial={false}>{acc === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ pointerEvents: 'none', height: 0, opacity: 0 }} className="whitespace-pre-line px-4 pb-3 text-sm leading-7 text-muted">{a}</motion.p>
              )}</AnimatePresence>
            </div>
          ))}
        </div>
      </Modal>
    </>
  )
}

// one ownership change: old volume → traded volume → new volume, with exit/entry badge
function TradeCard({ t, title, onClick, i = 0 }) {
  const up = t.dP >= 0, col = up ? 'text-up' : 'text-down'
  return (
                  <motion.div role="button" tabIndex={0} onClick={onClick} onKeyDown={(e) => e.key === 'Enter' && onClick?.()} whileTap={{ scale: .98 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} className="group num cursor-pointer space-y-3 rounded-2xl border border-line bg-surface2/25 dark:bg-card p-4 text-xs transition-colors hover:border-brand/50">
                    <div className="flex items-center justify-between gap-3">
                      <b className="min-w-0 text-sm text-ink transition-colors group-hover:text-brand-light"><Marquee>{title}</Marquee></b>
                      <span className="flex items-center gap-2">
                        {t.tag && <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${t.tag === 'خروج کامل' ? 'bg-down/15 text-down' : 'bg-up/15 text-up'}`}>{t.tag}</span>}
                        <span className="text-muted">{t.d}</span>
                      </span>
                    </div>
                    {/* before → change → after: each value sits under its own label */}
                    <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-2 text-center">
                      <div className="rounded-xl bg-surface2/50 px-2 py-2.5">
                        <div className="text-[10px] text-muted">حجم قدیم</div>
                        <b className="mt-0.5 block text-[13px]" dir="ltr">{bigN(t.oldV)}</b>
                        <div className="text-[10px] text-muted" dir="ltr">{fa(t.oldP, 3)}٪</div>
                      </div>
                      <span className="self-center text-muted">←</span>
                      <div className={`rounded-xl px-2 py-2.5 ${up ? 'bg-up/10' : 'bg-down/10'}`}>
                        <div className="text-[10px] text-muted">{up ? 'حجم خرید' : 'حجم فروش'}</div>
                        <b className={`mt-0.5 block text-[13px] ${col}`} dir="ltr">{up ? '+' : '−'}{bigN(Math.abs(t.newV - t.oldV))}</b>
                        <div className={`text-[10px] ${col}`} dir="ltr">{up ? '+' : '−'}{fa(Math.abs(t.dP), 3)}٪</div>
                      </div>
                      <span className="self-center text-muted">←</span>
                      <div className="rounded-xl bg-surface2/50 px-2 py-2.5">
                        <div className="text-[10px] text-muted">حجم جدید</div>
                        <b className="mt-0.5 block text-[13px]" dir="ltr">{bigN(t.newV)}</b>
                        <div className="text-[10px] text-muted" dir="ltr">{fa(t.newP, 3)}٪</div>
                      </div>
                    </div>
                  </motion.div>
  )
}

/* ---------- سابقه سهامداران عمده نماد ---------- */
function historyData(sym) {
  let x = [...sym.s].reduce((a, c) => a * 41 + c.charCodeAt(0), 13) % 2147483647
  const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
  const names = HOLDER_NAMES
  return Array.from({ length: 14 }, (_, i) => {
    const kind = r(), oldP = kind < .2 ? 0 : +(r() * 40 + .5).toFixed(3)
    const newP = kind > .82 ? 0 : kind < .2 ? +(r() * 3 + .3).toFixed(3) : +Math.max(.01, oldP + (r() - .5) * 2.5).toFixed(3)
    const per = 5e7
    return { name: names[Math.floor(r() * names.length)], oldP, newP, dP: newP - oldP, oldV: oldP * per, newV: newP * per, day: i * 2 + Math.floor(r() * 2),
      d: `۱۴۰۵/۰۸/${fa(Math.max(1, 27 - i * 2)).padStart(2, '۰')}`, tag: newP === 0 ? 'خروج کامل' : oldP === 0 ? 'ورود جدید' : null }
  })
}

function HolderHistory({ sym, close, openSym }) {
  const all = useMemo(() => historyData(sym), [sym])
  const holders = useMemo(() => holdersData(sym).list, [sym])
  const [view, setView] = useState('list')          // 'list' | 'chart' | 'holder'
  const [from, setFrom] = useState('list')          // where the holder page was opened from
  const [holder, setHolder] = useState(null), [hist, setHist] = useState(false)
  const [ctype, setCtype] = useState('line')
  const [sheet, setSheet] = useState(false)
  const [f, setF] = useState({ name: 'all', pct: 'all', type: 'all' })
  const [draft, setDraft] = useState(f)
  const maxAbs = Math.max(...all.map((t) => Math.abs(t.dP)))
  const steps = [1, .66, .5, .33, 0].map((k) => +(maxAbs * k).toFixed(2))
  const list = all.filter((t) => (f.name === 'all' || t.name === f.name) && (f.pct === 'all' || Math.abs(t.dP) >= +f.pct) &&
    (f.type === 'all' || (f.type === 'chg' ? !t.tag : t.tag === f.type)))
  const active = Object.values(f).filter((v) => v !== 'all').length
  const openHolder = (name) => {
    const h = holders.find((x) => x.n === name) || (() => {
      let x = [...name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647
      const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646
      return { n: name, p: +(r() * 4 + .3).toFixed(2), v: (r() * 9 + 1) * 1e8, d: 0,
        others: OTHER_CO.filter((c) => c !== sym.s).filter(() => r() > .5).slice(0, 4).map((c) => ({ c, p: +(r() * 5 + .2).toFixed(2) })) }
    })()
    setHolder(h); setHist(false); setFrom(view); setView('holder')
  }
  const back = () => (view === 'holder' ? (hist ? setHist(false) : setView(from)) : setView('list'))
  const title = view === 'chart' ? `نمودار سابقه سهامداران ${sym.s}` : view === 'holder' ? (hist ? `سابقه معاملات ${holder.n}` : 'سهامدار عمده') : `سابقه سهامداران ${sym.s}`
  const filterBtn = (compact) => (
    <button onClick={() => { setDraft(f); setSheet(true) }} title="تنظیمات فیلتر" className={compact ? `btn-icon relative ${active ? '!border-brand/60 !text-brand-light' : ''}` : `btn ${active ? 'btn-on' : ''}`}>
      <svg strokeLinejoin="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>
      {!compact && (active ? `فیلتر شده (${fa(active)} مورد)` : 'تنظیمات فیلتر')}
      {compact && active > 0 && <i className="num absolute -left-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-brand text-[10px] not-italic text-white">{fa(active)}</i>}
    </button>
  )
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3">
        <AnimatePresence initial={false}>{view !== 'list' && (
          <motion.button key="back" onClick={back} title="بازگشت" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 36 }} exit={{ pointerEvents: 'none', opacity: 0, width: 0 }} className="grid h-9 shrink-0 place-items-center overflow-hidden rounded-xl hover:bg-surface2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </motion.button>
        )}</AnimatePresence>
        <b className="min-w-0 flex-1"><Marquee>{title}</Marquee></b>
        <HoldersHelp items={view === 'holder' ? HOLDERS_HELP : HISTORY_HELP} />
        <button onClick={close} title="بستن" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface2"><CloseIcon /></button>
      </div>
      {view === 'list' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          {filterBtn(false)}
          <button onClick={() => setView('chart')} className="btn btn-on">نمایش سابقه روی نمودار <svg strokeLinejoin="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 6-6 6 6 6" /></svg></button>
        </div>
      )}
      <AnimatePresence initial={false}>
        <motion.div key={view} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .18 }} className={`min-h-0 flex-1 ${view === 'list' ? 'scroll-y p-4' : ''}`}>
          {view === 'chart' && <HistoryChart sym={sym} trades={list} type={ctype} setType={setCtype} filter={filterBtn(false)} onPick={openHolder} />}
          {view === 'holder' && <HolderPage h={holder} sym={sym} hist={hist} setHist={setHist} openSym={openSym} />}
          {view === 'list' && (list.length
            ? <div className="space-y-3">{list.map((t, i) => <TradeCard key={i} i={i} t={t} title={t.name} onClick={() => openHolder(t.name)} />)}</div>
            : <Empty text="با این فیلترها معامله‌ای پیدا نشد." />)}
        </motion.div>
      </AnimatePresence>
      <Modal side open={sheet} visible title="فیلتر سهامداران عمده" onClose={() => setSheet(false)}
        actions={<>
          <button onClick={() => setDraft({ name: 'all', pct: 'all', type: 'all' })} disabled={!Object.values(draft).some((v) => v !== 'all')} className="h-11 rounded-xl border border-line px-5 text-sm font-semibold text-muted transition-colors hover:text-ink disabled:opacity-40">پاک کردن</button>
          <motion.button whileTap={{ scale: .97 }} onClick={() => { setF(draft); setSheet(false) }} className="h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-glow">اعمال فیلتر</motion.button>
        </>}>
        <div className="space-y-4 text-sm">
          {[['name', 'نام سهامدار', [['all', 'همه سهامداران'], ...[...new Set(all.map((t) => t.name))].map((n) => [n, n])]],
            ['pct', 'درصد معامله', [['all', 'همه'], ...steps.map((v) => [String(v), `بزرگتر از ${fa(v, 2)}٪`])]],
            ['type', 'نوع تغییر', [['all', 'همه'], ['ورود جدید', 'ورود جدید'], ['خروج کامل', 'خروج کامل'], ['chg', 'افزایش یا کاهش درصد']]]].map(([k, label, opts], i) => (
            <label key={k} className="block" style={{ position: 'relative', zIndex: 3 - i }}>
              <span className="mb-1.5 block text-xs font-semibold text-muted">{label}</span>
              <div><Dropdown full value={draft[k]} options={opts} onChange={(v) => setDraft({ ...draft, [k]: v })} /></div>
            </label>
          ))}
        </div>
      </Modal>
    </div>
  )
}

// full-height price chart (line/candle) with volume; trade dots: green = buy, red = sell. Click a dot to open that holder.
const H_RANGES = [['۱ ماه', 22], ['۲ ماه', 44], ['۳ ماه', 66], ['۶ ماه', 130], ['۹ ماه', 195], ['۱ سال', 260], ['۲ سال', 320]]
function HistoryChart({ sym, trades, type, setType, filter, onPick }) {
  const [range, setRange] = useState('۱ ماه')
  const n = H_RANGES.find((r) => r[0] === range)[1]
  const bars = useMemo(() => makeBars(sym, 86400).slice(-n), [sym, n])
  const box = useRef(null); const [W, setW] = useState(480), [H, setH] = useState(500)
  useEffect(() => { const ro = new ResizeObserver(([e]) => { setW(e.contentRect.width); setH(e.contentRect.height) }); ro.observe(box.current); return () => ro.disconnect() }, [])
  const [hover, setHover] = useState(null)
  const [cross, setCross] = useState(null)   // index of the bar under the mouse
  const pl = 8, pr = 52, pt = 14, pb = 30, volH = (H - pt - pb) * .16
  const lo = Math.min(...bars.map((b) => b.low)), hi = Math.max(...bars.map((b) => b.high)), pad = (hi - lo) * .06
  const step = (W - pl - pr) / bars.length, X = (i) => pl + i * step + step / 2
  const Y = (v) => pt + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (H - pt - pb - volH - 6)
  const vmax = Math.max(...bars.map((b) => b.volume))
  const idx = (t) => Math.min(bars.length - 1, Math.max(0, bars.length - 1 - t.day))
  const line = bars.map((b, i) => `${i ? 'L' : 'M'}${X(i)},${Y(b.close)}`).join('')
  const ticks = bars.map((_, i) => i).filter((i) => i % Math.ceil(bars.length / Math.max(3, Math.floor((W - pl - pr) / 70))) === 0)
  const hv = hover != null ? trades[hover] : null
  const ci = hv ? idx(hv) : cross
  const icon = (t) => t === 'line'
    ? <svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3 3v18h18" /><path d="m7 15 4-5 3 3 5-6" /></svg>
    : <svg strokeLinejoin="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M7 3v4M7 17v4M17 3v6M17 17v4" /><rect x="5" y="7" width="4" height="10" rx="1" /><rect x="15" y="9" width="4" height="8" rx="1" /></svg>
  return (
    <div className="flex h-full flex-col">
      {/* toolbar under the app bar: filter · chart type · period */}
      <div className="relative z-20 flex shrink-0 items-center gap-2 border-b border-line px-4 py-2.5">
        {filter}
        <div className="seg">{[['line', 'خطی'], ['candle', 'شمعی']].map(([k, t]) => (
          <button key={k} onClick={() => setType(k)} className="seg-item">
            {type === k && <motion.span layoutId="hc-type" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative flex items-center gap-1 ${type === k ? 'font-bold text-brand-light' : ''}`}>{icon(k)}{t}</span>
          </button>
        ))}</div>
        <div className="flex-1" />
        <div><Dropdown align="left" value={range} options={H_RANGES.map(([t]) => [t, t])} onChange={setRange} /></div>
      </div>
      <div ref={box} className="relative min-h-0 flex-1" dir="ltr" onMouseLeave={() => setCross(null)}
        onMouseMove={(e) => { const r = box.current.getBoundingClientRect(); const i = Math.floor((e.clientX - r.left - pl) / step); setCross(i >= 0 && i < bars.length ? i : null) }}>
        <svg width={W} height={H} className="absolute inset-0">
          {[0, .25, .5, .75, 1].map((k) => { const v = lo + (hi - lo) * k; return <g key={k}><line x1={pl} x2={W - pr} y1={Y(v)} y2={Y(v)} stroke="rgb(var(--line))" strokeDasharray="3 4" /><text x={W - pr + 6} y={Y(v) + 4} fontSize="10" fill="rgb(var(--muted))">{fa(Math.round(v))}</text></g> })}
          {ticks.map((i) => <g key={i}><line x1={X(i)} x2={X(i)} y1={pt} y2={H - pb} stroke="rgb(var(--line))" strokeDasharray="3 4" opacity=".6" />
            <text x={Math.min(W - pr - 22, Math.max(pl + 22, X(i)))} y={H - pb + 18} fontSize="11" textAnchor="middle" fill="rgb(var(--ink))" opacity=".75">{new Date(bars[i].time * 1000).toLocaleDateString('fa-IR-u-ca-persian', { month: 'short', day: 'numeric' })}</text></g>)}
          <line x1={W - pr} x2={W - pr} y1={pt} y2={H - pb} stroke="rgb(var(--muted))" opacity=".5" />
          {bars.map((b, i) => { const h = b.volume / vmax * volH; return <rect key={'v' + i} x={X(i) - step * .32} width={step * .64} y={H - pb - h} height={h} fill={b.close >= b.open ? 'rgb(var(--up))' : 'rgb(var(--down))'} opacity=".55" /> })}
          {type === 'line'
            ? <motion.path key={range} d={line} fill="none" stroke="#3C7CFF" strokeWidth="2.5" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .8 }} />
            : bars.map((b, i) => { const c = b.close >= b.open ? 'rgb(var(--up))' : 'rgb(var(--down))'; return <g key={i}><line x1={X(i)} x2={X(i)} y1={Y(b.high)} y2={Y(b.low)} stroke={c} /><rect x={X(i) - step * .32} width={step * .64} y={Y(Math.max(b.open, b.close))} height={Math.max(1, Math.abs(Y(b.open) - Y(b.close)))} fill={c} /></g> })}
          {ci != null && <g pointerEvents="none">
            <line x1={X(ci)} x2={X(ci)} y1={pt} y2={H - pb} stroke="rgb(var(--down) / .75)" />
            <line x1={pl} x2={W - pr} y1={Y(bars[ci].close)} y2={Y(bars[ci].close)} stroke="rgb(var(--down) / .75)" />
            <rect x={W - pr + 2} y={Y(bars[ci].close) - 9} width={pr - 4} height="18" rx="5" fill="rgb(var(--down))" />
            <text x={W - pr + pr / 2} y={Y(bars[ci].close) + 4} fontSize="10" fontWeight="700" textAnchor="middle" fill="#fff">{fa(Math.round(bars[ci].close))}</text>
          </g>}
          {trades.map((t, k) => { const i = idx(t); if (t.day >= bars.length) return null; const up = t.dP >= 0, x = X(i), y = Y(bars[i].close) + (up ? 22 : -22)
            const py = Y(bars[i].close), col = up ? 'rgb(var(--up))' : 'rgb(var(--down))', on = hover === k
            // pin marker: thin stem to the price point, soft halo, arrow showing buy (up) or sell (down)
            return <g key={k} onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onClick={() => onPick(t.name)} style={{ cursor: 'pointer' }}>
              <line x1={x} x2={x} y1={py} y2={y} stroke={col} strokeWidth="1.5" strokeDasharray="2 2" opacity={on ? 1 : .6} />
              <circle cx={x} cy={py} r="2.5" fill={col} />
              <motion.circle cx={x} cy={y} fill={col} initial={{ r: 0, opacity: 0 }} animate={{ r: on ? 15 : 11, opacity: .18 }} />
              <motion.circle className="cursor-pointer" cx={x} cy={y} fill={col} stroke="rgb(var(--surface))" strokeWidth="2" initial={{ r: 0 }} animate={{ r: on ? 10 : 8 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }} />
              <path d={up ? `M${x - 3.5},${y + 1.5} L${x},${y - 2.5} L${x + 3.5},${y + 1.5}` : `M${x - 3.5},${y - 1.5} L${x},${y + 2.5} L${x + 3.5},${y - 1.5}`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
            </g> })}
        </svg>
        <AnimatePresence>{ci != null && (() => { const b = bars[ci], x = X(ci); return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .1 }}
            className="pointer-events-none absolute z-10" style={{ left: x > W / 2 ? x - 14 : x + 14, top: Math.min(H - (hv ? 200 : 160), Math.max(8, Y(b.close) + 14)), transform: x > W / 2 ? 'translateX(-100%)' : undefined }}>
            <HoverCard className={hv ? 'w-56 !border-brand/40' : ''} title={new Date(b.time * 1000).toLocaleDateString('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' })}
              rows={(type === 'line' || hv ? [['قیمت', b.close, '#3C7CFF'], ['حجم', b.volume]] : [['اولین', b.open], ['آخرین', b.close], ['بیشترین', b.high], ['کمترین', b.low], ['حجم', b.volume]]).map(([k, v, c]) => [k, fa(Math.round(v)), c])}>
              {hv && <div className="mt-1.5 space-y-1 border-t border-line pt-1.5 text-[11px]">
                <b className="block text-[12px] leading-5 text-ink">{hv.name}</b>
                <div className="flex justify-between"><span className="text-muted">درصد {hv.dP >= 0 ? 'خرید' : 'فروش'}</span><b className={`num ${hv.dP >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">{hv.dP >= 0 ? '+' : '−'}{fa(Math.abs(hv.dP), 3)}٪</b></div>
                {hv.tag && <div className={`text-[10px] font-bold ${hv.tag === 'خروج کامل' ? 'text-down' : 'text-up'}`}>{hv.tag}</div>}
                <div className="text-[10px] text-muted">برای دیدن سهامدار کلیک کنید</div>
              </div>}
            </HoverCard>
          </motion.div>) })()}</AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- سابقه معاملات (روزانه) ---------- */
function TradeHistory({ sym }) {
  const rows = useMemo(() => {
    const b = makeBars(sym, 86400).slice(-31)
    return b.slice(1).map((x, i) => {
      const prev = b[i].close, last = x.close * (1 + ((x.volume % 7) - 3) / 400)
      return { t: x.time, v: x.volume, last, lastP: (last - prev) / prev * 100, close: x.close, closeP: (x.close - prev) / prev * 100 }
    }).reverse()
  }, [sym])
  const [list, st, toggle] = useSort(rows, { t: (r) => r.t, v: (r) => r.v, last: (r) => r.last, close: (r) => r.close })
  const pct = (v) => <span className={`text-[10px] ${v >= 0 ? 'text-up' : 'text-down'}`} dir="ltr">({v >= 0 ? '+' : '−'}{fa(Math.abs(v), 2)}٪)</span>
  const cols = 'grid grid-cols-[1fr_1.2fr_1.3fr_1.3fr] items-center text-center'
  // header lives outside the scroller: rows scroll under nothing, and the scrollbar never overlaps the titles
  return (
    <div className="num flex h-full flex-col text-xs">
      <div className={`${cols} shrink-0 border-b border-line bg-surface2 py-2.5 text-muted`}>
        {[['t', 'تاریخ'], ['v', 'حجم'], ['last', 'آخرین'], ['close', 'پایانی']].map(([k, l]) => <SortHead key={k} label={l} k={k} s={st} toggle={toggle} />)}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {list.map((r) => (
          <motion.div key={r.t} transition={{ type: 'spring', stiffness: 500, damping: 40 }} className={`${cols} border-b border-line/50 py-2.5 even:bg-surface2/30`}>
            <span className="text-muted">{new Date(r.t * 1000).toLocaleDateString('fa-IR-u-ca-persian', { year: '2-digit', month: '2-digit', day: '2-digit' })}</span>
            <span dir="ltr">{fa(r.v)}</span>
            <span className="flex items-center justify-center gap-1.5">{fa(Math.round(r.last))}{pct(r.lastP)}</span>
            <span className="flex items-center justify-center gap-1.5"><b>{fa(Math.round(r.close))}</b>{pct(r.closeP)}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

const MENU_ITEMS = Object.fromEntries(MENUS.flatMap(([g, items]) => items.map(([k, label, desc, I]) => [k, { g, label, desc, I }])))
function PageBar({ title, close, group, children }) {
  // breadcrumb (same style as the symbol page) instead of an app bar
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 px-5">
      <nav className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted">
        <button onClick={close} className="hover:text-brand-light">بازار</button>
        {group && <><span>/</span><button onClick={() => window.dispatchEvent(new CustomEvent('open-menu', { detail: group === 'حساب کاربری' ? 'profile' : group === 'شبکه اجتماعی' ? 'سایر' : group }))} title={`منوی ${group}`} className="hover:text-brand-light">{group}</button></>}
        <span>/</span><b className="truncate text-ink">{title}</b>
      </nav>
      {children}
    </div>
  )
}
const PAGE_NAMES = { settings: 'تنظیمات', inbox: 'صندوق پیام', credit: 'اعتبار', sub: 'خرید اشتراک', support: 'پشتیبانی', profile: 'پروفایل' }
function NotFound({ close }) {
  return (
    <>
      <PageBar title="صفحه پیدا نشد" group="" close={close} />
      <div className="grid flex-1 place-items-center p-8 text-center">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-sm">
          <b className="num block bg-gradient-to-l from-brand-light to-brand-dark bg-clip-text text-7xl font-black text-transparent">۴۰۴</b>
          <h2 className="mt-3 text-xl font-extrabold">این صفحه وجود ندارد</h2>
          <p className="mt-2 text-sm leading-7 text-muted">ممکن است آدرس اشتباه باشد یا صفحه حذف شده باشد. از نمای بازار یا منوی بالا ادامه دهید.</p>
          <button onClick={close} className="mt-5 h-11 w-full rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark">بازگشت به نمای بازار</button>
        </motion.div>
      </div>
    </>
  )
}
function SoonPage({ k, close }) {
  const m = MENU_ITEMS[k] || { label: 'این بخش', g: '', I: InfoCircle, desc: '' }
  return (
    <>
      <PageBar title={m.label} group={m.g} close={close} />
      <div className="grid flex-1 place-items-center p-8 text-center">
        <motion.div initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-brand/10 text-brand-light">{ico(m.I, 36)}</span>
          <h2 className="mt-5 text-xl font-extrabold">{m.label}</h2>
          <p className="mt-2 text-sm text-muted">{m.desc}</p>
          <span className="mt-5 inline-block rounded-full border border-line px-4 py-1.5 text-xs text-muted">{m.g} · به‌زودی</span>
        </motion.div>
      </div>
    </>
  )
}
// Standalone major-holders page: pick a symbol first, then browse its holders
function MajorHolders({ close, openSym }) {
  const [q, setQ] = useState('')
  const [pick, setPick] = useState(null)
  const list = SYMBOLS.filter((x) => !q || x.s.includes(q) || x.n.includes(q))
  if (pick) return <Holders sym={pick} close={() => setPick(null)} openSym={openSym} />
  return (
    <>
      <PageBar title="سهامداران عمده" group="امکانات" close={close}><HoldersHelp /></PageBar>
      <div className="scroll-y min-h-0 flex-1">
        <div className="p-5">
          <h2 className="text-lg font-extrabold">نماد را انتخاب کنید</h2>
          <p className="mt-1 text-sm text-muted">برای دیدن سهامداران عمده و معاملات‌شان، ابتدا نماد موردنظر را جست‌وجو یا انتخاب کنید.</p>
          <label className="mt-4 flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface2/40 px-4 focus-within:border-brand/60">
            {ico(Search, 18)}<input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="نام یا نماد شرکت…" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
          </label>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {list.map((x, i) => (
              <motion.button key={x.s} onClick={() => setPick(x)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .02 }} whileTap={{ scale: .98 }}
                className="flex items-center gap-3 rounded-2xl border border-line bg-surface2/25 dark:bg-card p-3 text-right transition-colors hover:border-brand/50">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-sm font-extrabold text-brand-dark">{x.s.slice(0, 2)}</span>
                <span className="min-w-0 flex-1"><b className="block">{x.s}</b><span className="block truncate text-xs text-muted">{x.n}</span></span>
                <span className="text-[11px] text-muted">{x.ind}</span>
              </motion.button>
            ))}
            {!list.length && <div className="col-span-full"><EmptyState t="نمادی پیدا نشد" d="نام یا نماد دیگری را جستجو کنید" /></div>}
          </div>
        </div>
      </div>
    </>
  )
}
