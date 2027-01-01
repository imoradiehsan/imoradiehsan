import { useSession, PLAN_NAMES } from '../data/session'
import { Dropdown, Modal } from './SitePanel'
import { useState, useSyncExternalStore } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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

const Theme = ({ dark, navy }) => (
  <span className={`flex h-9 w-12 max-w-full flex-col gap-1 rounded-md border p-1.5 ${navy ? 'border-white/10 bg-[#0F1424]' : dark ? 'border-white/10 bg-[#161618]' : 'border-black/10 bg-white'}`}>
    <i className={`h-1.5 w-8 rounded-full ${dark ? 'bg-white/60' : 'bg-black/60'}`} />
    <i className={`h-1 w-full rounded-full ${dark ? 'bg-white/20' : 'bg-black/20'}`} />
    <i className="mt-auto h-1.5 w-5 rounded-full bg-brand" />
  </span>
)

function Appearance({ ui, setUi, dark, setDark }) {
  const [navy, setNavy] = useState(() => document.documentElement.classList.contains('navy'))
  const set = (k) => (v) => setUi({ ...ui, [k]: v })
  const px = typeof ui.size === 'number' ? ui.size : SIZES.find((x) => x[0] === ui.size)?.[2] || 16
  const changed = px !== DEF.size || ui.weight !== DEF.weight || ui.digits !== DEF.digits
  const reset = () => { setUi(DEF); toast('تنظیمات به حالت پیش‌فرض برگشت') }

  const Seg = ({ value, onChange, options }) => (
    <div className="flex shrink-0 gap-1 rounded-xl bg-surface2/60 p-1">
      {options.map(([v, t, pre]) => (
        <button key={v} onClick={() => onChange(v)} className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs transition-colors ${value === v ? 'bg-surface font-bold text-brand-light shadow-sm dark:bg-card' : 'text-muted hover:text-ink'}`}>{pre}{t}</button>
      ))}
    </div>
  )
  const Row = ({ title, desc, children }) => (
    <div className="flex items-center justify-between gap-6 px-5 py-4">
      <div className="min-w-0"><b className="block text-sm">{title}</b><span className="mt-0.5 block text-[11px] text-muted">{desc}</span></div>
      {children}
    </div>
  )
  const dot = (c) => <i className={`h-3 w-3 rounded-full ring-1 ring-line ${c}`} />
  const w = watchlist[0]

  return (
    <div className="scroll-y h-full">
      <div className="px-6 pb-6 pt-2">
        <div className="mb-4 flex items-end justify-between">
          <div><h2 className="text-lg font-bold">ظاهر برنامه</h2><p className="mt-0.5 text-xs text-muted">تغییرات فوراً اعمال و روی همین دستگاه ذخیره می‌شوند</p></div>
          {changed && <button onClick={reset} className="text-xs font-bold text-brand-light hover:underline">بازگشت به پیش‌فرض</button>}
        </div>

        {/* preview: what the choices look like */}
        <div className="rounded-2xl border border-dashed border-brand/40 bg-brand/[.04] p-4">
          <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold text-brand-light"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-light" />نمونه: برنامه با تنظیمات شما این‌طور دیده می‌شود</div>
          <div className="grid grid-cols-[1.1fr_1fr_1fr] gap-3">
            <div className="overflow-hidden rounded-xl border border-line bg-surface dark:bg-card">
              <div className="flex items-center justify-between border-b border-line px-3 py-2"><b className="text-xs">دیده‌بان</b><span className="text-[10px] text-muted">{fa(3)} نماد</span></div>
              {watchlist.slice(0, 3).map((x) => (
                <div key={x.s} className="flex items-center justify-between border-b border-line/60 px-3 py-1.5 last:border-0">
                  <div className="min-w-0"><b className="flex items-center gap-1.5 text-[13px]"><i className={`h-2 w-2 rounded-sm ${x.c >= 0 ? 'bg-up' : 'bg-down'}`} />{x.s}</b><span className="block truncate text-[10px] text-muted">{x.n}</span></div>
                  <div className="text-left"><b className="num block text-[13px]">{fa(x.p)}</b><span dir="ltr" className={`num text-[10px] ${x.c >= 0 ? 'text-up' : 'text-down'}`}>{x.c >= 0 ? '+' : ''}{fa(x.c, 2)}٪</span></div>
                </div>
              ))}
            </div>
            <div className="flex flex-col rounded-xl border border-line bg-surface p-3 dark:bg-card">
              <div className="flex items-center justify-between text-[11px] text-muted"><span>شاخص کل</span><span className="rounded-md bg-up/15 px-1.5 py-0.5 text-up" dir="ltr">+{fa(1.2, 1)}٪</span></div>
              <b className="num mt-1 text-lg">{fa(2148350)}</b>
              <svg viewBox="0 0 120 36" className="mt-auto h-12 w-full text-up" preserveAspectRatio="none"><defs><linearGradient id="pvg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".3" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs><path d="M0 30 L15 26 L28 28 L42 20 L56 22 L70 14 L84 16 L98 8 L120 4 V36 H0Z" fill="url(#pvg)" /><path d="M0 30 L15 26 L28 28 L42 20 L56 22 L70 14 L84 16 L98 8 L120 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
              <div className="mt-2 flex gap-1.5"><span className="flex-1 rounded-lg bg-brand py-1.5 text-center text-[11px] font-bold text-white">خرید</span><span className="flex-1 rounded-lg bg-surface2 py-1.5 text-center text-[11px] text-muted">جزئیات</span></div>
            </div>
            <div className="flex flex-col rounded-xl border border-line bg-surface p-3 dark:bg-card">
              <div className="flex items-center justify-between text-[10px] text-muted"><span className="rounded-md bg-brand/15 px-1.5 py-0.5 text-brand-light">تحلیل</span><span className="num">{fa(16)}:{fa(25)}</span></div>
              <b className="mt-2 text-[13px] leading-6">رشد شاخص کل و ورود پول حقیقی</b>
              <p className="mt-1 line-clamp-3 text-[11px] leading-5 text-muted">شاخص کل با رشد {fa(1.2, 1)} درصدی به {fa(2148350)} واحد رسید و ارزش معاملات خرد از {fa(9)} هزار میلیارد تومان گذشت.</p>
            </div>
          </div>
        </div>

        {/* options */}
        <div className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface2/25 dark:bg-card">
          <Row title="اندازه متن" desc="اندازه همه نوشته‌ها و اعداد">
            <div className="flex w-64 shrink-0 items-center gap-3">
              <b className="text-xs text-muted">آ</b>
              <input type="range" min={MIN} max={MAX} step={1} value={px} onChange={(e) => setUi({ ...ui, size: +e.target.value })} aria-label="اندازه متن"
                className="range block min-w-0 flex-1" style={{ '--p': ((px - MIN) / (MAX - MIN)) * 100 + '%' }} />
              <b className="text-lg text-muted">آ</b>
              <span dir="ltr" className="num w-12 shrink-0 rounded-lg bg-surface2 py-1 text-center text-[11px]">{fa(px)}px</span>
            </div>
          </Row>
          <Row title="ضخامت متن" desc="ضخیم برای خوانایی در صفحه‌های کم‌نور">
            <Seg value={ui.weight} onChange={set('weight')} options={[['m', 'متوسط'], ['b', 'ضخیم']]} />
          </Row>
          <Row title="نمایش اعداد" desc="ارقام قیمت‌ها، درصدها و تاریخ‌ها">
            <Seg value={ui.digits} onChange={set('digits')} options={[['fa', 'فارسی ۱۲۳'], ['en', <>انگلیسی <Lat>123</Lat></>]]} />
          </Row>
          <Row title="پوسته" desc="رنگ کلی برنامه">
            <Seg value={!dark ? 'l' : navy ? 'n' : 'd'} onChange={(v) => { setDark(v !== 'l'); setNavy(v === 'n'); document.documentElement.classList.toggle('navy', v === 'n') }}
              options={[['d', 'مشکی', dot('bg-[#0A0A0C]')], ['n', 'سرمه‌ای', dot('bg-[#1B2A5C]')], ['l', 'روشن', dot('bg-white')]]} />
          </Row>
        </div>
      </div>
    </div>
  )
}

/* ---------- section store: nav in the app panel (right), content in the site panel (left) ---------- */
let sec = 'look'
const subs = new Set()
export const setSettingsSec = (k) => { sec = k; subs.forEach((f) => f()) }
const useSec = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => sec)

const I = (d) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
export const SECTIONS = [
  ['look', 'ظاهر برنامه', 'اندازه متن، ارقام، پوسته', I(<path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1-.8-1.4-.8-2.4 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3ZM7.5 11h.01M10 7h.01M15 7.5h.01" />)],
  ['notif', 'اعلان‌ها', 'هشدارها، پیام‌ها، ساعت سکوت', I(<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2ZM10 20a2 2 0 0 0 4 0" />)],
  ['data', 'نمایش داده‌ها', 'واحد قیمت، حجم، رنگ‌ها', I(<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />)],
  ['account', 'حساب کاربری', 'نام، شماره، ایمیل', I(<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0" />)],
  ['security', 'امنیت و دستگاه‌ها', 'ورود دومرحله‌ای، نشست‌ها', I(<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3ZM9 12l2 2 4-4" />)],
]

/* right panel */
export function SettingsNav({ openPage }) {
  const cur = useSec()
  return (
    <div className="space-y-1 p-3">
      {SECTIONS.map(([k, t, d, ic]) => {
        const on = cur === k
        return (
          <button key={k} onClick={() => { setSettingsSec(k); openPage() }} className={`relative flex w-full items-center gap-3 rounded-2xl p-3 text-right transition-colors ${on ? '' : 'hover:bg-surface2/60'}`}>
            {on && <motion.span layoutId="set-nav" transition={{ type: 'spring', stiffness: 500, damping: 40 }} className="absolute inset-0 rounded-2xl bg-brand/10 ring-1 ring-brand/40" />}
            <span className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-brand text-white' : 'bg-surface2 text-muted'}`}>{ic}</span>
            <span className="relative min-w-0 flex-1"><b className="block text-sm">{t}</b><span className="block truncate text-[11px] text-muted">{d}</span></span>
            <span className={`relative ${on ? 'text-brand-light' : 'text-muted/60'}`}>{I(<path d="m15 6-6 6 6 6" />)}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- small shared controls ---------- */
const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') } } catch { return d } }
function usePref(k, d) {
  const [v, setV] = useState(() => load(k, d))
  const set = (patch) => { const n = { ...v, ...patch }; setV(n); try { localStorage.setItem(k, JSON.stringify(n)) } catch {} }
  return [v, set]
}
const Toggle = ({ on, set, label }) => (
  <button onClick={() => set(!on)} aria-label={label} aria-pressed={on} className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${on ? 'justify-end bg-brand' : 'justify-start bg-line'}`}><motion.span className="h-5 w-5 rounded-full bg-white shadow" /></button>
)
const Card = ({ title, desc, children }) => (
  <section className="rounded-2xl border border-line bg-surface2/20">
    {title && <div className="border-b border-line px-5 py-3"><b className="text-sm">{title}</b>{desc && <p className="text-[11px] text-muted">{desc}</p>}</div>}
    <div className="divide-y divide-line/60">{children}</div>
  </section>
)
const Row = ({ t, d, children }) => (
  <div className="flex items-center gap-4 px-5 py-3"><div className="min-w-0 flex-1"><div className="text-sm">{t}</div>{d && <div className="text-[11px] text-muted">{d}</div>}</div>{children}</div>
)
const Seg = ({ value, set, opts }) => (
  <div className="seg !h-9">{opts.map(([k, t]) => <button key={k} onClick={() => set(k)} className={`seg-item !px-3 text-xs ${value === k ? 'btn-on' : ''}`}>{t}</button>)}</div>
)
const Head = ({ t, d, children }) => (
  <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold">{t}</h2><p className="text-xs text-muted">{d}</p></div>{children}</div>
)
const Page = ({ children }) => <div className="h-full overflow-hidden"><div className="mx-0 flex h-full flex-col gap-3 px-6 py-5">{children}</div></div>

function Notifications() {
  const [n, set] = usePref('set-notif', { alert: true, sms: false, inbox: true, ipo: true, news: false, sound: true, quiet: false, from: '23', to: '07' })
  const tg = (k) => <Toggle on={n[k]} set={(v) => { set({ [k]: v }); toast(v ? 'روشن شد' : 'خاموش شد', 'info') }} />
  return (
    <Page>
      <Head t="اعلان‌ها" d="انتخاب کنید درباره چه چیزهایی و چگونه باخبر شوید" />
      <div className="grid grid-cols-2 gap-3">
        <Card title="چه چیزهایی">
          <Row t="هشدارهای قیمت و دیده‌بان" d="وقتی شرط هشدار برقرار شد">{tg('alert')}</Row>
          <Row t="پاسخ پشتیبانی" d="پیام‌های شخصی صندوق پیام">{tg('inbox')}</Row>
          <Row t="عرضه اولیه" d="آگهی عرضه‌های جدید">{tg('ipo')}</Row>
          <Row t="اخبار مهم بازار" d="خلاصه روزانه و رویدادها">{tg('news')}</Row>
        </Card>
        <Card title="چگونه">
          <Row t="پیامک هشدارها" d="فقط در اشتراک نقره‌ای و بالاتر">{tg('sms')}</Row>
          <Row t="صدای اعلان" d="پخش صدا هنگام رسیدن هشدار">{tg('sound')}</Row>
          <Row t="ساعت سکوت" d="در این بازه اعلانی ارسال نمی‌شود">{tg('quiet')}</Row>
          <Row t="بازه سکوت" d={n.quiet ? 'فعال' : 'برای تنظیم، ساعت سکوت را روشن کنید'}>
            <div className={`num flex items-center gap-1.5 text-xs ${n.quiet ? '' : 'pointer-events-none opacity-40'}`}>
              از <Dropdown small value={n.from} onChange={(v) => set({ from: v })} options={Array.from({ length: 24 }, (_, h) => [String(h).padStart(2, '0'), fa(h) + ':۰۰'])} />
              تا <Dropdown small value={n.to} onChange={(v) => set({ to: v })} options={Array.from({ length: 24 }, (_, h) => [String(h).padStart(2, '0'), fa(h) + ':۰۰'])} />
            </div>
          </Row>
        </Card>
      </div>
    </Page>
  )
}

function DataDisplay() {
  const [d, set] = usePref('set-data', { unit: 'rial', vol: 'short', range: '1m', colors: 'gr', flash: true })
  const up = d.colors === 'gr' ? 'text-up' : 'text-down', dn = d.colors === 'gr' ? 'text-down' : 'text-up'
  return (
    <Page>
      <Head t="نمایش داده‌ها" d="قالب اعداد و نمودارها در کل برنامه" />
      <div className="grid grid-cols-[minmax(0,1fr)_260px] gap-3">
        <Card>
          <Row t="واحد قیمت" d="قیمت سهام به ریال یا تومان"><Seg value={d.unit} set={(v) => set({ unit: v })} opts={[['rial', 'ریال'], ['toman', 'تومان']]} /></Row>
          <Row t="نمایش حجم" d="خلاصه (M، B) یا عدد کامل"><Seg value={d.vol} set={(v) => set({ vol: v })} opts={[['short', 'خلاصه'], ['full', 'کامل']]} /></Row>
          <Row t="بازه پیش‌فرض نمودار" d="هنگام باز کردن نمودار نماد"><Seg value={d.range} set={(v) => set({ range: v })} opts={[['1d', 'روز'], ['1w', 'هفته'], ['1m', 'ماه'], ['1y', 'سال']]} /></Row>
          <Row t="رنگ صعود و نزول" d="رنگ‌بندی مثبت و منفی"><Seg value={d.colors} set={(v) => { set({ colors: v }); document.documentElement.classList.toggle('pal-bo', v === 'bo') }} opts={[['gr', 'سبز / قرمز'], ['bo', 'آبی / نارنجی']]} /></Row>
          <Row t="چشمک تغییر قیمت" d="هایلایت کوتاه هنگام تغییر قیمت در دیده‌بان"><Toggle on={d.flash} set={(v) => set({ flash: v })} /></Row>
        </Card>
        <div className="self-start rounded-2xl border border-line bg-surface2/30 p-4">
          <div className="mb-3 text-[11px] text-muted">نمونه</div>
          {[['فولاد', 6420, 2.84, 142.6], ['خودرو', 2864, -3.12, 310.2]].map(([s, p, c, v]) => (
            <div key={s} className="flex items-center justify-between border-b border-line/60 py-2 last:border-0">
              <div><b className="text-sm">{s}</b><div className="num text-[11px] text-muted">{d.vol === 'short' ? fa(v, 1) + ' M' : fa(Math.round(v * 1e6))}</div></div>
              <div className="text-left"><b className="num block text-sm">{fa(d.unit === 'rial' ? p : p / 10, d.unit === 'rial' ? 0 : 1)}</b><span dir="ltr" className={`num text-[11px] ${c > 0 ? up : dn}`}>{c > 0 ? '+' : ''}{fa(c, 2)}٪</span></div>
            </div>
          ))}
        </div>
      </div>
    </Page>
  )
}

const field = 'h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none transition-colors focus:border-brand'
function Account() {
  const sess = useSession()
  const [a, set] = usePref('set-account', { name: 'کاربر تحلیل‌گر', email: '' })
  const [f, setF] = useState(a)
  const okMail = !f.email || /^\S+@\S+\.\S+$/.test(f.email), dirty = f.name !== a.name || f.email !== a.email
  return (
    <Page>
      <Head t="حساب کاربری" d="اطلاعاتی که در برنامه و فاکتورها نمایش داده می‌شود">
        <button disabled={!dirty || !okMail || !f.name.trim()} onClick={() => { set(f); toast('اطلاعات حساب ذخیره شد') }} className="h-10 rounded-xl bg-brand px-5 text-sm font-bold text-white disabled:opacity-40">ذخیره تغییرات</button>
      </Head>
      <div className="grid grid-cols-[minmax(0,1fr)_260px] gap-3">
        <div className="space-y-4 rounded-2xl border border-line bg-surface2/20 p-5">
          <label className="block"><span className="mb-1.5 block text-xs text-muted">نام و نام خانوادگی</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} /></label>
          <label className="block"><span className="mb-1.5 block text-xs text-muted">شماره موبایل</span>
            <div className="relative"><input value="۰۹۱۲ ••• ۴۵۶۷" readOnly dir="ltr" className={field + ' num text-left text-muted'} /><span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-up/15 px-1.5 py-0.5 text-[10px] text-up">تأیید شده</span></div>
          </label>
          <label className="block"><span className="mb-1.5 block text-xs text-muted">ایمیل (اختیاری)</span><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@example.com" dir="ltr" className={field + (okMail ? '' : ' !border-down')} />
            {!okMail && <span className="mt-1 block text-[11px] text-down">ایمیل معتبر نیست</span>}</label>
        </div>
        <div className="self-start rounded-2xl border border-line bg-surface2/20 p-5 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-brand-light to-brand-dark text-lg font-bold text-white">{f.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join(' ') || '؟'}</span>
          <b className="mt-3 block">{f.name || 'بدون نام'}</b>
          {sess.plan === 'free' ? <span className="mt-1 inline-block rounded-md bg-brand/10 px-2 py-0.5 text-[11px] text-brand-light">بدون اشتراک</span> : <span className="mt-1 inline-block rounded-md bg-amber-400/15 px-2 py-0.5 text-[11px] text-amber-400">اشتراک {PLAN_NAMES[sess.plan]}</span>}
        </div>
      </div>
    </Page>
  )
}

function Security() {
  const [s, set] = usePref('set-sec', { twofa: false })
  const [ask, setAsk] = useState(null)
  const [devs, setDevs] = useState([['کروم · ویندوز', 'تهران · همین دستگاه', true], ['اپ اندروید', 'تهران · ۲ ساعت پیش'], ['سافاری · آیفون', 'اصفهان · ۳ روز پیش']])
  return (
    <Page>
      <Head t="امنیت و دستگاه‌ها" d="از حساب خود محافظت کنید" />
      <Card>
        <Row t="ورود دومرحله‌ای" d="علاوه بر رمز یک‌بارمصرف، کد پیامکی هم خواسته می‌شود"><Toggle on={s.twofa} set={(v) => { set({ twofa: v }); toast(v ? 'ورود دومرحله‌ای فعال شد' : 'ورود دومرحله‌ای غیرفعال شد', v ? 'success' : 'info') }} /></Row>
      </Card>
      <div className="rounded-2xl border border-line bg-surface2/25 dark:bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div><b className="text-sm">دستگاه‌های فعال</b><span className="mt-0.5 block text-xs text-muted"><span className="num">{fa(devs.length)}</span> دستگاه الان وارد حساب شما هستند</span></div>
          {devs.length > 1 && <button onClick={() => setAsk('all')} className="h-9 rounded-xl border border-down/30 px-3 text-xs font-bold text-down hover:bg-down/10">خروج از همه دستگاه‌های دیگر</button>}
        </div>
        <AnimatePresence initial={false}>{devs.map(([t, d, me]) => (
          <motion.div key={t} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0, height: 0 }} className="overflow-hidden">
            <div className={`flex items-center gap-4 border-b border-line/60 px-5 py-4 last:border-0 ${me ? 'bg-up/[.04]' : ''}`}>
              <span className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-xl ${me ? 'bg-up/15 text-up' : 'bg-surface2 text-muted'}`}>
                {/اندروید|آیفون/.test(t)
                  ? <svg strokeLinejoin="round" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg>
                  : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>}
                {me && <i className="absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-surface bg-up" />}
              </span>
              <div className="min-w-0 flex-1">
                <b className="flex items-center gap-2 text-sm">{t}{me && <span className="rounded-md bg-up/15 px-1.5 py-0.5 text-[10px] font-medium text-up">این دستگاه</span>}</b>
                <span className="mt-1 flex items-center gap-1.5 text-xs text-muted"><svg strokeLinejoin="round" strokeLinecap="round" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.3" /></svg>{d.split(' · ')[0]}<i className="opacity-40">·</i>{me ? <span className="text-up">آنلاین</span> : <span>آخرین فعالیت {d.split(' · ')[1]}</span>}</span>
              </div>
              {!me && <button onClick={() => setAsk(t)} className="h-9 rounded-xl border border-line px-4 text-xs text-muted transition-colors hover:border-down/50 hover:bg-down/10 hover:text-down">خروج</button>}
            </div>
          </motion.div>
        ))}</AnimatePresence>
      </div>
      <p className="text-[11px] leading-5 text-muted">دستگاهی را نمی‌شناسید؟ از آن خارج شوید و ورود دومرحله‌ای را فعال کنید.</p>
      <Modal open={!!ask} onClose={() => setAsk(null)} title={ask === 'all' ? 'خروج از همه دستگاه‌ها' : 'خروج از دستگاه'}
        actions={<button onClick={() => { if (ask === 'all') { setDevs((l) => l.filter((x) => x[2])); toast('از همه دستگاه‌های دیگر خارج شدید', 'info') } else { setDevs((l) => l.filter((x) => x[0] !== ask)); toast('از دستگاه خارج شد', 'info') } setAsk(null) }} className="h-10 flex-1 rounded-xl bg-down text-sm font-bold text-white hover:opacity-90">خروج</button>}>
        <p className="text-sm leading-7">{ask === 'all' ? 'حساب شما در همه دستگاه‌ها به جز این دستگاه بسته می‌شود.' : <>حساب شما در «{ask}» بسته می‌شود و برای ورود دوباره کد تأیید لازم است.</>}</p>
      </Modal>
    </Page>
  )
}

export default function Settings(props) {
  const cur = useSec()
  return (
    <AnimatePresence mode="wait">
      <motion.div key={cur} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .15 }} className="h-full">
        {cur === 'look' ? <Appearance {...props} /> : cur === 'notif' ? <Notifications /> : cur === 'data' ? <DataDisplay /> : cur === 'account' ? <Account /> : <Security />}
      </motion.div>
    </AnimatePresence>
  )
}
