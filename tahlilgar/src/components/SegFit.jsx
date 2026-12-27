import { useEffect } from 'react'

// Every segmented control keeps its labels on one line: when the room runs out,
// padding and then font size shrink step by step until the options fit.
function fit(seg) {
  seg.removeAttribute('data-fit'); seg.style.removeProperty('--seg-fs'); seg.style.removeProperty('--seg-px')
  if (seg.scrollWidth <= seg.clientWidth + 1) return
  seg.setAttribute('data-fit', '')
  let fs = 12, px = 10
  const set = () => { seg.style.setProperty('--seg-fs', fs + 'px'); seg.style.setProperty('--seg-px', px + 'px') }
  set()
  while (seg.scrollWidth > seg.clientWidth + 1 && (px > 6 || fs > 9)) { if (px > 6) px -= 2; else fs -= .5; set() }
}

export default function SegFit() {
  useEffect(() => {
    const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target)))
    const seen = new WeakSet()
    const scan = () => document.querySelectorAll('.seg').forEach((el) => { if (!seen.has(el)) { seen.add(el); ro.observe(el) } fit(el) })
    let t; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 60) })
    mo.observe(document.body, { childList: true, subtree: true })
    scan()
    return () => { ro.disconnect(); mo.disconnect(); clearTimeout(t) }
  }, [])
  return null
}
