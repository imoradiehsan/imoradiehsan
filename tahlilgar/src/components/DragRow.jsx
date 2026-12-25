import { useEffect, useRef } from 'react'

// horizontal row without a scrollbar: drag with the mouse or use the wheel to move it
export default function DragRow({ children, className = '-mx-6 gap-2.5 px-6 py-1', wheel = true }) {
  const ref = useRef(null), drag = useRef(null)
  useEffect(() => { if (!wheel) return; const el = ref.current; const w = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) { e.preventDefault(); el.scrollLeft -= e.deltaY } }; el.addEventListener('wheel', w, { passive: false }); return () => el.removeEventListener('wheel', w) }, [])
  return (
    <div ref={ref} className={`flex cursor-grab select-none overflow-x-auto [scrollbar-width:none] ${className}`}
      onPointerDown={(e) => { if (e.pointerType !== 'mouse') return; drag.current = { x: e.clientX, l: ref.current.scrollLeft, moved: false } }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; ref.current.scrollLeft = d.l - dx }}
      onPointerUp={() => { setTimeout(() => { drag.current = null }, 0) }} onPointerLeave={() => { drag.current = null }}
      onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault() } }}>
      {children}
    </div>
  )
}
