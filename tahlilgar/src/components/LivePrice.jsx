import { display, fp } from '../data/display'

// a price that lights up for a moment when it moves (can be turned off in settings › data display)
export default function LivePrice({ v, className = '' }) {
  const [d] = display.use()
  return <span key={v.n} className={`rounded px-1 -mx-1 ${d.flash && v.dir ? (v.dir > 0 ? 'flash-up' : 'flash-down') : ''} ${className}`}>{fp(v.p)}</span>
}
