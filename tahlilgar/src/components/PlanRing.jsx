import { useId } from 'react'
import { session } from '../data/session'

// subscription badge around an avatar: a coloured arc on the lower-left with the plan name along it
const TIERS = {
  gold: { label: 'GOLD', a: '#FFD54A', b: '#F2B705' },
  silver: { label: 'SILVER', a: '#E4E8EE', b: '#9AA3AF' },
  bronze: { label: 'BRONZE', a: '#E6A574', b: '#B8693A' },
  option: { label: 'OPTION', a: '#8B7BFF', b: '#4B3FD9' },
}
// demo tiers for other users: stable per name; the signed-in user follows the session plan
export const tierOf = (name = '', me = false) => {
  if (me) { const s = session(); return s.guest || s.plan === 'free' ? null : 'gold' }
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 6
  return ['gold', 'silver', 'bronze', 'option'][h] || null
}

export default function PlanRing({ tier, size, children }) {
  const id = useId().replace(/:/g, '')
  const t = TIERS[tier]
  if (!t) return children
  const w = Math.max(4, size * .2), r = size / 2 - w / 2, c = size / 2
  const pt = (deg) => [c + r * Math.cos(deg * Math.PI / 180), c + r * Math.sin(deg * Math.PI / 180)]
  const [x1, y1] = pt(215), [x2, y2] = pt(25)
  const d = `M${x1} ${y1} A${r} ${r} 0 1 0 ${x2} ${y2}`
  const text = size >= 40
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} title={`اشتراک ${({ gold: 'طلایی', silver: 'نقره‌ای', bronze: 'برنزی', option: 'آپشن' })[tier]}`}>
      {children}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0" aria-hidden>
        <defs>
          <linearGradient id={`g${id}`} x1={x1} y1={y1} x2={x2} y2={y2} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={t.a} stopOpacity="0" /><stop offset=".3" stopColor={t.a} /><stop offset=".7" stopColor={t.b} /><stop offset="1" stopColor={t.b} stopOpacity="0" />
          </linearGradient>
          <path id={`p${id}`} d={`M${pt(195)[0]} ${pt(195)[1]} A${r} ${r} 0 0 0 ${pt(45)[0]} ${pt(45)[1]}`} />
        </defs>
        <path d={d} fill="none" stroke={`url(#g${id})`} strokeWidth={w} strokeLinecap="butt" />
        {text && <text fontSize={w * .6} fontWeight="800" fill={tier === 'silver' ? '#1f2937' : '#fff'} letterSpacing=".06em" dy={w * .22}><textPath href={`#p${id}`} startOffset="50%" textAnchor="middle">{t.label}</textPath></text>}
      </svg>
    </span>
  )
}
