// Official Iranian holidays. Solar ones are fixed; lunar ones come from the tabular Hijri calendar,
// so the official announcement can differ by a day: put corrections in OVERRIDE ('YYYY-MM-DD' → name, or null for "not a holiday").
const OVERRIDE = {}
const SOLAR = {
  '1/1': 'عید نوروز', '1/2': 'عید نوروز', '1/3': 'عید نوروز', '1/4': 'عید نوروز', '1/12': 'روز جمهوری اسلامی', '1/13': 'روز طبیعت',
  '3/14': 'رحلت امام خمینی', '3/15': 'قیام ۱۵ خرداد', '11/22': 'پیروزی انقلاب اسلامی', '12/29': 'ملی شدن صنعت نفت',
}
const LUNAR = {
  '1/9': 'تاسوعای حسینی', '1/10': 'عاشورای حسینی', '2/20': 'اربعین حسینی', '2/28': 'رحلت پیامبر و شهادت امام حسن مجتبی',
  '3/8': 'شهادت امام حسن عسکری', '3/17': 'میلاد پیامبر و امام جعفر صادق', '6/3': 'شهادت حضرت فاطمه', '7/13': 'ولادت امام علی',
  '7/27': 'مبعث پیامبر', '8/15': 'ولادت امام زمان', '9/21': 'شهادت امام علی', '10/1': 'عید فطر', '10/2': 'عید فطر',
  '10/25': 'شهادت امام جعفر صادق', '12/10': 'عید قربان', '12/18': 'عید غدیر',
}
const fmt = (cal) => new Intl.DateTimeFormat(`en-u-ca-${cal}-nu-latn`, { month: 'numeric', day: 'numeric', timeZone: 'UTC' })
const solar = fmt('persian'), lunar = fmt('islamic-civil')
const md = (f, d) => { const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value])); return `${p.month}/${p.day}` }
const seen = new Map()

// d: a Date whose UTC fields hold the Tehran calendar day; returns the occasion, or null
export function holidayOf(d) {
  const k = d.toISOString().slice(0, 10)
  if (seen.has(k)) return seen.get(k)
  let r = null
  if (k in OVERRIDE) r = OVERRIDE[k]
  else {
    const l = md(lunar, d)
    // the last day of Safar is the 29th or the 30th
    r = SOLAR[md(solar, d)] || LUNAR[l] || (l.startsWith('2/') && md(lunar, new Date(+d + 864e5)) === '3/1' ? 'شهادت امام رضا' : null)
  }
  seen.set(k, r)
  return r
}
