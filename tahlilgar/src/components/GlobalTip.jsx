import { useEffect, useRef, useState } from 'react'
import { TipBubble, TipBody } from './Tooltip'

// replaces the browser's native title tooltip everywhere with the app tooltip style
export default function GlobalTip() {
  const [tip, setTip] = useState(null) // { text, r }
  const cur = useRef(null), timer = useRef(0)
  useEffect(() => {
    const restore = () => { const el = cur.current; if (el && el.dataset.tip != null && !el.getAttribute('title')) el.setAttribute('title', el.dataset.tip); cur.current = null }
    const hide = () => { clearTimeout(timer.current); restore(); setTip(null) }
    const over = (e) => {
      const el = e.target.closest?.('[title]')
      if (!el || el === cur.current) return
      const text = el.getAttribute('title'); if (!text) return
      hide(); el.dataset.tip = text; el.removeAttribute('title'); cur.current = el
      timer.current = setTimeout(() => { if (cur.current === el && el.isConnected) setTip({ text, r: el.getBoundingClientRect() }) }, 250)
    }
    const out = (e) => { if (cur.current && !cur.current.contains(e.relatedTarget)) hide() }
    document.addEventListener('mouseover', over); document.addEventListener('mouseout', out)
    document.addEventListener('mousedown', hide, true); addEventListener('scroll', hide, true)
    return () => { document.removeEventListener('mouseover', over); document.removeEventListener('mouseout', out); document.removeEventListener('mousedown', hide, true); removeEventListener('scroll', hide, true) }
  }, [])
  return tip && <TipBubble anchor={tip.r}><TipBody title={tip.text} /></TipBubble>
}
