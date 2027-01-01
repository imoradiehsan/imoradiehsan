import { FAB_TEXT, FabBar, useFabHidden } from './Fab'
import { useEffect, useMemo, useState, useSyncExternalStore , useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa, digits } from '../data/market'
import { Modal } from './SitePanel'
import { Dialog } from './Watchlist'
import { toast } from './Toast'
import EmptyState from './Empty'

const faD = digits
const T = (n) => fa(n) + ' تومان'
const primary = 'h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white shadow-glow disabled:opacity-40 disabled:shadow-none'
const ghost = 'h-11 flex-1 rounded-xl border border-line text-sm hover:bg-surface2'
const field = 'h-11 w-full rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none placeholder:text-muted focus:border-brand/60'
const Ico = ({ d, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>

/* ================= Credit ================= */
const AMOUNTS = [100000, 250000, 500000, 1000000]
export const TX = [
  { t: 'خرید فیلتر «ورود پول هوشمند»', a: -120000, d: '۱۴۰۵/۰۹/۰۲' },
  { t: 'افزایش اعتبار', a: 250000, d: '۱۴۰۵/۰۸/۲۸' },
  { t: 'درآمد فروش استراتژی', a: 45000, d: '۱۴۰۵/۰۸/۱۵' },
  { t: 'تسویه حساب', a: -175000, d: '۱۴۰۵/۰۸/۰۱' },
  { t: 'خرید اشتراک طلایی ماهانه', a: -390000, d: '۱۴۰۵/۰۷/۲۴' },
  { t: 'افزایش اعتبار', a: 500000, d: '۱۴۰۵/۰۷/۲۰' },
  { t: 'درآمد فروش فیلتر', a: 30000, d: '۱۴۰۵/۰۷/۱۱' },
  { t: 'خرید استراتژی «شکست مقاومت»', a: -80000, d: '۱۴۰۵/۰۶/۳۰' },
  { t: 'پاداش معرفی دوستان', a: 50000, d: '۱۴۰۵/۰۶/۲۲' },
  { t: 'افزایش اعتبار', a: 100000, d: '۱۴۰۵/۰۶/۰۵' },
  { t: 'خرید فیلتر «حجم مشکوک»', a: -60000, d: '۱۴۰۵/۰۵/۲۸' },
  { t: 'درآمد فروش استراتژی', a: 45000, d: '۱۴۰۵/۰۵/۱۲' },
]
export const TxRow = ({ x }) => (
  <div className="flex items-center gap-3 py-3">
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${x.a > 0 ? 'bg-up/10 text-up' : 'bg-down/10 text-down'}`}><Ico s={16} d={x.a > 0 ? <path d="M12 19V5M5 12l7-7 7 7" /> : <path d="M12 5v14M19 12l-7 7-7-7" />} /></span>
    <span className="min-w-0 flex-1"><b className="block truncate text-xs">{x.t}</b><span className="num text-[11px] text-muted">{x.d}</span></span>
    <b className={`num text-xs ${x.a > 0 ? 'text-up' : 'text-down'}`} dir="ltr">{x.a > 0 ? '+' : '−'}{fa(Math.abs(x.a))}</b>
  </div>
)
const SUBC = [['اشتراک برنزی ۱ ماهه', 140000], ['اشتراک نقره‌ای ۱ ماهه', 280000], ['اشتراک طلایی ۱ ماهه', 560000]]
export function Credit({ openSub }) {
  const [bal, setBal] = useState(0), [m, setM] = useState(null), [who, setWho] = useState({ n: '', c: '', b: '' }), [pick, setPick] = useState(0), [amt, setAmt] = useState(250000), [iban, setIban] = useState(''), [out, setOut] = useState(''), [txf, setTxf] = useState('all')
  const sheba = iban.replace(/\s/g, '').toUpperCase(), okSheba = /^(IR)?\d{24}$/.test(sheba)
  const extras = [
    ['pending', 'تکمیل پرداخت قبلی', 'مبلغ از حساب کسر شده ولی اعتبار افزایش نیافته؟', 'bg-down/10 text-down', <path key="a" d="M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01" />],
    ['settle', 'تسویه حساب', 'ارسال درخواست تسویه اعتبار به حساب بانکی', 'bg-up/10 text-up', <path key="b" d="M3 10h18M5 10V20h14V10M12 4 3 10h18L12 4ZM9 14v3M15 14v3" />],
    ['sub', 'خرید اشتراک', 'با اعتبار خود اشتراک ماهانه بخرید', 'bg-amber-400/10 text-amber-400', <path key="c" d="M3 4h2l2.4 11h11l2-8H6.2M10 20h.01M17 20h.01" />],
  ]
  return (
    <div className="scroll-y h-full">
      <div className="grid gap-5 px-6 pb-6 pt-2">
        <div className="space-y-5">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-brand-light to-brand-dark p-6 text-white shadow-glow">
            <div aria-hidden className="absolute -left-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
            <div className="text-sm opacity-80">میزان اعتبار</div>
            <div className="mt-1 flex items-baseline gap-2"><span className="num text-4xl font-black">{fa(bal)}</span><span className="text-sm opacity-80">تومان</span></div>
            <p className="mt-3 max-w-md text-xs leading-6 opacity-80">با اعتبار می‌توانید فیلترها و استراتژی‌هایی را که سایر کاربران در فروشگاه گذاشته‌اند بخرید، یا اشتراک تهیه کنید.</p>
            <button onClick={() => setM('topup')} className="mt-4 h-10 rounded-xl bg-white px-5 text-sm font-bold text-brand-dark">+ افزایش اعتبار</button>
          </motion.div>
          <div>
            <h3 className="mb-3 font-bold">سایر امکانات</h3>
            <div className="grid gap-3 md:grid-cols-3">{extras.map(([k, t, d, tone, ic]) => (
              <button key={k} onClick={() => setM(k === 'sub' ? 'subc' : k)} className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface2/20 p-4 text-right transition-colors hover:border-brand/40">
                <span className="flex items-center justify-between"><span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}><Ico d={ic} s={20} /></span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-surface2 text-muted transition-all group-hover:-translate-x-1 group-hover:bg-brand group-hover:text-white"><Ico s={16} d={<path d="m15 6-6 6 6 6" />} /></span></span>
                <span><b className="block text-sm">{t}</b><span className="text-xs leading-5 text-muted">{d}</span></span>
              </button>
            ))}</div>
          </div>
        </div>
      </div>

      <Modal side open={m === 'tx'} onClose={() => setM(null)} title="همه تراکنش‌ها">
        <div className="seg mb-3">{[['all', 'همه'], ['in', 'واریز'], ['out', 'برداشت']].map(([k, t]) => <button key={k} onClick={() => setTxf(k)} className={`seg-item flex-1 ${txf === k ? 'btn-on' : ''}`}>{t}</button>)}</div>
        <div className="scroll-y max-h-[55vh] divide-y divide-line/60 pl-1">{TX.filter((x) => txf === 'all' || (txf === 'in' ? x.a > 0 : x.a < 0)).map((x, i) => <TxRow key={i} x={x} />)}</div>
      </Modal>
      <Modal side open={m === 'topup'} onClose={() => setM(null)} title="افزایش اعتبار"
        actions={<button disabled={amt < 10000} onClick={() => { setBal((b) => b + amt); setM(null); toast(`اعتبار ${T(amt)} افزایش یافت`) }} className={primary}>پرداخت {T(amt)}</button>}>
        <div className="grid grid-cols-2 gap-2">{AMOUNTS.map((a) => (
          <button key={a} onClick={() => setAmt(a)} className={`num h-12 rounded-xl border text-sm transition-colors ${amt === a ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line hover:border-brand/40'}`}>{T(a)}</button>
        ))}</div>
        <label className="mt-4 block text-xs text-muted">مبلغ دلخواه (تومان)</label>
        <input value={amt ? faD(amt.toLocaleString('en-US')) : ''} onChange={(e) => setAmt(+e.target.value.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '') || 0)} inputMode="numeric" dir="ltr" className={field + ' num mt-1 text-center'} />
        {amt > 0 && amt < 10000 && <span className="mt-1 block text-[11px] text-down">حداقل مبلغ ۱۰٬۰۰۰ تومان است</span>}
      </Modal>
      <Modal side open={m === 'pending'} onClose={() => setM(null)} title="تکمیل پرداخت قبلی"
        actions={<><button onClick={() => setM(null)} className={ghost}>خیر</button><button onClick={() => { setM(null); toast('در حال بررسی تراکنش… نتیجه را اعلان می‌کنیم', 'info') }} className={primary}>بله</button></>}>
        <p className="text-sm leading-7">این گزینه فقط زمانی کاربرد دارد که مبلغ از حساب شما کسر شده ولی اعتبارتان افزایش نیافته است. اگر پیام «پرداخت قبلی وجود ندارد» را دیدید، حداکثر تا ۷۲ ساعت مبلغ به حسابتان بازمی‌گردد.</p>
      </Modal>
      <Modal side open={m === 'settle'} onClose={() => setM(null)} title="تسویه حساب"
        actions={<><button disabled={!okSheba || !who.n || who.c.length !== 10 || !who.b} onClick={() => { setM(null); toast('درخواست تسویه ثبت شد') }} className={primary}>تسویه حساب</button><button onClick={() => setM(null)} className={ghost}>انصراف</button></>}>
        <div className="space-y-3 text-sm">
          <p className="leading-7 text-muted">در صورتی که میزان اعتبار شما به ۱۰۰ هزار تومان رسیده باشد می‌توانید با وارد کردن اطلاعات زیر، درخواست تسویه ارسال کنید.</p>
          <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2.5 text-xs leading-6 text-amber-400">درخواست‌های تسویه فقط ماهی یک مرتبه و حداکثر تا روز پنجم ماه واریز خواهد شد.</div>
          {bal < 100000 && <div className="flex justify-between rounded-xl bg-surface2/50 px-3 py-2.5 text-xs"><span className="text-muted">اعتبار فعلی</span><b className="num">{T(bal)}</b></div>}
          <input value={who.n} onChange={(e) => setWho({ ...who, n: e.target.value })} placeholder="نام و نام خانوادگی" className={field} />
          <input value={who.c} onChange={(e) => setWho({ ...who, c: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="کد ملی" inputMode="numeric" className={field} />
          <input value={who.b} onChange={(e) => setWho({ ...who, b: e.target.value })} placeholder="تاریخ تولد (مثلاً ۱۳۷۰/۰۵/۱۲)" className={field} />
          <div><input value={iban} onChange={(e) => setIban(e.target.value)} placeholder="شماره شبا" dir="ltr" className={field + ' num text-right'} />
            {iban && !okSheba && <span className="mt-1 block text-[11px] text-down">شماره شبا باید ۲۴ رقم باشد</span>}</div>
        </div>
      </Modal>
      <Modal side open={m === 'subc'} onClose={() => setM(null)} title="خرید اشتراک با اعتبار"
        actions={<><button onClick={() => { const pl = SUBC[pick]; if (bal < pl[1]) { toast('اعتبار شما کافی نیست', 'info'); return } setBal((v) => v - pl[1]); setM(null); toast(`${pl[0]} فعال شد`) }} className={primary}>خرید اشتراک</button><button onClick={() => setM(null)} className={ghost}>انصراف</button></>}>
        <p className="mb-3 text-sm text-muted">اشتراک مورد نظر خود را انتخاب نمایید:</p>
        <div className="space-y-2">{SUBC.map(([t, pr], i) => (
          <button key={t} onClick={() => setPick(i)} className={`flex h-14 w-full items-center gap-3 rounded-xl border px-4 text-sm transition-colors ${pick === i ? 'border-brand bg-brand/10' : 'border-line hover:border-brand/40'}`}>
            <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${pick === i ? 'border-brand' : 'border-muted'}`}>{pick === i && <i className="h-2.5 w-2.5 rounded-full bg-brand" />}</span>
            <b className="flex-1 text-right">{t}</b><span className="num text-muted">{T(pr)}</span>
          </button>))}</div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-brand-light"><svg strokeLinejoin="round" strokeLinecap="round" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>به مبالغ فوق ۱۰٪ مالیات بر ارزش افزوده اضافه می‌گردد.</p>
      </Modal>
    </div>
  )
}

/* ================= Inbox ================= */
const MSGS = [
  { id: 1, box: 'pub', cat: 'عرضه اولیه', d: '۱۴۰۵/۰۹/۱۴ - ۱۵:۳۰', fresh: true, by: 'تحلیل‌گر بورس', up: 151, down: 33, body: 'آگهی عرضه اولیه سهام شرکت «توسعه صنعتی تراکتورسازی ایران»\nنماد: ختوسعه\nحداکثر سهام قابل خرید: ۸۵۰ سهم\nقیمت ارزش‌گذاری: ۳٬۵۱۶ ریال\nقیمت عرضه: قیمت کشف‌شده در مرحله اول\nزمان عرضه: روز چهارشنبه ۱۴۰۵/۰۹/۱۸\nروش عرضه: ترکیبی و طی دو مرحله' },
  { id: 2, box: 'pub', cat: '🔥 بزرگ‌ترین به‌روزرسانی تا امروز', d: '۱۴۰۵/۰۹/۱۰ - ۱۶:۳۰', fresh: true, by: 'تحلیل‌گر بورس', up: 770, down: 64, body: '🤫 فردا یک اتفاق بزرگ در راه است…\n\nچیزی که تا امروز باید برایش سراغ چند سایت دیگر می‌رفتید و اشتراک جداگانه می‌خریدید، از فردا یک‌جا در همین برنامه است.\n\nیک راهنمایی کوچک: این بار فقط قیمت و نمودار نیست، پشت‌پرده‌ی هر سهم را هم می‌بینید. 📊\n\n⏳ فردا را از دست ندهید.' },
  { id: 3, box: 'pub', cat: 'عرضه اولیه', d: '۱۴۰۵/۰۹/۰۱ - ۲۰:۵۰', by: 'تحلیل‌گر بورس', up: 40, down: 3, body: 'آگهی عرضه اولیه سهام شرکت «مهندسی توسعه آب آسیا» نماد: آب. حداکثر سهم هر کد: ۳۰۰ سهم.' },
  { id: 4, box: 'pub', cat: 'نمایشگاه صنعت مالی', d: '۱۴۰۵/۰۸/۲۶ - ۲۱:۴۵', by: 'تحلیل‌گر بورس', up: 40, down: 3, body: 'تحلیل‌گر بورس در هجدهمین نمایشگاه بین‌المللی صنعت مالی 🚀 یک روز با ما باشید؛ سالن ۳۸، غرفه ۱۲.' },
  { id: 5, box: 'pub', cat: 'عرضه اولیه', d: '۱۴۰۵/۰۸/۲۳ - ۲۱:۱۵', by: 'تحلیل‌گر بورس', up: 40, down: 3, body: 'آگهی عرضه اولیه سهام شرکت «مس کاوان نماد» نماد: کاوان. حداکثر سهم هر کد: ۲۰۰ سهم.' },
  { id: 6, box: 'me', cat: 'پاسخ', d: '۱۴۰۴/۰۵/۱۲ - ۱۷:۰۵', q: 'آموزش پول هوشمند کجاست؟', by: 'پشتیبان ۱۰۴', up: 0, down: 0, body: 'از منوی سمت راست وارد قسمت آموزش شوید https://www.tgbourse.com/education\nسپس از تب بالا گزینه «قابلیت‌های برنامه» را انتخاب کنید. آموزش «نحوه تشخیص ورود پول هوشمند و کد به کد» را مطالعه بفرمایید.' },
  { id: 7, box: 'me', cat: 'پاسخ', d: '۱۴۰۴/۰۵/۱۲ - ۱۶:۰۵', q: 'قیمت اشتراک‌ها؟', by: 'پشتیبان ۱۰۴', up: 0, down: 0, body: 'با سلام، بر روی لینک زیر کلیک کنید: https://hooshdadeh.ir/bourse/pricing.html' },
  { id: 8, box: 'me', cat: 'تبلیغ', d: '۱۴۰۴/۰۴/۲۳ - ۱۲:۵۳', body: 'مدیران محترم ساختمان‌های مسکونی و تجاری، اگر مدیریت ساختمان به عهده شماست، با اپ جدید ما شارژ و هزینه‌ها را ساده مدیریت کنید.' },
  { id: 9, box: 'me', cat: 'سامانه معاملات طلا', d: '۱۴۰۳/۰۸/۰۲ - ۰۸:۴۴', body: 'با سلام؛ نسخه جدید تحلیل‌گر بورس همراه با رونمایی از سامانه معاملات طلا منتشر شد.' },
]
const linkify = (t) => t.split(/(https?:\/\/\S+)/g).map((p, i) => (/^https?:/.test(p) ? <a key={i} href={p} target="_blank" rel="noreferrer" className="break-all text-brand-light underline" dir="ltr">{p}</a> : p))

/* shared inbox store: list lives in the app panel (right), the open message in the site panel (left) */
let ib = { list: MSGS, box: 'pub', sel: null, vote: {} }
const subs = new Set()
const setIb = (f) => { ib = { ...ib, ...(typeof f === 'function' ? f(ib) : f) }; subs.forEach((l) => l()) }
export const useInbox = () => useSyncExternalStore((l) => (subs.add(l), () => subs.delete(l)), () => ib)
export const selectInboxMsg = (id) => setIb((s) => ({ box: s.list.find((m) => m.id === id)?.box || s.box, sel: id }))
// support page: which of my requests is open in the left panel (null = the new-request form)
let supSel = null; const supSubs = new Set()
export const setSupSel = (id) => { supSel = id; if (id != null) selectInboxMsg(id); supSubs.forEach((l) => l()) }
export const useSupSel = () => useSyncExternalStore((l) => (supSubs.add(l), () => supSubs.delete(l)), () => supSel)
export const inboxUnread = (st) => st.list.filter((m) => m.fresh).length

/* right panel: tabs + message list */
export function InboxList({ openMsg, openSupport }) {
  const st = useInbox(), { list, box, sel } = st
  const items = list.filter((m) => m.box === box), unread = (b) => list.filter((m) => m.box === b && m.fresh).length
  const pick = (m) => { setIb((s) => ({ sel: m.id, list: s.list.map((x) => (x.id === m.id ? { ...x, fresh: false } : x)) })); openMsg() }
  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className="grid shrink-0 grid-cols-2 border-b border-line">
        {[['pub', 'عمومی'], ['me', 'شخصی']].map(([k, t]) => (
          <button key={k} onClick={() => setIb({ box: k, sel: null })} className={`relative flex items-center justify-center gap-1.5 h-12 text-sm ${box === k ? 'font-bold text-ink' : 'text-muted hover:text-ink'}`}>
            {t}{unread(k) > 0 && <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">{fa(unread(k))}</span>}
            {box === k && <motion.span layoutId="ib-sub" className="absolute inset-x-8 -bottom-px h-0.5 rounded-full bg-brand-light" />}
          </button>
        ))}
      </div>
      <div className="scroll-y min-h-0 flex-1 p-2 pb-24">
        {items.map((m) => {
          const on = sel === m.id
          return (
            <button key={m.id} onClick={() => pick(m)} className={`relative mb-1 block w-full rounded-2xl p-3 text-right transition-colors ${on ? 'bg-brand/10 ring-1 ring-brand/40' : 'hover:bg-surface2/60'}`}>
              <div className="flex items-center gap-2">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[11px] font-bold ${m.box === 'me' && m.by ? 'bg-up/10 text-up' : 'bg-brand/10 text-brand-light'}`}>{m.box === 'me' && m.by ? <Ico s={16} d={<path d="M4 5h16v11H8l-4 4V5Z" />} /> : <Ico s={16} d={<path d="M4 10v4h3l5 4V6L7 10H4ZM16 9a4 4 0 0 1 0 6" />} />}</span>
                <b className={`min-w-0 flex-1 truncate text-sm ${m.fresh ? '' : 'font-medium text-ink/90'}`}>{m.cat}</b>
                {m.fresh && <i className="h-2 w-2 shrink-0 rounded-full bg-brand-light" />}
              </div>
              <p className="mt-1.5 line-clamp-2 pr-10 text-xs leading-5 text-muted">{m.q ? `پرسش شما: ${m.q}` : m.body}</p>
              <span className="num mt-1 block pr-10 text-[10px] text-muted/80">{m.d}</span>
            </button>
          )
        })}
        {!items.length && <EmptyState icon="inbox" t="پیامی ندارید" d="پیام‌های عمومی و پاسخ‌های پشتیبانی اینجا نمایش داده می‌شوند" />}
      </div>
      {/* FAB: new message to support */}
      <InboxFab onClick={openSupport} />
    </div>
  )
}

/* left panel: the open message */
export function InboxView({ openSupport }) {
  const st = useInbox(), { list, sel, vote, box } = st
  const [del, setDel] = useState(null)
  // default to the first message of the open tab
  const cur = list.find((m) => m.id === sel && m.box === box) || list.find((m) => m.box === box)
  useEffect(() => { if (cur && (cur.id !== sel || cur.fresh)) setIb((s) => ({ sel: cur.id, list: s.list.map((x) => (x.id === cur.id ? { ...x, fresh: false } : x)) })) }, [cur?.id])
  if (!cur) return (
    <div className="grid h-full place-items-center p-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand/10 text-brand-light"><Ico s={30} d={<path d="M3 7l9 6 9-6M4 5h16v14H4z" />} /></span>
        <b className="mt-4 block">صندوق {box === 'me' ? 'شخصی' : 'عمومی'} خالی است</b>
        <p className="mt-1 text-xs leading-6 text-muted">فعلاً پیامی ندارید. پیام‌های جدید اینجا نمایش داده می‌شوند.</p>
      </div>
    </div>
  )
  const mine = vote[cur.id], up = (cur.up || 0) + (mine === 'up'), down = (cur.down || 0) + (mine === 'down'), tot = up + down
  const setVote = (k) => { setIb((s) => ({ vote: { ...s.vote, [cur.id]: mine === k ? null : k } })); if (mine !== k) toast(k === 'up' ? 'خوشحالیم که مفید بود' : 'ممنون؛ بازخوردتان ثبت شد') }
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.article key={cur.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .18 }} className="scroll-y h-full">
          <div className="px-8 pb-6 pt-2">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-extrabold">{cur.cat}</h2>
                <div className="num mt-1 flex flex-wrap items-center gap-2 text-xs text-muted"><span>{cur.d}</span>{cur.by && <><i className="h-1 w-1 rounded-full bg-muted" /><span>ارسال توسط <b className="text-ink">{cur.by}</b></span></>}</div>
              </div>
              {cur.box === 'me' && <button onClick={() => setDel(cur.id)} title="حذف پیام" className="grid h-9 w-9 place-items-center rounded-xl border border-line text-muted hover:border-down/40 hover:bg-down/10 hover:text-down"><Ico s={17} d={<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />} /></button>}
            </div>
            {cur.q && <div className="mt-5 rounded-2xl bg-surface2/50 p-4 text-sm"><span className="mb-1 block text-[11px] text-muted">پرسش شما</span>{cur.q}</div>}
            <div className={`mt-5 whitespace-pre-line text-sm leading-8 ${cur.q ? 'rounded-2xl border border-up/25 bg-up/5 p-4' : ''}`}>{cur.q && <span className="mb-1 block text-[11px] text-up">پاسخ پشتیبانی</span>}{linkify(cur.body)}</div>

            {cur.by && (
              <div className="mt-6 rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between gap-3">
                  <b className="text-sm">{cur.q ? 'این پاسخ مشکل شما را حل کرد؟' : 'این پیام برایتان مفید بود؟'}</b>
                  {tot > 0 && <span className="num text-[11px] text-muted">{fa(tot)} رأی</span>}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[['up', cur.q ? 'بله، حل شد' : 'مفید بود', up, 'up', <path key="u" d="M7 10v11H3V10h4Zm0 0 4-8a3 3 0 0 1 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7" />],
                    ['down', cur.q ? 'نه، هنوز مشکل دارم' : 'مفید نبود', down, 'down', <path key="d" d="M17 14V3h4v11h-4Zm0 0-4 8a3 3 0 0 1-3-3v-4H4a2 2 0 0 1-2-2.3l1.4-8A2 2 0 0 1 5.4 3H17" />]].map(([k, label, n, tone, d]) => {
                    const on = mine === k
                    return (
                      <motion.button key={k} whileTap={{ scale: .96 }} onClick={() => setVote(k)}
                        className={`relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl border text-sm transition-colors ${on ? (tone === 'up' ? 'border-up bg-up/15 font-bold text-up' : 'border-down bg-down/15 font-bold text-down') : 'border-line text-muted hover:border-muted/50 hover:text-ink'}`}>
                        <Ico s={17} d={d} />{label}{n > 0 && <span className="num text-xs opacity-70">{fa(n)}</span>}
                      </motion.button>
                    )
                  })}
                </div>
                {tot > 0 && <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-down/40"><motion.i animate={{ width: (up / tot) * 100 + '%' }} className="block h-full bg-up" /></div>}
                {cur.q && mine === 'down' && <button onClick={openSupport} className="mt-3 w-full rounded-xl bg-brand/10 py-2.5 text-xs font-bold text-brand-light hover:bg-brand/15">ادامه گفت‌وگو با پشتیبانی</button>}
              </div>
            )}
          </div>
        </motion.article>
      </AnimatePresence>
      <Dialog open={del != null} title="حذف پیام" text="آیا از حذف پیام مطمئن هستید؟" okText="حذف" danger
        onOk={() => { setIb((s) => ({ list: s.list.filter((m) => m.id !== del), sel: null })); setDel(null); toast('پیام حذف شد', 'info') }} onCancel={() => setDel(null)} />
    </>
  )
}

/* ================= Support ================= */
export function Support({ done }) {
  const sel = useSupSel()
  if (sel != null) return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-line px-8 py-3">
        <b className="text-sm text-muted">درخواست‌های من</b>
        <button onClick={() => setSupSel(null)} className="btn !h-9"><Ico s={16} d={<path d="M12 5v14M5 12h14" />} />درخواست جدید</button>
      </div>
      <div className="min-h-0 flex-1"><InboxView openSupport={() => setSupSel(null)} /></div>
    </div>
  )
  return <SupportForm done={done} />
}
function SupportForm({ done }) {
  const [f, setF] = useState({ name: '', phone: '', msg: '' }), [imgs, setImgs] = useState([null, null, null]), [sending, setSending] = useState(false), [touched, setTouched] = useState({})
  const phone = f.phone.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '')
  const errs = { name: f.name.trim().length < 3 && 'نام را کامل وارد کنید', phone: !/^09\d{9}$/.test(phone) && 'شماره موبایل ۱۱ رقمی و با ۰۹ شروع شود', msg: f.msg.trim().length < 10 && 'پیام حداقل ۱۰ حرف باشد' }
  const ok = !errs.name && !errs.phone && !errs.msg
  const pick = (i, file) => { if (!file) return; if (file.size > 5e6) return toast('حجم تصویر حداکثر ۵ مگابایت', 'error'); const url = URL.createObjectURL(file); setImgs((a) => a.map((x, j) => (j === i ? url : x))) }
  const send = () => { setTouched({ name: 1, phone: 1, msg: 1 }); if (!ok) return; setSending(true); setTimeout(() => { setSending(false); toast('پیام شما ارسال شد؛ پاسخ را در صندوق پیام می‌بینید'); done?.() }, 900) }
  const F = (k, label, el) => (
    <div><label className="mb-1.5 block text-xs font-bold">{label}</label>{el}
      {touched[k] && errs[k] && <span className="mt-1 block text-[11px] text-down">{errs[k]}</span>}</div>
  )
  const [topic, setTopic] = useState('اشتراک و پرداخت')
  const shots = imgs.filter(Boolean)
  return (
    <div className="scroll-y h-full">
      <div className="px-6 pb-10 pt-2">
        <h1 className="text-xl font-bold">چطور می‌توانیم کمک کنیم؟</h1>
        <p className="mt-1.5 text-sm text-muted">پاسخ در صندوق پیام برایتان می‌آید؛ معمولاً کمتر از ۲۴ ساعت · شنبه تا چهارشنبه، ۸ تا ۲۰</p>
        <div className="mt-6 space-y-5">
          <div><label className="mb-2 block text-xs font-bold">موضوع</label>
            <div className="flex flex-wrap gap-2">{['اشتراک و پرداخت', 'ابزارها و سیگنال‌ها', 'گزارش خطا', 'پیشنهاد'].map((t) => (
              <button key={t} onClick={() => setTopic(t)} className={`h-9 rounded-xl border px-3.5 text-sm transition-colors ${topic === t ? 'border-brand bg-brand/10 font-bold text-brand-light' : 'border-line text-muted hover:text-ink'}`}>{t}</button>))}</div></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {F('name', 'نام و نام خانوادگی', <input value={f.name} onBlur={() => setTouched({ ...touched, name: 1 })} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="مثلاً احسان مرادی" className={field} />)}
            {F('phone', 'شماره تماس', <input value={f.phone} onBlur={() => setTouched({ ...touched, phone: 1 })} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" placeholder="۰۹۱۲۰۰۰۰۰۰۰" dir="ltr" className={field + ' num text-right'} />)}
          </div>
          {F('msg', 'پیام', <div className="rounded-xl border border-line bg-surface2/40 transition-colors focus-within:border-brand">
            <textarea value={f.msg} onBlur={() => setTouched({ ...touched, msg: 1 })} onChange={(e) => setF({ ...f, msg: e.target.value.slice(0, 1000) })} rows={6} placeholder="سوال، انتقاد یا پیشنهادتان را بنویسید…" className="block w-full resize-none bg-transparent px-3.5 py-3 text-sm leading-7 outline-none placeholder:text-muted" />
            <div className="flex items-center gap-2 border-t border-line px-2 py-1.5">
              {shots.length < 3 && <label title="افزودن تصویر (تا ۵ مگابایت)" className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs text-muted hover:bg-surface2 hover:text-ink">
                <Ico s={16} d={<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 16 5-5 4 4 3-3 6 6M15 9h.01" /></>} />افزودن تصویر
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pick(imgs.indexOf(null), e.target.files?.[0])} /></label>}
              {imgs.map((u, i) => u && <span key={i} className="relative h-8 w-8 overflow-hidden rounded-lg ring-1 ring-line"><img src={u} alt="" className="h-full w-full object-cover" />
                <button onClick={() => setImgs((a) => a.map((x, j) => (j === i ? null : x)))} aria-label="حذف تصویر" className="absolute inset-0 grid place-items-center bg-black/50 text-white opacity-0 hover:opacity-100"><Ico s={12} d={<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />} /></button></span>)}
              <span className="num mr-auto text-[11px] text-muted">{fa(f.msg.length)} / ۱۰۰۰</span>
            </div>
          </div>)}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-muted">جوابتان شاید در <button onClick={() => window.dispatchEvent(new CustomEvent('open-page', { detail: 'faq' }))} className="text-brand-light hover:underline">سوالات متداول</button> باشد</span>
            <motion.button whileTap={{ scale: .98 }} onClick={send} disabled={sending} className={primary + ' !flex-none px-10'}>{sending ? 'در حال ارسال…' : 'ارسال پیام'}</motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}

function InboxFab({ onClick }) {
  const ref = useRef(null), hidden = useFabHidden(ref)
  return <span ref={ref} className="contents"><FabBar hidden={hidden} className="left-5"><button onClick={onClick} className={FAB_TEXT}><Ico s={18} d={<path d="M4 5h16v11H8l-4 4V5ZM12 8v5M9.5 10.5h5" />} />پیام به پشتیبانی</button></FabBar></span>
}
