import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Category, Graph, Activity, Filter, Discovery, Notification, Chat, Paper, Swap, TimeCircle, People, Document, ChevronLeft } from 'react-iconly'
import { fa, SYMBOLS } from '../data/market'
import { NEWS, TOOLS } from './Tools'

const card = 'rounded-2xl border border-line bg-surface2/25 dark:bg-card'
const go = (k) => window.dispatchEvent(new CustomEvent('open-feature', { detail: k }))
const ico = (I, s = 20) => <I set="light" size={s} primaryColor="currentColor" />

// deterministic little walk for sparklines
const walk = (seed, n = 28, drift = 0) => {
  let v = 50, x = seed * 9301 + 49297
  return Array.from({ length: n }, () => { x = (x * 9301 + 49297) % 233280; v += (x / 233280 - .5) * 8 + drift; return v })
}
function Spark({ data, up, h = 40 }) {
  const min = Math.min(...data), max = Math.max(...data), w = 120
  const pts = data.map((v, i) => [i / (data.length - 1) * w, h - 2 - (v - min) / (max - min || 1) * (h - 4)])
  const line = pts.map((p) => p.join(',')).join(' ')
  const id = 'sp' + (up ? 'u' : 'd') + data.length + Math.round(data[0])
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-10 w-full">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".28" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={`url(#${id})`} />
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}
const pct = (c) => <span dir="ltr" className={`num font-medium ${c >= 0 ? 'text-up' : 'text-down'}`}>{c >= 0 ? '+' : '−'}{fa(Math.abs(c), 2)}٪</span>

const INDICES = [
  ['شاخص کل', 3184520, 1.24, 'indices'], ['شاخص هم‌وزن', 924310, .68, 'indices'],
  ['شاخص فرابورس', 41260, -.31, 'indices'], ['ارزش معاملات خرد', '۱۱٫۴ همت', 8.6, 'trend'],
]
const ASSETS = [['دلار آزاد', '۸۴٬۲۵۰', .42], ['سکه امامی', '۹۲٬۴۰۰٬۰۰۰', -.35], ['طلای ۱۸ عیار', '۸٬۹۱۰٬۰۰۰', .18], ['بیت‌کوین', '$۹۴٬۸۲۰', 1.92]]
const FLOW = [['شنبه', 412], ['یک‌شنبه', -268], ['دوشنبه', 185], ['سه‌شنبه', 630], ['امروز', 842]]
const FEATURES = [
  ['map', 'نقشه بازار', 'نمای رنگی همه نمادها', Category, 'from-sky-500 to-brand'],
  ['indices', 'شاخص‌ها', 'تأثیر و روند شاخص‌ها', Graph, 'from-brand to-indigo-500'],
  ['trend', 'روند بازار', 'ارزش و جریان روزانه', Activity, 'from-emerald-500 to-teal-500'],
  ['filter', 'فیلترنویسی', 'بازار و فیلترهای شما', Filter, 'from-violet-500 to-fuchsia-500'],
  ['strategy', 'استراتژی', 'شرط خرید و فروش', Discovery, 'from-amber-500 to-orange-500'],
  ['alert', 'هشدار', 'باخبر شوید، جا نمانید', Notification, 'from-rose-500 to-pink-500'],
  ['social', 'شبکه اجتماعی', 'نظر و تحلیل کاربران', Chat, 'from-cyan-500 to-sky-500'],
  ['learn', 'آموزش', 'از پایه تا حرفه‌ای', Paper, 'from-lime-500 to-emerald-500'],
]
const QUICK = ['pullback', 'pdiffUp', 'pdiffDn', 'sr', 'vol', 'qbuy', 'agm', 'capital']

export default function MarketHome({ openSym }) {
  const [mv, setMv] = useState('up')
  const now = new Date(), open = now.getDay() !== 4 && now.getDay() !== 5
  const movers = useMemo(() => {
    const l = [...SYMBOLS]
    if (mv === 'up') return l.sort((a, b) => b.c - a.c).slice(0, 6)
    if (mv === 'down') return l.sort((a, b) => a.c - b.c).slice(0, 6)
    return l.sort((a, b) => parseInt(b.vol.replace(/[^\d۰-۹]/g, '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) - parseInt(a.vol.replace(/[^\d۰-۹]/g, '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))).slice(0, 6)
  }, [mv])
  const inds = useMemo(() => {
    const m = {}; SYMBOLS.forEach((x) => { (m[x.ind] ||= []).push(x.c) })
    return Object.entries(m).map(([n, cs], i) => { const c = cs.reduce((a, b) => a + b, 0) / cs.length; return [n, c, Math.round(c * 190 + ((i * 53) % 70) - 30), cs.length] }).sort((a, b) => b[1] - a[1])
  }, [])
  const up = 412, down = 238, flat = 54, maxF = Math.max(...FLOW.map((x) => Math.abs(x[1])))
  const tools = QUICK.map((k) => TOOLS.find((t) => t.k === k)).filter(Boolean)
  const rise = (i) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * .04, duration: .25 } })

  return (
    <div className="scroll-y h-full">
      <div className="space-y-4 px-6 py-6">
        {/* greeting */}
        <motion.div {...rise(0)} className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">سلام علی، خوش آمدید</h1>
            <p className="mt-1 text-xs text-muted">خلاصه بازار امروز را ببینید؛ برای جزئیات هر نماد، آن را از دیده‌بان انتخاب کنید.</p>
          </div>
          <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${open ? 'bg-up/10 text-up' : 'bg-surface2/60 text-muted'}`}>
            <span className={`h-2 w-2 rounded-full ${open ? 'animate-pulse bg-up' : 'bg-muted'}`} />{open ? 'بازار باز است · تا ۱۲:۳۰' : 'بازار بسته است'}
          </span>
        </motion.div>

        {/* indices */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {INDICES.map(([t, v, c, k], i) => (
            <motion.button key={t} {...rise(i + 1)} onClick={() => go(k)} className={`${card} group p-4 text-right transition-colors hover:border-brand/40`}>
              <div className="flex items-center justify-between text-xs text-muted"><span className="transition-colors group-hover:text-brand-light">{t}</span>{pct(c)}</div>
              <b className="num mt-1.5 block text-lg">{typeof v === 'number' ? fa(v) : v}</b>
              <div className={`mt-2 ${c >= 0 ? 'text-up' : 'text-down'}`}><Spark data={walk(i + 3, 28, c >= 0 ? .9 : -.9)} up={c >= 0} /></div>
            </motion.button>
          ))}
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {/* breadth */}
          <motion.div {...rise(5)} className={`${card} p-4`}>
            <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">وضعیت نمادها</h3><span className="num text-[11px] text-muted">{fa(up + down + flat)} نماد</span></div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-surface2">
              <motion.span initial={{ width: 0 }} animate={{ width: `${up / (up + down + flat) * 100}%` }} transition={{ duration: .6 }} className="bg-up" />
              <motion.span initial={{ width: 0 }} animate={{ width: `${flat / (up + down + flat) * 100}%` }} transition={{ duration: .6 }} className="bg-muted/40" />
              <motion.span initial={{ width: 0 }} animate={{ width: `${down / (up + down + flat) * 100}%` }} transition={{ duration: .6 }} className="bg-down" />
            </div>
            <div className="mt-2 flex justify-between text-[11px]"><span className="text-up">مثبت <b className="num">{fa(up)}</b></span><span className="text-muted">بدون تغییر <b className="num">{fa(flat)}</b></span><span className="text-down">منفی <b className="num">{fa(down)}</b></span></div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-up/10 p-3"><span className="text-muted">صف خرید</span><b className="num mt-1 block text-base text-up">{fa(64)} نماد</b></div>
              <div className="rounded-xl bg-down/10 p-3"><span className="text-muted">صف فروش</span><b className="num mt-1 block text-base text-down">{fa(23)} نماد</b></div>
            </div>
          </motion.div>
          {/* real money */}
          <motion.button {...rise(6)} onClick={() => go('trend')} className={`${card} group p-4 text-right transition-colors hover:border-brand/40`}>
            <div className="mb-1 flex items-center justify-between"><h3 className="font-bold">ورود پول حقیقی</h3><span className="text-[11px] text-muted transition-colors group-hover:text-brand-light">۵ روز اخیر</span></div>
            <b className="num text-lg text-up">+{fa(842)} <span className="text-xs font-medium">میلیارد تومان</span></b>
            <div className="mt-3 flex h-24 items-center gap-3">
              {FLOW.map(([d, v], i) => (
                <div key={d} className="flex h-full flex-1 flex-col items-center gap-1">
                  <div className="relative w-full flex-1">
                    <motion.span initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: .2 + i * .06, duration: .4 }}
                      style={{ height: `${Math.abs(v) / maxF * 50}%`, [v >= 0 ? 'bottom' : 'top']: '50%', transformOrigin: v >= 0 ? 'bottom' : 'top' }}
                      className={`absolute inset-x-1 rounded-md ${v >= 0 ? 'bg-up/80' : 'bg-down/80'}`} />
                    <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
                  </div>
                  <span className={`text-[10px] ${i === FLOW.length - 1 ? 'font-bold text-ink' : 'text-muted'}`}>{d}</span>
                </div>
              ))}
            </div>
          </motion.button>
        </div>

        <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
          {/* movers */}
          <motion.div {...rise(7)} className={`${card} flex flex-col p-4`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-bold">نمادهای برتر</h3>
              <div className="seg !h-8 shrink-0">{[['up', 'بیشترین رشد'], ['down', 'بیشترین افت'], ['vol', 'پرحجم']].map(([k, t]) => (
                <button key={k} onClick={() => setMv(k)} className="seg-item !px-2.5 whitespace-nowrap">
                  {mv === k && <motion.span layoutId="home-mv" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
                  <span className={`relative ${mv === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
                </button>))}
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between divide-y divide-line">
              {movers.map((x) => (
                <button key={x.s} onClick={() => openSym(x)} className="group flex w-full items-center gap-3 py-2.5 text-right">
                  <span className="min-w-0 flex-1"><b className="block text-sm transition-colors group-hover:text-brand-light">{x.s}</b><span className="block truncate text-[11px] text-muted">{x.n}</span></span>
                  <span className={`hidden w-20 sm:block ${x.c >= 0 ? 'text-up' : 'text-down'}`}><Spark data={x.spark.map((p) => p.v)} up={x.c >= 0} /></span>
                  <span className="w-20 text-left"><b className="num block text-sm">{fa(x.p)}</b><span className="text-[11px]">{mv === 'vol' ? <span className="num text-muted">{x.vol}</span> : pct(x.c)}</span></span>
                </button>
              ))}
            </div>
          </motion.div>
          {/* industries */}
          <motion.div {...rise(8)} className={`${card} flex flex-col p-4`}>
            <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">صنایع امروز</h3><button onClick={() => go('map')} className="flex items-center text-[11px] text-muted hover:text-brand-light">نقشه بازار<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
            <div className="mb-1 flex px-0.5 text-[10px] text-muted"><span className="flex-1">صنعت</span><span className="w-20 whitespace-nowrap text-center">پول حقیقی (م.ت)</span><span className="w-14 text-left">تغییر</span></div>
            <div className="flex flex-1 flex-col justify-between">
              {inds.map(([n, c, f, k]) => (
                <button key={n} onClick={() => go('map')} className="group flex items-center gap-3 rounded-lg px-0.5 py-1.5 text-xs transition-colors hover:bg-surface2/40">
                  <span className="w-28 shrink-0 truncate text-right transition-colors group-hover:text-brand-light">{n}<span className="num mr-1 text-[10px] text-muted">({fa(k)})</span></span>
                  <div className="relative h-2 flex-1 rounded-full bg-surface2">
                    <motion.span initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.abs(c) / 4.5 * 100)}%` }} transition={{ duration: .5 }} className={`absolute inset-y-0 right-0 rounded-full ${c >= 0 ? 'bg-up' : 'bg-down'}`} />
                  </div>
                  <span className={`num w-20 whitespace-nowrap text-center text-[11px] ${f >= 0 ? 'text-up' : 'text-down'}`}>{f >= 0 ? 'ورود' : 'خروج'} {fa(Math.abs(f))}</span>
                  <span className="w-14 text-left">{pct(c)}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* assets */}
        <motion.div {...rise(9)} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {ASSETS.map(([t, v, c]) => (
            <button key={t} onClick={() => go(t === 'بیت‌کوین' ? 't:crypto' : 't:fx')} className={`${card} group flex items-center justify-between gap-2 px-4 py-3 text-right transition-colors hover:border-brand/40`}>
              <span className="text-xs text-muted transition-colors group-hover:text-brand-light">{t}</span>
              <span className="text-left"><b className="num block text-sm" dir="ltr">{v}</b><span className="text-[11px]">{pct(c)}</span></span>
            </button>
          ))}
        </motion.div>

        {/* features */}
        <motion.div {...rise(10)}>
          <h3 className="mb-3 font-bold">امکانات تحلیل‌گر</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {FEATURES.map(([k, t, d, I, g]) => (
              <motion.button key={k} whileHover={{ y: -3 }} whileTap={{ scale: .97 }} onClick={() => go(k)} className={`${card} group p-4 text-right transition-colors hover:border-brand/40`}>
                <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${g} text-white shadow-lg`}>{ico(I)}</span>
                <b className="mt-3 block text-sm transition-colors group-hover:text-brand-light">{t}</b>
                <span className="mt-0.5 block truncate text-[11px] text-muted">{d}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <div className="grid gap-3 lg:grid-cols-2">
          {/* tools today */}
          <motion.div {...rise(11)} className={`${card} flex flex-col p-4`}>
            <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">ابزارها؛ امروز چه خبر؟</h3><button onClick={() => go('t:sr')} className="flex items-center text-[11px] text-muted hover:text-brand-light">همه ابزارها<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
            <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-2">
              {tools.map((t) => (
                <button key={t.k} onClick={() => go('t:' + t.k)} className="group flex items-center gap-2.5 rounded-xl bg-surface2/40 px-3 py-2.5 text-right transition-colors hover:bg-brand/10">
                  <span className={`h-8 w-1 shrink-0 rounded-full ${t.c}`} />
                  <span className="min-w-0 flex-1"><b className="block truncate text-xs transition-colors group-hover:text-brand-light">{t.t}</b><span className="block truncate text-[10px] text-muted">{t.d}</span></span>
                  {t.n != null && <span className="shrink-0 text-left"><b className="num block text-sm leading-5">{fa(t.n)}</b><span className="text-[9px] text-muted">نماد</span></span>}
                </button>
              ))}
            </div>
          </motion.div>
          {/* news */}
          <motion.div {...rise(12)} className={`${card} flex flex-col p-4`}>
            <div className="mb-1 flex items-center justify-between"><h3 className="font-bold">آخرین اخبار</h3><button onClick={() => go('t:news')} className="flex items-center text-[11px] text-muted hover:text-brand-light">همه اخبار<ChevronLeft set="light" size={14} primaryColor="currentColor" /></button></div>
            <div className="flex flex-1 flex-col justify-between divide-y divide-line">
              {NEWS.slice(0, 5).map((n) => (
                <button key={n.key} onClick={() => go('t:news')} className="group block w-full py-2.5 text-right">
                  <b className="line-clamp-1 text-xs leading-6 transition-colors group-hover:text-brand-light">{n.t}</b>
                  <span className="num text-[10px] text-muted">{n.src} · {n.h}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
