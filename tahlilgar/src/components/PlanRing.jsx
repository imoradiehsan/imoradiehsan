import { useId } from 'react'
import { session } from '../data/session'

// subscription badge around an avatar: a coloured arc on the lower-left with the plan name along it
const TIERS = {
  gold: { label: 'GOLD', a: '#FFD54A', b: '#F2B705' },
  silver: { label: 'SILVER', a: '#E4E8EE', b: '#9AA3AF' },
  bronze: { label: 'BRONZE', a: '#E6A574', b: '#B8693A' },
}
// demo tiers for other users: stable per name; the signed-in user follows the session plan
export const tierOf = (name = '', me = false) => {
  if (me) { const s = session(); return s.guest || s.plan === 'free' ? null : 'gold' }
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 6
  return ['gold', 'silver', 'bronze'][h] || null
}

export default function PlanRing({ tier, size, children }) {
  const id = useId().replace(/:/g, '')
  const t = TIERS[tier]
  if (!t) return children
  const w = Math.max(3, size * (size >= 60 ? .19 : .13)), r = size / 2 - w / 2, c = size / 2
  // arc from 100° (bottom) clockwise to 235° (left), measured from the positive x axis, y down
  const pt = (deg) => [c + r * Math.cos(deg * Math.PI / 180), c + r * Math.sin(deg * Math.PI / 180)]
  const [x1, y1] = pt(235), [x2, y2] = pt(95)
  const d = `M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}`
  const text = size >= 60
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} title={`اشتراک ${tier === 'gold' ? 'طلایی' : tier === 'silver' ? 'نقره‌ای' : 'برنزی'}`}>
      {children}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0" aria-hidden>
        <defs>
          <linearGradient id={`g${id}`} x1={x1} y1={y1} x2={x2} y2={y2} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={t.a} stopOpacity="0" /><stop offset=".3" stopColor={t.a} /><stop offset="1" stopColor={t.b} />
          </linearGradient>
          <path id={`p${id}`} d={`M${pt(228)[0]} ${pt(228)[1]} A${r} ${r} 0 0 0 ${pt(110)[0]} ${pt(110)[1]}`} />
        </defs>
        <path d={d} fill="none" stroke={`url(#g${id})`} strokeWidth={w} strokeLinecap="round" />
        {text && <text fontSize={w * .66} fontWeight="800" fill={tier === 'silver' ? '#1f2937' : '#fff'} letterSpacing=".06em" dy={w * .22}><textPath href={`#p${id}`} startOffset="50%" textAnchor="middle">{t.label}</textPath></text>}
      </svg>
    </span>
  )
}
