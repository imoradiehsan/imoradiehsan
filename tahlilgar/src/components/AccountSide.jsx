// Right-panel companions for the account pages (credit, subscription, support):
// each site-panel page gets a matching app-panel view.
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa } from '../data/market'
import { TX, TxRow, useInbox } from './Account'
import { PLANS, CURRENT, REF, useHoverPlan, planFeatures } from './Subscription'
import { toast } from './Toast'

const Ico = ({ d, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
const H = ({ children, extra }) => <div className="mb-2 mt-1 flex items-center justify-between px-1 text-xs font-bold text-muted">{children}{extra}</div>

/* ---------- credit: full transaction history ---------- */
export function CreditSide() {
  const [f, setF] = useState('all')
  const list = TX.filter((x) => f === 'all' || (f === 'in' ? x.a > 0 : x.a < 0))
  const sum = (pos) => TX.filter((x) => (pos ? x.a > 0 : x.a < 0)).reduce((s, x) => s + Math.abs(x.a), 0)
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 space-y-3 border-b border-line p-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-up/10 p-3"><div className="text-[11px] text-muted">مجموع واریز</div><b className="num text-sm text-up">+{fa(sum(true))}</b></div>
          <div className="rounded-xl bg-down/10 p-3"><div className="text-[11px] text-muted">مجموع برداشت</div><b className="num text-sm text-down">−{fa(sum(false))}</b></div>
        </div>
        <div className="seg !h-9 w-full">{[['all', 'همه'], ['in', 'واریز'], ['out', 'برداشت']].map(([k, t]) => (
          <button key={k} onClick={() => setF(k)} className="seg-item flex-1 justify-center">
            {f === k && <motion.span layoutId="cr-f" className="absolute inset-0 rounded-[10px] bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${f === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>
        ))}</div>
      </div>
      <div className="scroll-y min-h-0 flex-1 px-4">
        <AnimatePresence initial={false}>{list.map((x) => (
          <motion.div key={x.t + x.d} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} className="border-b border-line/60 last:border-0"><TxRow x={x} /></motion.div>
        ))}</AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- subscription: current plan, its features, referral ---------- */
export function SubSide() {
  const hk = useHoverPlan(), k = hk || CURRENT.k, isCur = k === CURRENT.k
  const pl = PLANS.find((p) => p.k === k)
  const mine = planFeatures(CURRENT.k), feats = planFeatures(k)
  const lost = isCur || pl.separate ? [] : mine.filter((f) => !feats.includes(f))
  const copy = async () => { try { await navigator.clipboard.writeText(REF); toast('کد معرف کپی شد') } catch { toast('کپی نشد', 'warn') } }
  return (
    <div className="scroll-y h-full space-y-4 p-3">
      <AnimatePresence mode="wait">
        <motion.div key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ pointerEvents: 'none', opacity: 0 }} transition={{ duration: .14 }} className="space-y-4">
          <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${pl.grad} p-4 text-white`}>
            <div className="text-xs opacity-80">{isCur ? 'اشتراک فعلی شما' : pl.separate ? 'اشتراک جداگانه' : 'پیش‌نمایش پلن'}</div>
            <b className="text-xl">{pl.t}</b>
            {isCur ? <>
              <div className="mt-3 flex items-end justify-between text-xs"><span className="opacity-85">انقضا <span className="num">{CURRENT.expires}</span></span><span><b className="num text-lg">{fa(CURRENT.days)}</b> روز</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25"><i className="block h-full w-[92%] rounded-full bg-white" /></div>
            </> : <div className="mt-2 text-xs opacity-85">مقایسه با اشتراک فعلی شما</div>}
          </div>
          <div>
            <H extra={<span className="num font-normal">{fa(feats.length)} امکان</span>}>{isCur ? 'امکانات فعال شما' : `امکانات پلن ${pl.t}`}</H>
            <ul className="space-y-1">{feats.map((f) => {
              const added = !isCur && !mine.includes(f)
              return (
                <li key={f} className={`flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs ${added ? 'bg-brand/10' : ''}`}>
                  <span className="mt-0.5 text-up"><Ico s={14} d={<path d="m5 12 5 5L20 7" />} /></span><span className="flex-1">{f}</span>
                  {added && <span className="rounded-md bg-brand px-1.5 text-[10px] font-bold text-white">جدید</span>}
                </li>
              )
            })}
            {lost.map((f) => (
              <li key={f} className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs text-muted">
                <span className="mt-0.5 text-down"><Ico s={14} d={<path d="M6 6l12 12M18 6 6 18" />} /></span><span className="flex-1 line-through">{f}</span>
              </li>
            ))}</ul>
            {!hk && <p className="mt-2 px-2 text-[11px] text-muted">روی هر پلن نگه دارید تا امکاناتش را اینجا ببینید.</p>}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="rounded-2xl border border-dashed border-brand/40 p-4">
        <b className="text-sm">دعوت دوستان</b>
        <p className="mt-1 text-[11px] leading-5 text-muted">هر دوستی که با کد شما اشتراک بخرد ۳۰٪ تخفیف می‌گیرد و شما اعتبار هدیه.</p>
        <button onClick={copy} className="mt-3 flex h-10 w-full items-center justify-between rounded-xl bg-surface2 px-3 font-mono text-sm tracking-widest hover:bg-brand/10" dir="ltr">{REF}<span className="text-brand-light"><Ico s={16} d={<path d="M9 9h10v10H9zM5 15V5h10" />} /></span></button>
      </div>
    </div>
  )
}

/* ---------- support: my tickets + FAQ ---------- */
const FAQ = [
  ['چطور اشتراکم را تمدید کنم؟', 'از منوی پروفایل «خرید و تمدید اشتراک» را بزنید و دوره دلخواه را انتخاب کنید. روزهای باقی‌مانده به دوره جدید اضافه می‌شود.'],
  ['پرداخت کردم ولی اعتبار اضافه نشد', 'در صفحه اعتبار، «تکمیل پرداخت قبلی» را بزنید و کد پیگیری بانک را وارد کنید.'],
  ['هشدار پیامکی برایم ارسال نمی‌شود', 'هشدار پیامکی در اشتراک نقره‌ای و بالاتر فعال است. در تنظیمات › اعلان‌ها هم باید روشن باشد.'],
  ['چطور استراتژی خودم را بفروشم؟', 'در بخش استراتژی، استراتژی را منتشر کنید و قیمت بگذارید. درآمد به اعتبار شما واریز می‌شود.'],
]
export function SupportSide({ openInbox }) {
  const { list } = useInbox()
  const tickets = list.filter((m) => m.box === 'me' && m.q)
  const [open, setOpen] = useState(null)
  return (
    <div className="scroll-y h-full space-y-4 p-3">
      <div>
        <H extra={<span className="num font-normal">{fa(tickets.length)} مورد</span>}>درخواست‌های من</H>
        {tickets.map((m) => (
          <button key={m.id} onClick={() => openInbox(m.id)} className="mb-1.5 flex w-full items-center gap-3 rounded-xl border border-line p-3 text-right hover:border-brand/40">
            <span className="min-w-0 flex-1"><b className="block truncate text-xs">{m.q}</b><span className="num text-[10px] text-muted">{m.d}</span></span>
            <span className="rounded-md bg-up/15 px-1.5 py-0.5 text-[10px] text-up">پاسخ داده شد</span>
          </button>
        ))}
        {!tickets.length && <p className="py-6 text-center text-xs text-muted">هنوز درخواستی ثبت نکرده‌اید</p>}
      </div>
      <div>
        <H>سوالات پرتکرار</H>
        {FAQ.map(([q, a], i) => (
          <div key={q} className="mb-1.5 overflow-hidden rounded-xl bg-surface2/40">
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-2 p-3 text-right text-xs font-bold">{q}
              <motion.span animate={{ rotate: open === i ? 180 : 0 }} transition={{ duration: .18 }} className="text-muted"><Ico s={14} d={<path d="m6 9 6 6 6-6" />} /></motion.span></button>
            <AnimatePresence initial={false}>{open === i && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ pointerEvents: 'none', height: 0 }} transition={{ duration: .18, ease: [.2, .8, .2, 1] }} className="overflow-hidden">
                <p className="px-3 pb-3 text-[11px] leading-6 text-muted">{a}</p>
              </motion.div>
            )}</AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  )
}
