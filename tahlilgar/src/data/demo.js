import { createStore } from './store'
import { holidayOf } from './holidays'

// TEMPORARY (see components/DemoSwitch.jsx): show the market as if it were another time. 'real' = the actual clock.
export const demoMarket = createStore('demo-market', 'real')
const H = 3600e3, OFF = 3.5 * H   // Tehran
const KINDS = {
  open: (d, t) => [!holidayOf(d) && t !== 4 && t !== 5, 10.5],
  closed: (d, t) => [!holidayOf(d) && t !== 4 && t !== 5, 16],
  weekend: (d, t) => [!holidayOf(d) && t === 4, 11],
  holiday: (d, t) => [!!holidayOf(d) && t !== 4 && t !== 5, 11],
}
export const demoNow = () => {
  const k = KINDS[demoMarket.get()]; if (!k) return Date.now()
  const day = Math.floor((Date.now() + OFF) / 864e5) * 864e5
  for (let i = 0; i < 400; i++) { const d = new Date(day + i * 864e5), [ok, h] = k(d, d.getUTCDay()); if (ok) return day + i * 864e5 + h * H - OFF }
  return Date.now()
}
