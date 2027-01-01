// rise/fall colour pairs (settings › data display). The app's text and bars follow --up/--down in index.css;
// `map` is the five-step scale, strong rise to strong fall, used where a fill needs fixed colours.
// The last three pairs were checked with simulated protan, deutan and tritan vision.
export const PALETTES = [
  { k: 'gr', t: 'سبز / قرمز', d: 'حالت معمول', map: ['#15A04A', '#1F7A4C', '#3A4256', '#7A2E46', '#C8233F'] },
  { k: 'bo', t: 'آبی / نارنجی', d: 'برای همه انواع کوررنگی', map: ['#2F7BEA', '#285A9E', '#3A4256', '#8F5020', '#C2600F'] },
  { k: 'br', t: 'آبی / قرمز', d: 'برای همه انواع کوررنگی', map: ['#2563EB', '#264C97', '#3A4256', '#7D2D3C', '#D32640'] },
  { k: 'py', t: 'بنفش / زرد', d: 'برای کوررنگی سبز و قرمز', map: ['#7C4DE0', '#553C97', '#3A4256', '#6B5212', '#96700A'] },
]
const saved = () => { try { return JSON.parse(localStorage.getItem('set-data') || '{}').colors } catch { return null } }
let now = 'gr'
export const palette = () => PALETTES.find((p) => p.k === now)
export function applyPalette(k = saved()) {
  now = PALETTES.some((p) => p.k === k) ? k : 'gr'
  PALETTES.forEach((p) => document.documentElement.classList.toggle('pal-' + p.k, p.k === now && p.k !== 'gr'))
}
