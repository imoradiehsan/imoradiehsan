import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

// Connection strip above the whole app: it takes its own height, so the page moves down instead of being covered.
// Amber while offline; once the connection is back it turns green for a few seconds, then slides away.
const BACK_MS = 3500
export default function NetBar({ online }) {
  const was = useRef(online), [back, setBack] = useState(false)
  useEffect(() => {
    if (online === was.current) return
    was.current = online; setBack(online)
    if (!online) return
    const t = setTimeout(() => setBack(false), BACK_MS); return () => clearTimeout(t)
  }, [online])
  // `was` still says offline on the very render the connection returns, so the strip never blinks out in between
  const show = !online || back || !was.current
  return (
    <div role="status" className="sticky top-0 z-50 shrink-0 lg:static">
      <AnimatePresence initial={false}>{show && (
        <motion.div key="net" initial={{ height: 0 }} animate={{ height: 36 }} exit={{ height: 0 }} transition={{ duration: .28, ease: [.22, 1, .36, 1] }}
          className={`overflow-hidden text-xs font-bold transition-colors duration-500 ${online ? 'bg-emerald-700 text-white' : 'bg-amber-500 text-black'}`}>
          <div className="flex h-9 items-center justify-center gap-2 px-4">
            {online
              ? <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              : <i aria-hidden className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-black/60" />}
            <span className="truncate">{online ? 'دوباره وصل شدید؛ اطلاعات به‌روز می‌شود' : 'اتصال اینترنت قطع است؛ اطلاعات نمایش‌داده‌شده ممکن است به‌روز نباشد'}</span>
          </div>
        </motion.div>)}</AnimatePresence>
    </div>
  )
}
