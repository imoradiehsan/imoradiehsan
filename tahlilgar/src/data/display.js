import { createStore } from './store'
import { fa, digits } from './market'

// how numbers look across the app (settings › data display):
// unit rial|toman for share prices, vol short|full, range = first range of a symbol's chart, flash = highlight a price that moves
const DEF = { unit: 'rial', vol: 'short', range: '1m', colors: 'gr', flash: true }
export const display = createStore('set-data', DEF)
display.set({ ...DEF, ...display.get() })

// Sample prices are stored in rial. `amt` converts an amount, `fp` formats a price.
// Prices with their own decimals (crypto, forex, ounce) are not in rial: pass their `dp` and they stay as they are.
export const isToman = () => display.get().unit === 'toman'
export const unitName = () => (isToman() ? 'تومان' : 'ریال')
export const amt = (n) => (isToman() ? n / 10 : n)
export const fp = (p, dp = 0) => (!dp && isToman() ? fa(p / 10, 1) : fa(p, dp))
export const isRial = (sym) => !['کریپتو', 'فارکس'].includes(sym.mk) && !sym.dp
// price typed by the user, in the chosen unit
export const toInput = (rial) => String(amt(rial))
export const fromInput = (v) => (isToman() ? v * 10 : v)

// one short form for big numbers everywhere: K thousand, M million, B billion, T thousand billion ("166.8 M", no needless ".0")
const STEPS = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]
export const short = (n) => {
  const [k, u] = STEPS.find(([v]) => Math.abs(n) >= v) || [1], v = Math.round(n / k * 10) / 10
  return u ? `\u2066${fa(v, v % 1 ? 1 : 0)} ${u}\u2069` : fa(Math.round(n))
}
// a share volume: short or the full number, as chosen in settings
export const fv = (n) => (display.get().vol === 'full' ? fa(Math.round(n)) : short(n))

// heading of every chart hover card: a day is "یک‌شنبه ۲۲ شهریور ۱۴۰۵", a time inside the day is just "۱۰:۴۵"
const part = (o) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', o)
const DAY = [part({ weekday: 'long' }), part({ day: 'numeric' }), part({ month: 'long' }), part({ year: 'numeric' })]
export const tipDay = (date) => digits(DAY.map((f) => f.format(date)).join(' '))
export const tipTime = (t) => digits(t)

// the chosen range in a chart's own keys; a daily chart has nothing shorter than a week
export const firstRange = (keys) => keys[display.get().range] ?? keys['1m']
export const DAILY = { '1d': '۱ هفته', '1w': '۱ هفته', '1m': '۱ ماه', '1y': '۱ سال' }
