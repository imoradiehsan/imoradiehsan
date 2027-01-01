import DemoSwitch from './components/DemoSwitch'
import { PlanDialog } from './components/Gate'
import Shortcuts from './components/Shortcuts'
import SegFit from './components/SegFit'
import { Toaster } from './components/Toast'
import GlobalTip from './components/GlobalTip'
import { prefs } from './data/market'
import { SIZES } from './components/Settings'
import { useEffect, useRef, useState, useCallback } from 'react'
import AppPanel from './components/AppPanel'
import SitePanel from './components/SitePanel'
import Login from './components/Login'
import { SYMBOLS } from './data/market'

const RAIL = 60, MIN_RIGHT = 300, MAX_RIGHT = 640, MIN_LEFT = 520, DEFAULT = 400, SNAP = 200

export default function App() {
  const [dark, setDark] = useState(true)
  const [authed, setAuthed] = useState(() => { try { return !!localStorage.getItem('auth') } catch { return false } })
  useEffect(() => { const f = () => { try { localStorage.removeItem('auth') } catch {} setAuthed(false) }; window.addEventListener('logout', f); return () => window.removeEventListener('logout', f) }, [])
  // display settings: text size, weight and digit script — applied on <html> and remembered
  const [ui, setUi] = useState(() => { try { return { size: 'm', weight: 'm', digits: 'fa', ...JSON.parse(localStorage.getItem('ui') || '{}') } } catch { return { size: 'm', weight: 'm', digits: 'fa' } } })
  prefs.digits = ui.digits
  useEffect(() => {
    const h = document.documentElement
    h.style.fontSize = (typeof ui.size === 'number' ? ui.size : SIZES.find((x) => x[0] === ui.size)?.[2] || 16) + 'px'
    h.classList.toggle('heavy', ui.weight === 'b')
    h.classList.toggle('en-digits', ui.digits === 'en')
    try { localStorage.setItem('ui', JSON.stringify(ui)) } catch {}
  }, [ui])
  // offline notice
  const [online, setOnline] = useState(() => navigator.onLine !== false)
  useEffect(() => { const on = () => setOnline(true), off = () => setOnline(false); window.addEventListener('online', on); window.addEventListener('offline', off); return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) } }, [])
  const [sym, setSym] = useState(SYMBOLS[0])
  const [tab, setTab] = useState('watch')
  const root = useRef(null)
  // default width: 400, or a third of the screen on narrow screens so both panels stay visible
  const fitW = () => { const total = root.current?.clientWidth || window.innerWidth; return Math.round(Math.min(DEFAULT, total - MIN_LEFT - RAIL, Math.max(MIN_RIGHT, (total - RAIL) * .33))) }
  const [rightW, setRightW] = useState(fitW)
  const custom = useRef(false)   // true once the user drags or nudges; until then the width follows the screen
  const [drag, setDrag] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const toggleTheme = useCallback(() => setDark((d) => !d), [])
  const togglePanel = useCallback(() => setCollapsed((c) => !c), [])
  useEffect(() => { const f = ({ detail: t }) => { setTab(t); setCollapsed(false) }; addEventListener('open-tab', f); return () => removeEventListener('open-tab', f) }, [])
  useEffect(() => { const f = ({ detail: c }) => setCollapsed(!!c); addEventListener('panel-collapse', f); return () => removeEventListener('panel-collapse', f) }, [])
  const [alertIntro, setAlertIntro] = useState(false)   // alert tab with no alerts → site panel shows the intro
  const [pageReq, setPageReq] = useState(null)   // app-panel buttons that open a site-panel page (e.g. rail settings)
  const [indView, setIndView] = useState(null)     // selected industry {name, mode}: list on the right, content on the left
  const [alertReq, setAlertReq] = useState(null)         // CTA on the intro asks the app panel to open the new-alert form
  const startW = useRef(DEFAULT)
  // coming back from full screen always shows both panels at the default width
  const wasCollapsed = useRef(false)
  useEffect(() => { if (wasCollapsed.current && !collapsed) { custom.current = false; setRightW(fitW()) } wasCollapsed.current = collapsed }, [collapsed])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])

  // Right panel is pinned to the right edge, so its width = distance from pointer to that edge
  const clamp = (w) => {
    const total = root.current?.clientWidth || window.innerWidth
    return Math.round(Math.min(MAX_RIGHT, total - MIN_LEFT - RAIL, Math.max(MIN_RIGHT, w)))
  }
  useEffect(() => {
    if (!drag) return
    const move = (e) => {
      const r = root.current.getBoundingClientRect()
      const raw = r.right - e.clientX - RAIL
      // Past the snap point the right panel docks away and the left panel goes full screen
      if (raw < SNAP - RAIL) { setCollapsed(true); setRightW(startW.current) }
      else { setCollapsed(false); custom.current = true; setRightW(clamp(raw)) }
    }
    const up = () => setDrag(false)
    // also end the drag if the pointer is cancelled or the window loses focus, so the page never stays in drag mode
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('blur', up)
    document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none'
    return () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('blur', up)
      document.body.style.cursor = ''; document.body.style.userSelect = ''
    }
  }, [drag])
  useEffect(() => {
    const fit = () => setRightW((w) => (custom.current ? clamp(w) : fitW()))
    window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit)
  }, [])

  const nudge = (d) => { custom.current = true; setRightW((w) => clamp(w + d)) }

  if (!authed) return <><Login onDone={({ keep, guest }) => { try { guest ? localStorage.setItem('auth', 'guest') : keep ? localStorage.setItem('auth', '1') : localStorage.removeItem('auth') } catch {} window.dispatchEvent(new Event('session')); setAuthed(true) }} /><Toaster /><GlobalTip /><SegFit /></>
  return (
    <div ref={root} className="app-ambient flex flex-col lg:h-full lg:flex-row" style={{ '--right-w': (collapsed ? 0 : rightW) + 'px' }} data-drag={drag || undefined}>
      <AppPanel openPage={(pg) => setPageReq({ pg, n: Date.now() })} indView={indView} setIndView={setIndView} sym={sym} setSym={(x, silent) => { setSym(x); if (!silent) window.dispatchEvent(new Event('sym-picked')) }} tab={tab} setTab={setTab} setAlertIntro={setAlertIntro} alertReq={alertReq} collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Splitter: hover → blue, drag → resize, double-click → reset, arrows for keyboard */}
      <div
        role="separator" aria-orientation="vertical" aria-label="تغییر اندازه پنل‌ها" tabIndex={0}
        aria-valuenow={rightW} aria-valuemin={MIN_RIGHT} aria-valuemax={MAX_RIGHT}
        onPointerDown={(e) => { e.preventDefault(); if (!collapsed) startW.current = rightW; setDrag(true) }}
        onDoubleClick={() => { setCollapsed(false); custom.current = false; setRightW(fitW()) }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { if (rightW <= MIN_RIGHT) setCollapsed(true); else nudge(-20) } if (e.key === 'ArrowLeft') { if (collapsed) setCollapsed(false); else nudge(20) } }}
        title="کشیدن: تغییر اندازه؛ دو بار کلیک: اندازه پیش‌فرض؛ کلیدهای ← →"
        className="group relative z-40 hidden w-px shrink-0 cursor-col-resize bg-line outline-none lg:block"
      >
        {/* wide invisible grab area */}
        <span className="absolute inset-y-0 -left-2 -right-2" />
        {/* the line: grows and turns blue on hover (after a short delay, so passing by doesn't flash), on focus and while dragging */}
        <span className={`pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 transition-all duration-150 ${drag ? 'w-[3px] bg-brand-light' : 'w-px bg-transparent group-hover:w-0.5 group-hover:bg-brand group-hover:delay-150 group-focus-visible:w-0.5 group-focus-visible:bg-brand'}`} />
        {/* grip */}
        <span className={`pointer-events-none absolute left-1/2 top-1/2 flex h-9 w-3.5 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-[3px] rounded-full border shadow-md transition-all duration-150 ${drag ? 'scale-100 border-brand-light bg-brand-light opacity-100' : 'scale-90 border-line bg-surface opacity-0 group-hover:scale-100 group-hover:border-brand group-hover:opacity-100 group-hover:delay-150 group-focus-visible:scale-100 group-focus-visible:border-brand group-focus-visible:opacity-100 group-focus-visible:ring-4 group-focus-visible:ring-brand/25'}`}>
          {[0, 1, 2].map((k) => <i key={k} className={`h-[3px] w-[3px] rounded-full ${drag ? 'bg-white' : 'bg-muted group-hover:bg-brand-light group-focus-visible:bg-brand-light'}`} />)}
        </span>
        {drag && (
          <span className="num absolute right-3 top-1/2 z-30 -translate-y-1/2 whitespace-nowrap rounded-lg bg-brand px-2 py-1 text-xs text-white shadow-glow">
            {collapsed ? 'رها کنید: تمام صفحه' : rightW.toLocaleString('fa-IR') + ' پیکسل'}
          </span>
        )}
      </div>

      <SitePanel pageReq={pageReq} ui={ui} setUi={setUi} appTab={tab} indView={indView} setIndView={setIndView} openIndustry={(name, mode) => { setIndView({ name, mode }); setTab('ind'); setCollapsed(false) }} sym={sym} dark={dark} setDark={setDark} setSym={setSym} openApp={(t) => { setTab(t); setCollapsed(false) }} alertIntro={alertIntro} newAlert={(preset) => { setTab('alert'); setCollapsed(false); setAlertReq({ preset, n: Date.now() }) }} />
      {!online && <div className="fixed inset-x-0 top-0 z-[200] flex h-8 items-center justify-center gap-2 bg-amber-500 text-xs font-bold text-black"><i className="h-2 w-2 rounded-full bg-black/60" />اتصال اینترنت قطع است؛ اطلاعات نمایش‌داده‌شده ممکن است به‌روز نباشد</div>}
      <Toaster /><GlobalTip /><SegFit /><PlanDialog /><DemoSwitch dark={dark} setDark={setDark} online={online} /><Shortcuts toggleTheme={toggleTheme} togglePanel={togglePanel} />
    </div>
  )
}
