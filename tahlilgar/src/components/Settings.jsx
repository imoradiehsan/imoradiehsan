import { motion } from 'framer-motion'
import { fa } from '../data/market'
import { toast } from './Toast'

export const SIZES = [['s', 'کوچک', 14], ['m', 'متوسط', 16], ['l', 'بزرگ', 17], ['xl', 'خیلی بزرگ', 18]]
const DEF = { size: 'm', weight: 'm', digits: 'fa' }
// literal Latin digits regardless of the font's Persian-digit feature
const Lat = ({ children }) => <span style={{ fontFeatureSettings: 'normal' }}>{children}</span>

// choice tiles: every option visible at once, the selection slides between them
function Tiles({ id, value, options, onChange, cols }) {
  return (
    <div className={`grid gap-2 ${cols}`}>
      {options.map(([k, label, visual]) => {
        const on = value === k
        return (
          <button key={k} onClick={() => onChange(k)} className={`relative flex flex-col items-center gap-2 rounded-xl border px-2 pb-2.5 pt-3 transition-colors ${on ? 'border-brand text-ink' : 'border-line text-muted hover:border-muted/50 hover:text-ink'}`}>
            {on && <motion.span layoutId={`set-${id}`} transition={{ type: 'spring', stiffness: 500, damping: 38 }} className="absolute inset-0 rounded-xl bg-brand/10" />}
            <span className="relative grid h-10 place-items-center">{visual}</span>
            <span className="relative text-xs">{label}</span>
          </button>
        )
      })}
    </div>
  )
}

const Section = ({ title, desc, children }) => (
  <section className="flex min-h-0 flex-col justify-center rounded-2xl border border-line bg-surface2/20 p-4">
    <div className="mb-3"><b className="text-sm">{title}</b><p className="mt-0.5 text-xs text-muted">{desc}</p></div>
    {children}
  </section>
)

const Theme = ({ dark }) => (
  <span className={`flex h-10 w-16 flex-col gap-1 rounded-md border p-1.5 ${dark ? 'border-white/10 bg-[#0d1220]' : 'border-black/10 bg-white'}`}>
    <i className={`h-1.5 w-8 rounded-full ${dark ? 'bg-white/60' : 'bg-black/60'}`} />
    <i className={`h-1 w-11 rounded-full ${dark ? 'bg-white/20' : 'bg-black/20'}`} />
    <i className="mt-auto h-1.5 w-5 rounded-full bg-brand" />
  </span>
)

export default function Settings({ ui, setUi, dark, setDark }) {
  const set = (k) => (v) => setUi({ ...ui, [k]: v })
  const changed = ui.size !== DEF.size || ui.weight !== DEF.weight || ui.digits !== DEF.digits
  const reset = () => { setUi(DEF); toast('تنظیمات به حالت پیش‌فرض برگشت') }

  return (
    <div className="h-full overflow-hidden">
      <div className="mx-auto grid h-full max-w-5xl grid-cols-[minmax(0,1fr)_340px] gap-6 p-5">
        {/* options: fill the panel height, no scrolling */}
        <div className="grid min-h-0 grid-rows-[auto_1fr_1fr_1fr] gap-3">
          <div className="flex items-center justify-between">
            <div><h2 className="text-lg font-bold">ظاهر برنامه</h2><p className="text-xs text-muted">تغییرات فوراً اعمال و روی همین دستگاه ذخیره می‌شوند</p></div>
            <button disabled={!changed} onClick={reset} className="btn text-xs disabled:opacity-40">بازنشانی</button>
          </div>
          <Section title="اندازه متن" desc="اندازه همه نوشته‌ها و اعداد در کل برنامه">
            <Tiles id="size" cols="grid-cols-4" value={ui.size} onChange={set('size')}
              options={SIZES.map(([k, t, px]) => [k, t, <b style={{ fontSize: (px - 10) * 4 }}>آ</b>])} />
          </Section>
          <div className="grid min-h-0 grid-cols-2 gap-3"><Section title="ضخامت متن" desc="متن ضخیم روی صفحه‌های کم‌نور خواناتر است">
            <Tiles id="weight" cols="grid-cols-2" value={ui.weight} onChange={set('weight')}
              options={[['m', 'متوسط', <span className="text-xl">بورس</span>], ['b', 'ضخیم', <span className="text-xl" style={{ WebkitTextStroke: '.6px currentColor' }}>بورس</span>]]} />
          </Section>
          <Section title="نمایش اعداد" desc="قیمت‌ها، درصدها و تاریخ‌ها با این ارقام نوشته می‌شوند">
            <Tiles id="digits" cols="grid-cols-2" value={ui.digits} onChange={set('digits')}
              options={[['fa', 'فارسی', <b className="text-xl" style={{ fontFeatureSettings: '"ss02"' }}>۱۲۳</b>], ['en', 'انگلیسی', <b className="text-xl"><Lat>123</Lat></b>]]} />
          </Section>
          </div><Section title="پوسته" desc="تم تیره برای کار در شب و محیط کم‌نور">
            <Tiles id="theme" cols="grid-cols-2" value={dark ? 'd' : 'l'} onChange={(v) => setDark(v === 'd')}
              options={[['d', 'تیره', <Theme dark />], ['l', 'روشن', <Theme />]]} />
          </Section>
        </div>

        {/* sticky live preview */}
        <aside className="self-start">
          <div className="mb-2 flex items-center gap-1.5 text-xs text-muted"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-up" />پیش‌نمایش زنده</div>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface2/30">
            <div className="flex items-start justify-between p-4">
              <div><b className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-up" />فجام</b><span className="text-xs text-muted">جام دارو · ساخت محصولات فلزی</span></div>
              <div className="text-left"><b className="num block">{fa(6420)}</b><span className="num text-xs text-up">+{fa(2.84, 2)}٪</span></div>
            </div>
            <div className="grid grid-cols-2 gap-px border-t border-line bg-line">
              {[['حجم', fa(675629)], ['تعداد', fa(142)], ['حجم مبنا', fa(2.8, 1) + ' M'], ['م. حجم ۱ ماهه', fa(5.3, 1) + ' M']].map(([k, v]) => (
                <div key={k} className="bg-surface px-4 py-2.5"><div className="text-[11px] text-muted">{k}</div><b className="num mt-0.5 block text-sm">{v}</b></div>
              ))}
            </div>
            <div className="num border-t border-line px-4 py-2 text-[11px] text-muted">آخرین معامله {fa(1401)}/{fa(12)}/{fa(3).padStart(2, fa(0))} · {fa(16)}:{fa(25)}</div>
          </div>
        </aside>
      </div>
    </div>
  )
}
