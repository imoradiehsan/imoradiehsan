import { motion } from 'framer-motion'
import { fa, watchlist } from '../data/market'
import { toast } from './Toast'

export const SIZES = [['s', 'کوچک', 14], ['m', 'متوسط', 16], ['l', 'بزرگ', 17], ['xl', 'خیلی بزرگ', 18]]
const MIN = 13, MAX = 20
const DEF = { size: 16, weight: 'm', digits: 'fa' }
// literal Latin digits regardless of the font's Persian-digit feature
const Lat = ({ children }) => <span style={{ fontFeatureSettings: 'normal' }}>{children}</span>

// choice tiles: every option visible at once, the selection slides between them
function Tiles({ id, value, options, onChange, cols }) {
  return (
    <div className={`grid gap-2 ${cols}`}>
      {options.map(([k, label, visual]) => {
        const on = value === k
        return (
          <button key={k} onClick={() => onChange(k)} className={`relative flex min-w-0 flex-col items-center gap-1.5 rounded-xl border px-1.5 py-2.5 transition-colors ${on ? 'border-brand text-ink' : 'border-line text-muted hover:border-muted/50 hover:text-ink'}`}>
            {on && <motion.span layoutId={`set-${id}`} transition={{ type: 'spring', stiffness: 500, damping: 38 }} className="absolute inset-0 rounded-xl bg-brand/10" />}
            <span className="relative grid h-9 place-items-center">{visual}</span>
            <span className="relative text-xs">{label}</span>
          </button>
        )
      })}
    </div>
  )
}

const Section = ({ title, desc, children }) => (
  <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface2/20 px-5 py-4">
    <div><b className="text-sm">{title}</b><p className="mt-0.5 text-xs text-muted">{desc}</p></div>
    {children}
  </section>
)

const Theme = ({ dark }) => (
  <span className={`flex h-9 w-12 max-w-full flex-col gap-1 rounded-md border p-1.5 ${dark ? 'border-white/10 bg-[#0d1220]' : 'border-black/10 bg-white'}`}>
    <i className={`h-1.5 w-8 rounded-full ${dark ? 'bg-white/60' : 'bg-black/60'}`} />
    <i className={`h-1 w-full rounded-full ${dark ? 'bg-white/20' : 'bg-black/20'}`} />
    <i className="mt-auto h-1.5 w-5 rounded-full bg-brand" />
  </span>
)

export default function Settings({ ui, setUi, dark, setDark }) {
  const set = (k) => (v) => setUi({ ...ui, [k]: v })
  const px = typeof ui.size === 'number' ? ui.size : SIZES.find((x) => x[0] === ui.size)?.[2] || 16
  const changed = px !== DEF.size || ui.weight !== DEF.weight || ui.digits !== DEF.digits
  const reset = () => { setUi(DEF); toast('تنظیمات به حالت پیش‌فرض برگشت') }

  return (
    <div className="h-full overflow-hidden">
      <div className="mx-auto grid h-full max-w-5xl grid-cols-[minmax(0,1fr)_300px] gap-6 px-6 py-5">
        {/* options: fill the panel height, no scrolling */}
        <div className="flex min-h-0 flex-col gap-3">
          <div className="flex items-center justify-between pb-1">
            <div><h2 className="text-lg font-bold">ظاهر برنامه</h2><p className="text-xs text-muted">تغییرات فوراً اعمال و روی همین دستگاه ذخیره می‌شوند</p></div>
            <button disabled={!changed} onClick={reset} className="btn text-xs disabled:opacity-40">بازنشانی</button>
          </div>
          <Section title="اندازه متن" desc="با کشیدن، اندازه همه نوشته‌ها و اعداد تغییر می‌کند">
            <div className="flex items-center gap-4">
              <b className="text-sm text-muted">آ</b>
              <div className="flex-1 pt-1">
                <input type="range" min={MIN} max={MAX} step={1} value={px} onChange={(e) => setUi({ ...ui, size: +e.target.value })} aria-label="اندازه متن"
                  className="range block w-full" style={{ '--p': ((px - MIN) / (MAX - MIN)) * 100 + '%' }} />
                {/* step indicator: one tick per size, aligned with the thumb centre, clickable */}
                <div className="mt-2 flex justify-between px-[9px]">
                  {Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i).map((v) => (
                    <button key={v} onClick={() => setUi({ ...ui, size: v })} className="relative flex w-0 flex-col items-center gap-1">
                      <i className={`w-0.5 rounded-full ${v === px ? 'h-2.5 bg-brand' : v === DEF.size ? 'h-2 bg-muted' : 'h-1.5 bg-line'}`} />
                      <span className={`num whitespace-nowrap text-[10px] ${v === px ? 'font-bold text-brand-light' : 'text-muted'}`}>{fa(v)}</span>
                    </button>
                  ))}
                </div>
              </div>
              <b className="text-2xl text-muted">آ</b>
              <span dir="ltr" className="num w-14 shrink-0 rounded-lg bg-surface2 py-1 text-center text-xs">{fa(px)} px</span>
            </div>
          </Section>
          <div className="grid grid-cols-3 gap-3"><Section title="ضخامت متن" desc="خوانایی بهتر در صفحه‌های کم‌نور">
            <Tiles id="weight" cols="grid-cols-2" value={ui.weight} onChange={set('weight')}
              options={[['m', 'متوسط', <span className="text-xl">بورس</span>], ['b', 'ضخیم', <span className="text-xl" style={{ WebkitTextStroke: '.6px currentColor' }}>بورس</span>]]} />
          </Section>
          <Section title="نمایش اعداد" desc="ارقام قیمت‌ها، درصدها و تاریخ‌ها">
            <Tiles id="digits" cols="grid-cols-2" value={ui.digits} onChange={set('digits')}
              options={[['fa', 'فارسی', <b className="text-xl" style={{ fontFeatureSettings: '"ss02"' }}>۱۲۳</b>], ['en', 'انگلیسی', <b className="text-xl"><Lat>123</Lat></b>]]} />
          </Section>
          <Section title="پوسته" desc="تیره برای محیط کم‌نور">
            <Tiles id="theme" cols="grid-cols-2" value={dark ? 'd' : 'l'} onChange={(v) => setDark(v === 'd')}
              options={[['d', 'تیره', <Theme dark />], ['l', 'روشن', <Theme />]]} />
          </Section></div>
        </div>

        {/* sticky live preview */}
        <aside className="flex min-h-0 flex-col">
          <div className="mb-2 flex items-center gap-1.5 text-xs text-muted"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-up" />پیش‌نمایش زنده</div>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface2/30">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5"><b className="text-sm">دیده‌بان</b><span className="text-[11px] text-muted">{fa(3)} نماد</span></div>
            {watchlist.slice(0, 3).map((w) => (
              <div key={w.s} className="flex items-center justify-between border-b border-line/60 px-4 py-2 last:border-0">
                <div className="min-w-0"><b className="flex items-center gap-1.5 text-sm"><i className={`h-2 w-2 rounded-sm ${w.c >= 0 ? 'bg-up' : 'bg-down'}`} />{w.s}</b><span className="block truncate text-[11px] text-muted">{w.n}</span></div>
                <div className="text-left"><b className="num block text-sm">{fa(w.p)}</b><span dir="ltr" className={`num text-[11px] ${w.c >= 0 ? 'text-up' : 'text-down'}`}>{w.c >= 0 ? '+' : ''}{fa(w.c, 2)}٪</span></div>
              </div>
            ))}
          </div>
          <div className="mt-3 min-h-0 shrink overflow-hidden rounded-2xl border border-line bg-surface2/30 p-4">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted"><span className="rounded-md bg-brand/15 px-1.5 py-0.5 text-brand-light">تحلیل</span><span className="num">{fa(16)}:{fa(25)}</span></div>
            <p className="line-clamp-3 text-sm leading-7">شاخص کل با رشد {fa(1.2, 1)} درصدی به {fa(2148350)} واحد رسید و ارزش معاملات خرد از {fa(9)} هزار میلیارد تومان گذشت.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
