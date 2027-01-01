// brushed-metal disc per plan: [light, mid, dark, ink for an icon on it]
const METAL = { adfree: ['#D3F5BE', '#8CCB6C', '#5C9A45', '#1F4012'], bronze: ['#F0B27E', '#C5733A', '#8C4A20', '#43200A'], silver: ['#F1F4FA', '#AEB6C6', '#7C8598', '#2A3140'], gold: ['#FFE68A', '#DDAE2B', '#A87A12', '#4F3603'], option: ['#A5E6FF', '#4BA3FA', '#2467E8', '#06245F'] }
export default function PlanDisc({ k, size = 20, flat, className = '', children }) {
  const m = METAL[k]
  if (!m) return <i aria-hidden className={`block rounded-full border border-dashed border-muted ${className}`} style={{ width: size, height: size }} />
  const [l, c, d, ink] = m
  return <i aria-hidden className={`${className || 'relative'} block rounded-full`} style={{ width: size, height: size, color: ink, background: `linear-gradient(145deg, ${l}, ${d})`, boxShadow: flat ? 'none' : `0 1px 3px ${d}73` }}>
    <i className="absolute inset-[9%] grid place-items-center rounded-full" style={{ background: `conic-gradient(from 20deg, ${c}, ${l} 11%, ${c} 22%, ${d} 34%, ${c} 44%, ${l} 58%, ${c} 70%, ${d} 84%, ${c})` }}>{children}</i>
  </i>
}
