import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// one size for every floating action button in the app
export const FAB = 'pointer-events-auto grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-glow transition-colors hover:bg-brand-dark disabled:opacity-40'
export const FAB_TEXT = 'pointer-events-auto flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-brand pl-5 pr-4 text-sm font-bold text-white shadow-glow transition-colors hover:bg-brand-dark disabled:opacity-40'
export const FAB_GHOST = 'pointer-events-auto grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-line bg-surface text-muted shadow-lg transition-colors hover:text-ink glass'

// hide while scrolling down, come back on scroll up (same as the comments compose button)
export function useFabHidden(ref) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const sc = el.classList.contains('scroll-y') ? el : el.closest('.scroll-y') || el.querySelector('.scroll-y'); if (!sc) return
    let last = sc.scrollTop
    const on = () => { const y = sc.scrollTop; if (Math.abs(y - last) > 6) { setHidden(y > last && y > 80); last = y } }
    sc.addEventListener('scroll', on, { passive: true }); return () => sc.removeEventListener('scroll', on)
  })
  return hidden
}

export function FabBar({ hidden, className = '', children }) {
  return (
    <motion.div animate={{ y: hidden ? 120 : 0, opacity: hidden ? 0 : 1 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={`pointer-events-none absolute bottom-5 z-20 flex items-center gap-2 ${className}`}>{children}</motion.div>
  )
}
