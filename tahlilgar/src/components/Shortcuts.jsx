import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from './SitePanel'
import { toast } from './Toast'

// keyboard shortcuts and the right-click menu, mounted once in App
const typing = (el) => !!el?.closest?.('input, textarea, select, [contenteditable="true"]')
const feat = (k) => window.dispatchEvent(new CustomEvent('open-feature', { detail: k }))
const app = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }))
// a component can open its own menu: onContextMenu={(e) => openCtx(e, [{ t, icon, run, danger }, '-', …], 'عنوان')}
export const openCtx = (e, items, head) => { if (String(window.getSelection())) return; e.preventDefault(); e.stopPropagation(); app('open-ctx', { at: { x: e.clientX, y: e.clientY }, items: head ? [{ head }, ...items] : items }) }
const pinned = (k) => { try { return (JSON.parse(localStorage.getItem('rail-pins')) || []).some((x) => x === k || x === 'r:' + k) } catch { return false } }
const copy = (t, ok = 'کپی شد') => navigator.clipboard?.writeText(t).then(() => toast(ok), () => toast('کپی انجام نشد', 'error'))
// save a recharts chart as a PNG
function chartPng(svg, name) {
  const r = svg.getBoundingClientRect(), c = svg.cloneNode(true), k = 2
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', r.width); c.setAttribute('height', r.height)
  const css = getComputedStyle(document.documentElement)
  const src = new XMLSerializer().serializeToString(c).replace(/rgb\(var\(--([a-z0-9-]+)\)\)/g, (_, v) => `rgb(${css.getPropertyValue('--' + v).trim().replace(/ /g, ',')})`)
  const img = new Image(); img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = r.width * k; cv.height = r.height * k
    const g = cv.getContext('2d'); g.fillStyle = `rgb(${css.getPropertyValue('--surface').trim().replace(/ /g, ',')})`; g.fillRect(0, 0, cv.width, cv.height); g.scale(k, k); g.drawImage(img, 0, 0)
    const file = (name || 'نمودار') + '.png'
    cv.toBlob(async (blob) => {
      const dl = window.claude?.use ? await window.claude.use('downloads').catch(() => null) : null
      if (dl) { try { await dl.save({ filename: file, data: blob }); toast('تصویر نمودار ذخیره شد') } catch { toast('ذخیره انجام نشد', 'error') } return }
      const a = document.createElement('a'); a.download = file; a.href = URL.createObjectURL(blob); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('تصویر نمودار ذخیره شد')
    }, 'image/png')
  }
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src)
}

// g + key jumps to a page
const GO = [
  ['h', 'home', 'نمای بازار'], ['m', 'map', 'نقشه بازار'], ['i', 'indices', 'شاخص‌ها'], ['f', 'filter', 'فیلترنویسی'],
  ['s', 'strategy', 'استراتژی'], ['o', 'option', 'آپشن'], ['c', 'feed', 'نظرات'], ['l', 'learn', 'آموزش'], ['p', 'settings', 'تنظیمات'],
]
export const KEYS = [
  ['عمومی', [[['Ctrl', 'K'], 'جستجوی نماد'], [['/'], 'جستجوی نماد'], [['?'], 'نمایش میانبرها'], [['Esc'], 'بستن پنجره یا منو'], [['T'], 'تغییر تم روشن و تیره'], [['['], 'باز و بسته کردن پنل راست']]],
  ['دیده‌بان', [[['↑'], 'نماد قبلی'], [['↓'], 'نماد بعدی'], [['A'], 'هشدار قیمت برای نماد فعلی'], [['N'], 'افزودن نماد به فهرست فعلی'], [['Delete'], 'حذف نماد فعلی از فهرست'], [['W'], 'رفتن به دیده‌بان'], [['P'], 'رفتن به پرتفوی']]],
  ['رفتن به صفحه', GO.map(([k, , t]) => [['G', k.toUpperCase()], t, true])],
]

const Kbd = ({ children }) => <kbd className="num inline-grid h-6 min-w-6 place-items-center rounded-md border border-line bg-surface2 px-1.5 font-sans text-[11px] font-bold text-ink shadow-[0_1px_0_rgb(var(--line))]">{children}</kbd>

export function KeysDialog({ open, onClose }) {
  return (
    <Modal side open={open} onClose={onClose} title="میانبرهای صفحه‌کلید">
      <div className="space-y-6">
        {KEYS.map(([g, rows]) => (
          <section key={g}>
            <h4 className="mb-2 text-xs font-bold text-muted">{g}</h4>
            <ul className="divide-y divide-line/60">
              {rows.map(([keys, t, seq]) => <li key={t + keys.join()} className="flex items-center justify-between py-2.5 text-sm"><span>{t}</span><span className="flex items-center gap-1" dir="ltr">{keys.map((k, i) => <span key={i} className="flex items-center gap-1">{i > 0 && <span className="text-[10px] text-muted">{seq ? 'سپس' : '+'}</span>}<Kbd>{k}</Kbd></span>)}</span></li>)}
            </ul>
          </section>
        ))}
        <p className="rounded-xl bg-surface2/50 p-3 text-xs leading-6 text-muted">راست‌کلیک در هر بخش گزینه‌های همان بخش را نشان می‌دهد: نماد، کارت امکانات، منوی کناری، فهرست‌ها، نظرات، جدول‌ها و نمودارها.</p>
      </div>
    </Modal>
  )
}

/* ---- right-click menu ---- */
const ico = (d) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
const IC = {
  open: ico('M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5'),
  bell: ico('M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0'),
  chart: ico('M4 19h16M7 15l3-4 3 2 4-6'),
  copy: ico('M9 9h10v10H9zM5 15V5h10'),
  search: ico('M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM20 20l-4-4'),
  home: ico('M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z'),
  theme: ico('M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'),
  panel: ico('M4 5h16v14H4zM15 5v14'),
  keys: ico('M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8'),
  back: ico('M9 6l6 6-6 6'),
  pin: ico('M9 4h6l-1 6 4 3v2H6v-2l4-3zM12 15v5'),
  unpin: ico('M9 4h6l-1 6 4 3v2H6v-2l4-3zM12 15v5M4 4l16 16'),
  full: ico('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),
  menu: ico('M4 6h16M4 12h16M4 18h10'),
  image: ico('M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01'),
  table: ico('M4 5h16v14H4zM4 10h16M4 15h16M10 5v14'),
  row: ico('M4 9h16v6H4z'),
  list: ico('M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'),
  edit: ico('M4 20h4L19 9l-4-4L4 16zM13 7l4 4'),
  trash: ico('M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3'),
}

function Menu({ at, items, onClose }) {
  const ref = useRef(null), [pos, setPos] = useState({ x: at.x, y: at.y })
  useEffect(() => { const r = ref.current.getBoundingClientRect(); setPos({ x: Math.max(8, Math.min(at.x - r.width, innerWidth - r.width - 8)), y: Math.max(8, Math.min(at.y, innerHeight - r.height - 8)) }) }, [at])
  useEffect(() => {
    const down = (e) => !ref.current?.contains(e.target) && onClose()
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const bs = [...ref.current.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement); bs[(i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length]?.focus() }
    }
    document.addEventListener('mousedown', down, true); addEventListener('keydown', key, true); addEventListener('scroll', onClose, true); addEventListener('resize', onClose)
    return () => { document.removeEventListener('mousedown', down, true); removeEventListener('keydown', key, true); removeEventListener('scroll', onClose, true); removeEventListener('resize', onClose) }
  }, [])
  return createPortal(<>
    {/* soft dim + blur behind the menu; clicking it closes the menu */}
    <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0 } }} transition={{ duration: .15 }} onContextMenu={(e) => { e.preventDefault(); onClose() }} className="fixed inset-0 z-[119]" />
    <motion.div ref={ref} role="menu" data-floating initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .97, pointerEvents: 'none', transition: { duration: .06 } }} transition={{ duration: .12 }}
      style={{ left: pos.x, top: pos.y, transformOrigin: 'top right' }} className="fixed z-[120] min-w-[220px] rounded-xl border border-line/70 bg-surface/70 p-1.5 shadow-2xl shadow-black/30 backdrop-blur-xl backdrop-saturate-150" onContextMenu={(e) => e.preventDefault()}>
      {items.map((it, i) => it === '-' ? <div key={i} className="mx-2 my-1 h-px bg-line" /> : it.head ? <div key={i} className="px-3 pb-1 pt-1.5 text-[11px] font-bold text-muted">{it.head}</div> : (
        <button key={i} role="menuitem" onClick={() => { onClose(); it.run() }} className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-right text-sm outline-none transition-colors ${it.danger ? 'text-down hover:bg-down/10 focus-visible:bg-down/10' : 'hover:bg-surface2 focus-visible:bg-surface2'}`}>
          <span className={it.danger ? '' : 'text-muted'}>{it.icon}</span><span className="flex-1">{it.t}</span>{it.k && <span dir="ltr" className="num text-[11px] text-muted">{it.k}</span>}
        </button>
      ))}
    </motion.div></>, document.body)
}

export default function Shortcuts({ toggleTheme, togglePanel }) {
  const [keys, setKeys] = useState(false)
  const [menu, setMenu] = useState(null)
  useEffect(() => {
    let g = 0
    const kd = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return
      if (document.querySelector('[data-overlay]') && e.key !== '?') return   // a dialog owns the keyboard
      const k = e.key.toLowerCase()
      if (g && Date.now() - g < 1200) { g = 0; const hit = GO.find((x) => x[0] === k); if (hit) { e.preventDefault(); feat(hit[1]) } return }
      if (k === 'g') { g = Date.now(); return }
      if (e.key === '?') { e.preventDefault(); setKeys((v) => !v) }
      else if (e.key === '/') { e.preventDefault(); app('open-search') }
      else if (k === 't') toggleTheme()
      else if (e.key === '[') togglePanel()
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); app('wl-step', e.key === 'ArrowDown' ? 1 : -1) }
      else if (k === 'a') app('sym-alert')
      else if (e.key === 'Delete') app('wl-remove')
      else if (k === 'n') app('wl-add')
      else if (k === 'w') app('open-tab', 'watch')
      else if (k === 'p') app('open-tab', 'port')
    }
    const cm = (e) => {
      if (e.defaultPrevented) return   // the section already opened its own menu
      const t = e.target instanceof Element ? e.target : e.target?.parentElement || document.body
      if (typing(t) || String(window.getSelection()) || t.closest('canvas, a[href]')) return   // keep the browser menu for text, links and the trading chart
      e.preventDefault()
      const at = { x: e.clientX, y: e.clientY }
      const el = t.closest?.('[data-sym]'), s = el?.dataset.sym
      // side-menu icon
      const rail = !s && t.closest?.('[data-rail]')
      if (rail) { const k = rail.dataset.rail, fixed = k === 'watch'; return setMenu({ at, items: [{ head: rail.dataset.railT }, { t: 'باز کردن', icon: IC.open, run: () => rail.click() }, ...(fixed ? [] : [{ t: 'برداشتن از منوی کناری', icon: IC.unpin, run: () => app('pin-toggle', k) }]), '-', { t: 'ویرایش منوی کناری', icon: IC.menu, run: () => app('edit-pins') }] }) }
      // a feature: header menu items and cards on the market summary
      const fe = !s && t.closest?.('[data-feat]')
      if (fe) { const k = fe.dataset.feat, name = fe.dataset.featT || fe.innerText.split('\n')[0].trim(), on = pinned(k); return setMenu({ at, items: [{ head: name }, { t: 'باز کردن', icon: IC.open, run: () => feat(k) }, { t: 'باز کردن تمام‌صفحه', icon: IC.full, run: () => { feat(k); setTimeout(() => app('panel-collapse', true), 60) } }, '-', { t: on ? 'برداشتن از منوی کناری' : 'افزودن به منوی کناری', icon: on ? IC.unpin : IC.pin, run: () => app('pin-toggle', k) }, { t: 'کپی نام', icon: IC.copy, run: () => copy(name, 'نام کپی شد') }] }) }
      // a chart
      const svg = !s && t.closest?.('.recharts-wrapper')?.querySelector('svg.recharts-surface')
      if (svg) { let title = null; for (let n = t.closest('.recharts-wrapper'), i = 0; n && i < 7 && !title; n = n.parentElement, i++) title = n.querySelector(':scope > h3, :scope > h4, :scope > div > h3, :scope > div > span.text-xs')?.innerText?.trim() || null; return setMenu({ at, items: [{ head: title || 'نمودار' }, { t: 'ذخیره تصویر نمودار', icon: IC.image, run: () => chartPng(svg, title) }, { t: 'تغییر تم نمودار (تم سایت)', icon: IC.theme, k: 'T', run: toggleTheme }] }) }
      // a table row
      const tr = s ? null : t.closest('tr'), table = tr?.closest('table')
      if (tr && table) { const tsv = (rows) => rows.map((r) => [...r.cells].map((c) => c.innerText.replace(/\s+/g, ' ').trim()).join('\t')).join('\n'); return setMenu({ at, items: [{ head: 'جدول' }, { t: 'کپی این ردیف', icon: IC.row, run: () => copy(tsv([tr]), 'ردیف کپی شد') }, { t: 'کپی کل جدول', icon: IC.table, run: () => copy(tsv([...table.rows]), 'جدول کپی شد؛ در اکسل قابل چسباندن است') }] }) }
      const items = s ? [
        { head: s },
        { t: 'باز کردن صفحه نماد', icon: IC.open, run: () => app('open-sym', s) },
        { t: 'نمودار تکنیکال', icon: IC.chart, run: () => app('open-sym', { s, tab: 'tech' }) },
        '-',
        ...(el.dataset.list === 'port' ? [{ t: 'جزئیات و ویرایش', icon: IC.edit, run: () => app('port-detail', s) }] : []),
        { t: 'هشدار قیمت', icon: IC.bell, k: 'A', run: () => { app('open-sym', s); setTimeout(() => app('sym-alert'), 50) } },
        ...(!el.dataset.list ? [{ t: 'افزودن به دیده‌بان', icon: IC.list, run: () => app('wl-add-sym', s) }] : []),
        { t: 'کپی نام نماد', icon: IC.copy, run: () => copy(s, 'نام نماد کپی شد') },
        ...(el.dataset.list ? ['-', { t: el.dataset.list === 'port' ? 'حذف از پرتفوی' : 'حذف از دیده‌بان', icon: IC.trash, k: 'Del', danger: true, run: () => app('wl-remove', s) }] : []),
      ] : [
        { t: 'جستجوی نماد', icon: IC.search, k: 'Ctrl K', run: () => app('open-search') },
        { t: 'نمای بازار', icon: IC.home, k: 'G H', run: () => feat('home') },
        '-',
        { t: 'تغییر تم', icon: IC.theme, k: 'T', run: toggleTheme },
        { t: 'باز و بسته کردن پنل راست', icon: IC.panel, k: '[', run: togglePanel },
        { t: 'میانبرهای صفحه‌کلید', icon: IC.keys, k: '?', run: () => setKeys(true) },
      ]
      setMenu({ at, items })
    }
    addEventListener('keydown', kd); addEventListener('contextmenu', cm)
    return () => { removeEventListener('keydown', kd); removeEventListener('contextmenu', cm) }
  }, [toggleTheme, togglePanel])
  useEffect(() => { const f = () => setKeys(true); addEventListener('open-keys', f); return () => removeEventListener('open-keys', f) }, [])
  useEffect(() => { const f = ({ detail }) => setMenu(detail); addEventListener('open-ctx', f); return () => removeEventListener('open-ctx', f) }, [])
  return <>
    <AnimatePresence>{menu && <Menu key={menu.at.x + ',' + menu.at.y} at={menu.at} items={menu.items} onClose={() => setMenu(null)} />}</AnimatePresence>
    <KeysDialog open={keys} onClose={() => setKeys(false)} />
  </>
}
