// Right-panel companions for the account pages (credit, subscription, support):
// each site-panel page gets a matching app-panel view.
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fa } from '../data/market'
import { TX, TxRow, useInbox, useSupSel, setSupSel } from './Account'
import { PLANS, useCurrent, useHoverPlan, CompareTable } from './Subscription'
import { toast } from './Toast'
import EmptyState from './Empty'

const Ico = ({ d, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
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
            {f === k && <motion.span layoutId="cr-f" className="absolute inset-0 rounded-lg bg-brand/15 ring-1 ring-brand/50" />}
            <span className={`relative ${f === k ? 'font-bold text-brand-light' : ''}`}>{t}</span>
          </button>
        ))}</div>
      </div>
      <div className="scroll-y min-h-0 flex-1 px-4">
        <AnimatePresence initial={false}>{list.map((x) => (
          <motion.div key={x.t + x.d} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ pointerEvents: 'none', opacity: 0 }} className="border-b border-line/60 last:border-0"><TxRow x={x} /></motion.div>
        ))}</AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- subscription: current plan, its features, referral ---------- */
export function SubSide() {
  const CURRENT = useCurrent(), hk = useHoverPlan(), k = hk || CURRENT?.k, isCur = !!CURRENT && k === CURRENT.k
  const pl = PLANS.find((p) => p.k === k)
  return (
    <div className="scroll-y h-full space-y-4 p-3">
      {!pl ? <div className="rounded-2xl border border-line p-4"><div className="text-[11px] text-muted">اشتراک فعلی شما</div><b className="text-lg">بدون اشتراک</b><p className="mt-1 text-[11px] text-muted">روی هر پلن بروید تا امکاناتش را اینجا مقایسه کنید.</p></div> :
      <motion.div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${pl.grad} p-4 text-white transition-colors`}>
        <div className="flex items-center justify-between">
          <div><div className="text-[11px] opacity-80">{isCur ? 'اشتراک فعلی شما' : pl.separate ? 'اشتراک جداگانه' : 'در حال مقایسه'}</div><b className="text-lg">{pl.t}</b></div>
          {isCur && <div className="text-left text-xs"><b className="num block text-lg">{fa(CURRENT.days)}</b>روز باقی‌مانده</div>}
        </div>
        {!isCur && pl.separate && <p className="mt-1 text-[11px] opacity-85">امکانات آپشن جدا از جدول زیر است و به اشتراک فعلی اضافه می‌شود.</p>}
      </motion.div>}
      <CompareTable />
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
  const [open, setOpen] = useState(null), [tab, setTabRaw] = useState('req'), sel = useSupSel()
  const setTab = (k) => { setTabRaw(k); setSupSel(k === 'req' && tickets[0] ? tickets[0].id : null) }
  useEffect(() => { if (sel == null && tickets[0]) setSupSel(tickets[0].id); return () => setSupSel(null) }, [])
  return (
    <div className="flex h-full flex-col">
      <div className="grid shrink-0 grid-cols-2 border-b border-line">
        {[['req', 'درخواست‌های من', tickets.length], ['faq', 'سوالات پرتکرار', FAQ.length]].map(([k, t, n]) => (
          <button key={k} onClick={() => setTab(k)} className={`relative flex items-center justify-center gap-1.5 py-3 text-sm ${tab === k ? 'font-bold text-brand-light' : 'text-muted hover:text-ink'}`}>
            {t}<span className={`num grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] ${tab === k ? 'bg-brand/15' : 'bg-surface2'}`}>{fa(n)}</span>
            {tab === k && <motion.span layoutId="sup-tab" className="absolute inset-x-6 -bottom-px h-0.5 rounded-full bg-brand" />}
          </button>))}
      </div>
      <div className="scroll-y min-h-0 flex-1 p-3">
      {tab === 'req' ? <div>
        {tickets.map((m) => (
          <button key={m.id} onClick={() => setSupSel(m.id)} className={`mb-1.5 flex w-full items-center gap-3 rounded-xl border p-3 text-right transition-colors ${sel === m.id ? 'border-brand/60 bg-brand/10' : 'border-line hover:border-brand/40'}`}>
            <span className="min-w-0 flex-1"><b className="block truncate text-xs">{m.q}</b><span className="num text-[10px] text-muted">{m.d}</span></span>
            <span className="rounded-md bg-up/15 px-1.5 py-0.5 text-[10px] text-up">پاسخ داده شد</span>
          </button>
        ))}
        {!tickets.length && <EmptyState icon="chat" t="هنوز درخواستی ثبت نکرده‌اید" d="با دکمه «پیام به پشتیبانی» سوالتان را بپرسید" />}
      </div> : <div>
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
      </div>}
      </div>
    </div>
  )
}
