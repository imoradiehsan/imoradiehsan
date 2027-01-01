import { useId } from 'react'
import { session } from '../data/session'

// subscription badge around an avatar: a coloured arc on the lower-left with the plan name along it
const TIERS = {
  gold: { label: 'GOLD', a: '#FFC83D', b: '#F0A800' },
  silver: { label: 'SILVER', a: '#C9CFD8', b: '#A3ACB9' },
  bronze: { label: 'BRONZE', a: '#D98C55', b: '#B86A34' },
  adfree: { label: 'AD-FREE', a: '#A8D483', b: '#5E8B3A' },
  option: { label: 'OPTION', a: '#9A8CFF', b: '#7462F2' },
}
// demo tiers for other users: stable per name; the signed-in user follows the session plan
export const tierOf = (name = '', me = false) => {
  if (me) { const s = session(); return s.guest || s.plan === 'free' ? null : s.plan }
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 6
  return ['gold', 'silver', 'bronze', 'option'][h] || null
}

export default function PlanRing({ tier, size, children }) {
  const id = useId().replace(/:/g, '')
  const t = TIERS[tier]
  if (!t) return children
  const w = Math.max(4, size * .2), r = size / 2 - w / 2, c = size / 2
  const pt = (deg) => [c + r * Math.cos(deg * Math.PI / 180), c + r * Math.sin(deg * Math.PI / 180)]
  const text = size >= 40
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} title={`اشتراک ${({ gold: 'طلایی', silver: 'نقره‌ای', bronze: 'برنزی', option: 'آپشن', adfree: 'حذف تبلیغات' })[tier]}`}>
      {children}
      {/* the band: an angular gradient cut to a ring, so the colour stays even along the arc and only the two ends fade */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full" style={{
        background: `conic-gradient(from 0deg, transparent 0deg 110deg, ${t.a} 150deg, ${t.b} 230deg, ${t.b} 262deg, transparent 305deg 360deg)`,
        WebkitMask: `radial-gradient(farthest-side, transparent calc(100% - ${w}px), #000 calc(100% - ${w}px + .5px))`,
        mask: `radial-gradient(farthest-side, transparent calc(100% - ${w}px), #000 calc(100% - ${w}px + .5px))`,
      }} />
      {text && <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0" aria-hidden>
        <defs><path id={`p${id}`} d={`M${pt(200)[0]} ${pt(200)[1]} A${r} ${r} 0 0 0 ${pt(60)[0]} ${pt(60)[1]}`} /></defs>
        <text fontSize={w * .6} fontWeight="800" fill={tier === 'silver' ? '#1f2937' : '#fff'} letterSpacing=".08em" dy={w * .22}><textPath href={`#p${id}`} startOffset="50%" textAnchor="middle">{t.label}</textPath></text>
      </svg>}
    </span>
  )
}
