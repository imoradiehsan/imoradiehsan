import { useId } from 'react'
import { session, PLAN_HEX } from '../data/session'

// subscription badge around an avatar: a coloured arc on the lower-left with the plan name along it
const LABELS = { gold: 'GOLD', silver: 'SILVER', bronze: 'BRONZE', adfree: 'AD-FREE', option: 'OPTION' }
const NAMES = { gold: 'طلایی', silver: 'نقره‌ای', bronze: 'برنزی', option: 'آپشن', adfree: 'حذف تبلیغات' }
// demo tiers for other users: stable per name; the signed-in user follows the session plan
export const tierOf = (name = '', me = false) => {
  if (!me && (!name || name === 'ت' || name === 'تحلیل‌گر بورس')) return null   // the official account has no plan
  if (me) { const s = session(); return s.guest || s.plan === 'free' ? null : s.plan }
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 6
  return ['gold', 'silver', 'bronze', 'option'][h] || null
}

export default function PlanRing({ tier, size, quiet, children }) {
  const id = useId().replace(/:/g, '')
  const label = LABELS[tier]
  if (!label) return children
  const title = quiet ? undefined : (tier === 'adfree' ? '' : 'اشتراک ') + NAMES[tier]
  const [dark, light] = PLAN_HEX[tier]
  const w = Math.max(4, size * (size < 48 ? .25 : .2))   // small avatars get a wider band so the name stays readable
  const r = size / 2 - w / 2, c = size / 2
  const pt = (deg) => [c + r * Math.cos(deg * Math.PI / 180), c + r * Math.sin(deg * Math.PI / 180)]
  const text = size >= 32
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} title={title}>
      {/* the photo is cut half a pixel in, so its dark edge never shows outside the band */}
      <span className="block" style={{ clipPath: 'circle(calc(50% - .5px))' }}>{children}</span>
      {/* the band: an angular gradient cut to a ring, so the colour stays even along the arc and only the two ends fade */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full" style={{
        background: `conic-gradient(from 0deg, transparent 0deg 110deg, ${light} 150deg, ${dark} 230deg, ${dark} 262deg, transparent 305deg 360deg)`,
        WebkitMask: `radial-gradient(farthest-side, transparent calc(100% - ${w}px), #000 calc(100% - ${w}px + .5px))`,
        mask: `radial-gradient(farthest-side, transparent calc(100% - ${w}px), #000 calc(100% - ${w}px + .5px))`,
      }} />
      {text && <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0" aria-hidden>
        <defs><path id={`p${id}`} d={`M${pt(200)[0]} ${pt(200)[1]} A${r} ${r} 0 0 0 ${pt(60)[0]} ${pt(60)[1]}`} /></defs>
        <text fontSize={w * (size < 48 ? .66 : .6)} fontWeight="800" fill="#fff" letterSpacing={size < 48 ? '.03em' : '.08em'} dy={w * .22}><textPath href={`#p${id}`} startOffset="50%" textAnchor="middle">{label}</textPath></text>
      </svg>}
    </span>
  )
}
