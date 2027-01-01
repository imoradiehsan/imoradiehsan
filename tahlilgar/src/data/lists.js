import { createStore } from './store'
import { SYMBOLS } from './market'

// the user's watchlists: [{ id, name, items: [symbol], fixed? }], shared by the watchlist panel and the star on the symbol page
export const watchLists = createStore('watchlists', () => [
  { id: 'd', name: 'دیده‌بان پیش‌فرض', items: SYMBOLS.slice(0, 8).map((x) => x.s), fixed: true },
  { id: 't', name: 'تست', items: ['شستا'] },
])
