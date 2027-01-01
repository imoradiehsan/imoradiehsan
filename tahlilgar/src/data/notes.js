import { createStore } from './store'

// symbol notes, newest first: [{ id, s, title, text, at }]
export const notes = createStore('notes', () => {
  // bring over the old single note per symbol
  const old = Object.keys(localStorage).filter((k) => k.startsWith('note:'))
  return old.map((k, i) => ({ id: 'n' + Date.now() + i, s: k.slice(5), title: '', text: localStorage.getItem(k) || '', at: Date.now() })).filter((n) => n.text.trim())
})
const f = (o) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', ...o })
const day = f({ year: 'numeric', month: '2-digit', day: '2-digit' }), time = f({ hour: '2-digit', minute: '2-digit', hour12: false })
export const noteDate = (at) => `${day.format(at) === day.format(Date.now()) ? 'امروز' : day.format(at)} · ${time.format(at)}`
