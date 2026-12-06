import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa, digits } from '../data/market'
import { Modal } from './SitePanel'
import { Dialog } from './Watchlist'
import { toast } from './Toast'

const faD = digits
const T = (n) => fa(n) + ' تومان'
const primary = 'h-11 flex-1 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark text-sm font-bold text-white shadow-glow disabled:opacity-40 disabled:shadow-none'
const ghost = 'h-11 flex-1 rounded-xl border border-line text-sm hover:bg-surface2'
const field = 'h-11 w-full rounded-xl border border-line bg-surface2/40 px-3 text-sm outline-none placeholder:text-muted focus:border-brand/60'
const Ico = ({ d, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>

/* ================= Credit ================= */
const AMOUNTS = [100000, 250000, 500000, 1000000]
const TX = [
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
const TxRow = ({ x }) => (
  <div className="flex items-center gap-3 py-3">
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${x.a > 0 ? 'bg-up/10 text-up' : 'bg-down/10 text-down'}`}><Ico s={16} d={x.a > 0 ? <path d="M12 19V5M5 12l7-7 7 7" /> : <path d="M12 5v14M19 12l-7 7-7-7" />} /></span>
    <span className="min-w-0 flex-1"><b className="block truncate text-xs">{x.t}</b><span className="num text-[11px] text-muted">{x.d}</span></span>
    <b className={`num text-xs ${x.a > 0 ? 'text-up' : 'text-down'}`} dir="ltr">{x.a > 0 ? '+' : '−'}{fa(Math.abs(x.a))}</b>
  </div>
)
export function Credit({ openSub }) {
  const [bal, setBal] = useState(0), [m, setM] = useState(null), [amt, setAmt] = useState(250000), [iban, setIban] = useState(''), [out, setOut] = useState(''), [txf, setTxf] = useState('all')
  const sheba = iban.replace(/\s/g, '').toUpperCase(), okSheba = /^(IR)?\d{24}$/.test(sheba)
  const extras = [
    ['pending', 'تکمیل پرداخت قبلی', 'مبلغ از حساب کسر شده ولی اعتبار افزایش نیافته؟', 'bg-down/10 text-down', <path key="a" d="M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01" />],
    ['settle', 'تسویه حساب', 'ارسال درخواست تسویه اعتبار به حساب بانکی', 'bg-up/10 text-up', <path key="b" d="M3 10h18M5 10V20h14V10M12 4 3 10h18L12 4ZM9 14v3M15 14v3" />],
    ['sub', 'خرید اشتراک', 'با اعتبار خود اشتراک بخرید', 'bg-amber-400/10 text-amber-400', <path key="c" d="M3 4h2l2.4 11h11l2-8H6.2M10 20h.01M17 20h.01" />],
  ]
  return (
    <div className="scroll-y h-full">
      <div className="mx-auto grid max-w-5xl gap-5 p-6 lg:grid-cols-[1fr_360px]">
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
              <button key={k} onClick={() => (k === 'sub' ? openSub() : setM(k))} className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface2/20 p-4 text-right transition-colors hover:border-brand/40">
                <span className="flex items-center justify-between"><span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}><Ico d={ic} s={20} /></span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-surface2 text-muted transition-all group-hover:-translate-x-1 group-hover:bg-brand group-hover:text-white"><Ico s={16} d={<path d="m15 6-6 6 6 6" />} /></span></span>
                <span><b className="block text-sm">{t}</b><span className="text-xs leading-5 text-muted">{d}</span></span>
              </button>
            ))}</div>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-surface2/20 p-5">
          <h3 className="mb-3 flex items-center justify-between font-bold">تراکنش‌های اخیر<span className="text-[11px] font-normal text-muted">{fa(5)} مورد آخر</span></h3>
          <div className="divide-y divide-line/60">{TX.slice(0, 5).map((x, i) => <TxRow key={i} x={x} />)}</div>
          {TX.length > 5 && <button onClick={() => setM('tx')} className="mt-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-line text-xs text-brand-light transition-colors hover:border-brand/40 hover:bg-brand/5">مشاهده همه تراکنش‌ها ({fa(TX.length)})<Ico s={14} d={<path d="m15 6-6 6 6 6" />} /></button>}
        </div>
      </div>

      <Modal open={m === 'tx'} onClose={() => setM(null)} title="همه تراکنش‌ها">
        <div className="seg mb-3">{[['all', 'همه'], ['in', 'واریز'], ['out', 'برداشت']].map(([k, t]) => <button key={k} onClick={() => setTxf(k)} className={`seg-item flex-1 ${txf === k ? 'btn-on' : ''}`}>{t}</button>)}</div>
        <div className="scroll-y max-h-[55vh] divide-y divide-line/60 pl-1">{TX.filter((x) => txf === 'all' || (txf === 'in' ? x.a > 0 : x.a < 0)).map((x, i) => <TxRow key={i} x={x} />)}</div>
      </Modal>
      <Modal open={m === 'topup'} onClose={() => setM(null)} title="افزایش اعتبار"
        actions={<button disabled={amt < 10000} onClick={() => { setBal((b) => b + amt); setM(null); toast(`اعتبار ${T(amt)} افزایش یافت`) }} className={primary}>پرداخت {T(amt)}</button>}>
        <div className="grid grid-cols-2 gap-2">{AMOUNTS.map((a) => (
          <button key={a} onClick={() => setAmt(a)} className={`num h-12 rounded-xl border text-sm transition-colors ${amt === a ? 'border-brand bg-brand/15 font-bold text-brand-light' : 'border-line hover:border-brand/40'}`}>{T(a)}</button>
        ))}</div>
        <label className="mt-4 block text-xs text-muted">مبلغ دلخواه (تومان)</label>
        <input value={amt ? faD(amt.toLocaleString('en-US')) : ''} onChange={(e) => setAmt(+e.target.value.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '') || 0)} inputMode="numeric" dir="ltr" className={field + ' num mt-1 text-center'} />
        {amt > 0 && amt < 10000 && <span className="mt-1 block text-[11px] text-down">حداقل مبلغ ۱۰٬۰۰۰ تومان است</span>}
      </Modal>
      <Modal open={m === 'pending'} onClose={() => setM(null)} title="تکمیل پرداخت قبلی"
        actions={<><button onClick={() => setM(null)} className={ghost}>خیر</button><button onClick={() => { setM(null); toast('در حال بررسی تراکنش… نتیجه را اعلان می‌کنیم', 'info') }} className={primary}>بله، بررسی کن</button></>}>
        <p className="text-sm leading-7">این گزینه فقط زمانی کاربرد دارد که مبلغ از حساب شما کسر شده ولی اعتبارتان افزایش نیافته است. اگر پیام «پرداخت قبلی وجود ندارد» را دیدید، حداکثر تا ۷۲ ساعت مبلغ به حسابتان بازمی‌گردد.</p>
      </Modal>
      <Modal open={m === 'settle'} onClose={() => setM(null)} title="تسویه حساب"
        actions={<button disabled={!okSheba || !+out || +out > bal} onClick={() => { setBal((b) => b - +out); setM(null); toast('درخواست تسویه ثبت شد؛ تا ۳ روز کاری واریز می‌شود') }} className={primary}>ثبت درخواست</button>}>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between rounded-xl bg-surface2/50 px-3 py-2.5"><span className="text-muted">قابل تسویه</span><b className="num">{T(bal)}</b></div>
          <div><label className="mb-1 block text-xs text-muted">مبلغ (تومان)</label><input value={out} onChange={(e) => setOut(e.target.value.replace(/\D/g, ''))} inputMode="numeric" dir="ltr" className={field + ' num text-center'} />
            {+out > bal && <span className="mt-1 block text-[11px] text-down">بیشتر از اعتبار شماست</span>}</div>
          <div><label className="mb-1 block text-xs text-muted">شماره شبا</label><input value={iban} onChange={(e) => setIban(e.target.value)} placeholder="IR000000000000000000000000" dir="ltr" className={field + ' font-mono text-center'} />
            {iban && !okSheba && <span className="mt-1 block text-[11px] text-down">شماره شبا باید ۲۴ رقم باشد</span>}</div>
        </div>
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

export function Inbox({ openSupport }) {
  const [box, setBox] = useState('pub'), [list, setList] = useState(MSGS), [sel, setSel] = useState(null), [del, setDel] = useState(null), [vote, setVote] = useState({})
  const items = list.filter((m) => m.box === box), unread = (b) => list.filter((m) => m.box === b && m.fresh).length
  const cur = list.find((m) => m.id === sel) || items[0]
  const open = (m) => { setSel(m.id); if (m.fresh) setList((l) => l.map((x) => (x.id === m.id ? { ...x, fresh: false } : x))) }
  return (
    <div className="grid h-full grid-cols-[minmax(320px,420px)_1fr] overflow-hidden">
      <div className="flex min-h-0 flex-col border-l border-line">
        <div className="shrink-0 space-y-2 border-b border-line p-3">
          {openSupport && <button onClick={openSupport} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand/50 text-sm text-brand-light hover:bg-brand/5"><Ico s={16} d={<path d="M12 5v14M5 12h14" />} />پیام جدید به پشتیبانی</button>}
          <div className="seg !h-10 w-full">{[['pub', 'عمومی'], ['me', 'شخصی']].map(([k, t]) => (
            <button key={k} onClick={() => { setBox(k); setSel(null) }} className="seg-item flex-1 justify-center">
              {box === k && <motion.span layoutId="ib-tab" className="absolute inset-0 rounded-[10px] bg-brand/15 ring-1 ring-brand/50" />}
              <span className={`relative flex items-center gap-1.5 ${box === k ? 'font-bold text-brand-light' : ''}`}>{t}{unread(k) > 0 && <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] text-white">{fa(unread(k))}</span>}</span>
            </button>
          ))}</div>
        </div>
        <div className="scroll-y min-h-0 flex-1 p-2">
          {items.map((m) => {
            const on = cur?.id === m.id
            return (
              <button key={m.id} onClick={() => open(m)} className={`mb-1.5 block w-full rounded-2xl border p-3 text-right transition-colors ${on ? 'border-brand/50 bg-brand/10' : 'border-transparent hover:bg-surface2/50'}`}>
                <div className="flex items-center gap-2">
                  {m.fresh && <i className="h-2 w-2 shrink-0 rounded-full bg-brand-light" />}
                  <b className={`min-w-0 flex-1 truncate text-sm ${m.fresh ? '' : 'font-medium'}`}>{m.cat}</b>
                  <span className="num shrink-0 text-[11px] text-muted">{m.d}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{m.body}</p>
              </button>
            )
          })}
          {!items.length && <p className="py-12 text-center text-sm text-muted">پیامی ندارید</p>}
        </div>
      </div>
      <div className="min-h-0">
        <AnimatePresence mode="wait">
          {cur ? (
            <motion.article key={cur.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .18 }} className="scroll-y flex h-full flex-col">
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-6 py-4">
                <div><h2 className="text-lg font-extrabold">{cur.cat}</h2><div className="num mt-0.5 text-xs text-muted">{cur.d}{cur.by && <> · ارسال توسط <b className="text-ink">{cur.by}</b></>}</div></div>
                {box === 'me' && <button onClick={() => setDel(cur.id)} title="حذف پیام" className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-down/10 hover:text-down"><Ico d={<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />} /></button>}
              </div>
              <div className="flex-1 space-y-4 px-6 py-5 text-sm leading-8">
                {cur.q && <div className="rounded-xl border-r-2 border-brand/60 bg-surface2/50 px-3 py-2 text-xs"><span className="text-muted">پیام شما:</span> {cur.q}</div>}
                <p className="whitespace-pre-line">{linkify(cur.body)}</p>
              </div>
              {cur.by && (
                <div className="flex shrink-0 items-center gap-2 border-t border-line px-6 py-3 text-xs text-muted">
                  <span className="flex-1">{cur.box === 'me' ? 'این پاسخ مفید بود؟' : 'نظرتان درباره این پیام؟'}</span>
                  {[['up', <path key="u" d="M7 10v11H3V10h4Zm0 0 4-8a3 3 0 0 1 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7" />], ['down', <path key="d" d="M17 14V3h4v11h-4Zm0 0-4 8a3 3 0 0 1-3-3v-4H4a2 2 0 0 1-2-2.3l1.4-8A2 2 0 0 1 5.4 3H17" />]].map(([k, d]) => {
                    const mine = vote[cur.id] === k, n = (cur[k] || 0) + (mine ? 1 : 0)
                    return (
                      <motion.button key={k} whileTap={{ scale: .85 }} onClick={() => { setVote({ ...vote, [cur.id]: mine ? null : k }); !mine && toast('ممنون از بازخوردتان') }}
                        className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition-colors ${mine ? (k === 'up' ? 'border-up/60 bg-up/10 text-up' : 'border-down/60 bg-down/10 text-down') : 'border-line hover:border-brand/40'}`}>
                        <Ico s={15} d={d} /><span className="num">{fa(n)}</span>
                      </motion.button>
                    )
                  })}
                </div>
              )}
            </motion.article>
          ) : <div className="grid h-full place-items-center text-sm text-muted">پیامی انتخاب نشده</div>}
        </AnimatePresence>
      </div>
      <Dialog open={del != null} title="حذف پیام" text="آیا از حذف پیام مطمئن هستید؟" okText="حذف" danger
        onOk={() => { setList((l) => l.filter((m) => m.id !== del)); setSel(null); setDel(null); toast('پیام حذف شد', 'info') }} onCancel={() => setDel(null)} />
    </div>
  )
}

/* ================= Support ================= */
export function Support({ done }) {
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
  return (
    <div className="scroll-y h-full">
      <div className="mx-auto grid max-w-5xl gap-6 p-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          {F('name', 'نام و نام خانوادگی', <input value={f.name} onBlur={() => setTouched({ ...touched, name: 1 })} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="مثلاً احسان مرادی" className={field} />)}
          {F('phone', 'شماره تماس', <input value={f.phone} onBlur={() => setTouched({ ...touched, phone: 1 })} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" placeholder="۰۹۱۲۰۰۰۰۰۰۰" dir="ltr" className={field + ' num text-center'} />)}
          {F('msg', 'پیام', <>
            <textarea value={f.msg} onBlur={() => setTouched({ ...touched, msg: 1 })} onChange={(e) => setF({ ...f, msg: e.target.value.slice(0, 1000) })} rows={7} placeholder="سوال، انتقاد یا پیشنهادتان را بنویسید…" className={field + ' h-auto resize-none py-3 leading-7'} />
            <div className="num mt-1 text-left text-[11px] text-muted">{fa(f.msg.length)} / ۱۰۰۰</div></>)}
          <div>
            <label className="mb-1.5 block text-xs font-bold">تصاویر <span className="font-normal text-muted">(اختیاری، حداکثر ۳ تصویر تا ۵ مگابایت)</span></label>
            <div className="flex gap-3">{imgs.map((u, i) => (
              <label key={i} className="relative grid h-24 w-24 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line text-muted transition-colors hover:border-brand/50 hover:text-brand-light">
                {u ? <><img src={u} alt="" className="h-full w-full object-cover" />
                  <button onClick={(e) => { e.preventDefault(); setImgs((a) => a.map((x, j) => (j === i ? null : x))) }} aria-label="حذف تصویر" className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white"><Ico s={12} d={<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />} /></button></>
                  : <span className="flex flex-col items-center gap-1 text-[11px]"><Ico d={<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 16 5-5 4 4 3-3 6 6M15 9h.01" /></>} />تصویر {fa(i + 1)}</span>}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pick(i, e.target.files?.[0])} />
              </label>
            ))}</div>
          </div>
          <motion.button whileTap={{ scale: .98 }} onClick={send} disabled={sending} className={primary + ' w-full'}>{sending ? 'در حال ارسال…' : 'ارسال پیام'}</motion.button>
        </div>
        <aside className="space-y-3">
          <div className="rounded-2xl border border-brand/30 bg-brand/5 p-4 text-xs leading-6 text-muted"><b className="mb-1 block text-sm text-ink">پاسخ کجا می‌آید؟</b>پاسخ سوالات شما در «صندوق پیام › شخصی» ارسال می‌شود؛ معمولاً کمتر از ۲۴ ساعت.</div>
          <div className="rounded-2xl border border-line p-4 text-xs leading-6 text-muted"><b className="mb-1 block text-sm text-ink">قبل از ارسال</b>شاید جوابتان در «سوالات متداول» یا بخش «آموزش» باشد.</div>
          <div className="rounded-2xl border border-line p-4 text-xs leading-6 text-muted"><b className="mb-1 block text-sm text-ink">ساعات پاسخ‌گویی</b>شنبه تا چهارشنبه، ۸ تا ۲۰</div>
        </aside>
      </div>
    </div>
  )
}
