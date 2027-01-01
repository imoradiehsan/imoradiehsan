import { createStore } from './store'
import { fa } from './market'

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

// a share volume: the full number, or the caller's short form
const LTR = (t) => `\u2066${t}\u2069`
const short = (n) => LTR(n >= 1e9 ? fa(n / 1e9, 1) + ' B' : n >= 1e6 ? fa(n / 1e6, 1) + ' M' : n >= 1e3 ? fa(n / 1e3, 1) + ' K' : fa(n))
export const fv = (n, fmt = short) => (display.get().vol === 'full' ? fa(Math.round(n)) : fmt(n))

// the chosen range in a chart's own keys; a daily chart has nothing shorter than a week
export const firstRange = (keys) => keys[display.get().range] ?? keys['1m']
export const DAILY = { '1d': '۱ هفته', '1w': '۱ هفته', '1m': '۱ ماه', '1y': '۱ سال' }
