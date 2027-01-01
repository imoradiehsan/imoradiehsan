// Jalali calendar helpers, free of component imports so any file can use them at load time
export const PF = new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric' })
export const jp = (d) => { const o = Object.fromEntries(PF.formatToParts(d).map((p) => [p.type, +p.value])); return { y: o.year, m: o.month, d: o.day } }
export const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
export const TODAY = new Date(2026, 11, 2)   // = ۱۴۰۵/۰۹/۱۱ in the sample data
