import { createStore } from './store'

// the signed-in user's own details: one place for the settings form, the profile page, the header and every avatar
export const BIO_MAX = 150
export const me = createStore('me', { name: 'احسان مرادی', bio: 'تحلیل‌گر بازار سرمایه · تکنیکال و پرایس اکشن', email: '', photo: './me.webp' })
export const useMe = () => me.use()

// a chosen picture, cropped to a centred square and made small enough to keep
export const readPhoto = (file) => new Promise((ok, no) => {
  if (!file?.type?.startsWith('image/')) return no(new Error('type'))
  const url = URL.createObjectURL(file), img = new Image()
  img.onload = () => {
    const n = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas')
    c.width = c.height = Math.min(256, n)
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height)
    g.drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .88))
  }
  img.onerror = () => { URL.revokeObjectURL(url); no(new Error('read')) }
  img.src = url
})
