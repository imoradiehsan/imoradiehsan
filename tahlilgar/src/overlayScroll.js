// One overlay scrollbar for the whole app: native vertical bars are hidden (so content never
// shifts or loses width), and a thin thumb floats over the edge of whichever container the
// pointer is over or that is scrolling. Faint by default, solid on hover, draggable.
const el = document.createElement('div')
el.id = 'ovs'
document.addEventListener('DOMContentLoaded', () => document.body.appendChild(el))
if (document.body) document.body.appendChild(el)

let box = null, hideT = 0, drag = null, hot = false

const scrollable = (n) => {
  for (; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
    const o = getComputedStyle(n).overflowY
    if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n
  }
  return null
}

function place() {
  if (!box || !box.isConnected) { el.classList.remove('on'); return }
  const r = box.getBoundingClientRect(), H = box.clientHeight, S = box.scrollHeight
  if (S <= H + 1 || r.height < 40) { el.classList.remove('on'); return }
  const h = Math.max(28, (H / S) * r.height), t = r.top + (box.scrollTop / (S - H)) * (r.height - h)
  const rtl = getComputedStyle(box).direction === 'rtl'
  el.style.top = `${t}px`; el.style.height = `${h}px`
  el.style.left = rtl ? `${r.left + 2}px` : `${r.right - 8}px`
  el.classList.add('on')
}
const show = (n, linger) => {
  if (n !== box) box = n
  requestAnimationFrame(place)
  clearTimeout(hideT)
  if (linger && !hot && !drag) hideT = setTimeout(() => !hot && !drag && el.classList.remove('on'), 900)
}

document.addEventListener('scroll', (e) => {
  const n = e.target === document ? null : e.target
  if (n && n.nodeType === 1 && n.scrollHeight > n.clientHeight + 1) show(n, !n.matches(':hover'))
}, true)
document.addEventListener('mouseover', (e) => {
  if (e.target === el || drag) return
  const n = scrollable(e.target)
  if (n) show(n, false); else if (!hot) { box = null; el.classList.remove('on') }
}, { passive: true })
document.addEventListener('mouseleave', () => { if (!drag) el.classList.remove('on') })
window.addEventListener('resize', () => box && place())

el.addEventListener('pointerenter', () => { hot = true; el.classList.add('hot') })
el.addEventListener('pointerleave', () => { hot = false; if (!drag) el.classList.remove('hot') })
el.addEventListener('pointerdown', (e) => {
  if (!box) return
  e.preventDefault(); el.setPointerCapture(e.pointerId)
  drag = { y: e.clientY, top: box.scrollTop }; el.classList.add('hot')
})
el.addEventListener('pointermove', (e) => {
  if (!drag || !box) return
  const r = box.getBoundingClientRect(), h = parseFloat(el.style.height)
  box.scrollTop = drag.top + ((e.clientY - drag.y) / (r.height - h)) * (box.scrollHeight - box.clientHeight)
})
el.addEventListener('pointerup', () => { drag = null; if (!hot) el.classList.remove('hot') })
