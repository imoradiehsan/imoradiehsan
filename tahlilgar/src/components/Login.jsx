import { useEffect, useRef, useState } from 'react'
import { fa } from '../data/market'
import { AnimatePresence, motion } from 'framer-motion'
import { DocView } from './Learn'

// Full-screen sign in. Phone number + one-time code is the only way in.
const toEn = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '')
const LEN = 5, WAIT = 120

function Shapes() {
  // soft glass shapes standing in for the hero illustration
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -bottom-24 -left-24 h-[420px] w-[420px] rounded-full bg-brand-light/30 blur-3xl" />
      <div className="absolute right-[-60px] top-[38%] h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      {[[18, 52, -18, 'from-white/35 to-white/5'], [34, 46, 8, 'from-white/30 to-brand-light/10'], [52, 56, 24, 'from-white/25 to-white/0']].map(([l, b, r, g], i) => (
        <div key={i} style={{ left: l + '%', bottom: b - 12 + '%', transform: `rotate(${r}deg)` }}
          className={`absolute h-56 w-40 rounded-[36px] border border-white/40 bg-gradient-to-br ${g} shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_30px_60px_-20px_rgba(0,0,0,.5)] backdrop-blur-sm`}>
          <svg viewBox="0 0 160 224" className="h-full w-full opacity-70"><path d="M20 170 L60 120 L90 140 L140 60" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>))}
      <div className="absolute inset-0 opacity-[.07] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
    </div>
  )
}

export default function Login({ onDone }) {
  const [step, setStep] = useState('phone'), [phone, setPhone] = useState(''), [code, setCode] = useState(Array(LEN).fill(''))
  const [left, setLeft] = useState(0), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [keep, setKeep] = useState(true), [rules, setRules] = useState(false)
  const boxes = useRef([])
  const digits = toEn(phone)
  const okPhone = /^09\d{9}$/.test(digits)
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [left])
  useEffect(() => { if (step === 'code') setTimeout(() => boxes.current[0]?.focus(), 50) }, [step])

  const send = (e) => { e?.preventDefault(); if (!okPhone) return setErr('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود'); setErr(''); setBusy(true); setTimeout(() => { setBusy(false); setStep('code'); setCode(Array(LEN).fill('')); setLeft(WAIT) }, 700) }
  const verify = (c = code) => {
    if (c.join('').length < LEN) return setErr('کد تأیید را کامل وارد کنید')
    setErr(''); setBusy(true); setTimeout(() => { setBusy(false); onDone({ phone: digits, keep }) }, 800)
  }
  const put = (i, v) => {
    const d = toEn(v)
    if (d.length > 1) { const n = [...code]; d.slice(0, LEN - i).split('').forEach((x, j) => (n[i + j] = x)); setCode(n); boxes.current[Math.min(LEN - 1, i + d.length)]?.focus(); if (n.every(Boolean)) verify(n); return }
    const n = [...code]; n[i] = d; setCode(n); setErr('')
    if (d && i < LEN - 1) boxes.current[i + 1]?.focus()
    if (n.every(Boolean)) verify(n)
  }
  const mmss = `${fa(Math.floor(left / 60))}:${fa(left % 60).padStart(2, '۰')}`
  const input = 'h-12 w-full rounded-xl border border-line bg-surface2/40 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15'

  return (
    <div className="fixed inset-0 z-[100] flex bg-bg p-3 text-ink">
      {/* form side */}
      <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden px-6 py-5 sm:px-10">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[18%] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
          <div className="absolute -bottom-40 -right-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px]" />
          <div className="absolute inset-0 opacity-[.35] [background-image:linear-gradient(rgb(var(--line)/.5)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--line)/.5)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_65%)]" />
        </div>
        <header className="relative flex items-center justify-between">
          <img src="./logo.png" alt="تحلیل‌گر بورس" className="h-10 w-10 rounded-xl" />
          <span className="text-xs text-muted">ورود و ثبت‌نام با یک کد</span>
        </header>

        <div className="relative mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-8">
          <div className="rounded-3xl border border-line/70 bg-surface/70 p-8 shadow-[0_30px_80px_-30px_rgba(40,90,255,.35)] backdrop-blur-xl">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand/10 ring-8 ring-brand/5">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-light to-brand-dark text-white shadow-lg shadow-brand/30">
              {step === 'phone'
                ? <svg strokeLinejoin="round" strokeLinecap="round" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" strokeLinecap="round" /></svg>
                : <svg strokeLinecap="round" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6z" /><path d="m8.8 12 2.2 2.2 4.2-4.4" strokeLinecap="round" /></svg>}
            </span>
          </div>

          {step === 'phone' ? (
            <form onSubmit={send} className="mt-6">
              <h1 className="text-center text-2xl font-bold">ورود به حساب کاربری</h1>
              <p className="mt-2 text-center text-sm text-muted">شماره موبایل خود را وارد کنید تا کد تأیید برایتان پیامک شود.</p>
              <label className="mt-8 block text-sm font-bold">شماره موبایل<span className="text-down">*</span></label>
              <div className="relative mt-2">
                <input autoFocus inputMode="numeric" dir="ltr" value={phone} onChange={(e) => { setPhone(e.target.value.slice(0, 13)); setErr('') }} placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
                  className={`${input} num pl-12 pr-4 text-left tracking-wider ${err ? '!border-down' : ''}`} />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"><svg strokeLinejoin="round" strokeLinecap="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" strokeLinecap="round" /></svg></span>
              </div>
              {err && <p className="mt-2 text-xs text-down">{err}</p>}
              <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-muted">
                <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--brand))]" />مرا به خاطر بسپار
              </label>
              <button disabled={busy} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-lg shadow-brand/25 transition active:scale-[.99] disabled:opacity-60">
                {busy ? <i className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : 'دریافت کد تأیید'}
              </button>
              <button type="button" onClick={() => onDone({ guest: true })} className="mt-3 h-12 w-full rounded-xl border border-line text-sm font-bold text-muted transition-colors hover:border-brand/50 hover:text-ink">ادامه به‌عنوان مهمان</button>
              <p className="mt-5 text-center text-[11px] leading-5 text-muted">ورود شما به معنای پذیرش <button type="button" onClick={() => setRules(true)} className="text-brand-light underline-offset-2 hover:underline">قوانین و مقررات</button> تحلیل‌گر بورس است.</p>
            </form>
          ) : (
            <div className="mt-6">
              <h1 className="text-center text-2xl font-bold">کد تأیید را وارد کنید</h1>
              <p className="mt-2 text-center text-sm text-muted">کد {fa(LEN)} رقمی به شماره <b className="num text-ink" dir="ltr">{digits.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])}</b> ارسال شد.</p>
              <button onClick={() => { setStep('phone'); setErr('') }} className="mx-auto mt-1 block text-xs font-bold text-brand-light hover:underline">ویرایش شماره</button>
              <div dir="ltr" className="mt-8 flex justify-center gap-2.5">
                {code.map((c, i) => (
                  <span key={i} className="relative">
                  <input ref={(el) => (boxes.current[i] = el)} value={c ? fa(c) : ''} inputMode="numeric" autoComplete="one-time-code"
                    onChange={(e) => put(i, e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !code[i] && i) boxes.current[i - 1]?.focus(); if (e.key === 'Enter') verify() }}
                    className={`num h-14 w-14 rounded-xl border bg-surface2/40 text-center text-xl font-bold outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15 ${err ? 'border-down' : c ? 'border-brand/60' : 'border-line'} text-transparent caret-brand-light`} />
                  <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center"><AnimatePresence>{c && <motion.b key={c + i} initial={{ opacity: 0, y: 10, scale: .5 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .6, transition: { duration: .1 } }} transition={{ type: 'spring', stiffness: 520, damping: 24 }} className="num absolute text-xl font-bold">{fa(c)}</motion.b>}</AnimatePresence></span>
                  </span>))}
              </div>
              {err && <p className="mt-3 text-center text-xs text-down">{err}</p>}
              <div className="mt-5 text-center text-sm text-muted">
                {left > 0 ? <>ارسال مجدد کد تا <b className="num text-ink">{mmss}</b> دیگر</> : <button onClick={() => send()} className="font-bold text-brand-light hover:underline">ارسال مجدد کد</button>}
              </div>
              <button onClick={() => verify()} disabled={busy} className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-l from-brand-light to-brand-dark font-bold text-white shadow-lg shadow-brand/25 transition active:scale-[.99] disabled:opacity-60">
                {busy ? <i className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : 'ورود'}
              </button>
            </div>
          )}
          </div>
        </div>

        <footer className="relative flex items-center justify-between text-xs text-muted">
          <span>© ۱۴۰۵ تحلیل‌گر بورس</span>
          <span className="flex items-center gap-1.5"><svg strokeLinejoin="round" strokeLinecap="round" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>فارسی</span>
        </footer>
      </section>

      {/* brand side */}
      <aside className="relative hidden w-[48%] max-w-[760px] overflow-hidden rounded-3xl bg-[linear-gradient(180deg,#020B5A_0%,#010F60_45%,#012CBB_100%)] p-10 text-white lg:flex lg:flex-col">
        <img src="./login-hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_60%]" />
        <div className="relative">
                    <h2 className="mt-6 text-3xl font-black">تحلیل‌گر بورس</h2>
          <p className="mt-2 text-lg"><b>تحلیل بازار</b> <span className="text-white/60">هیچ‌وقت این‌قدر</span> <b>ساده</b> <span className="text-white/60">نبوده است.</span></p>
        </div>
        <div className="relative mt-auto grid grid-cols-2 divide-x divide-x-reverse divide-white/20 text-sm">
          <div className="pl-6"><b className="block text-base">شروع سریع</b><p className="mt-2 leading-6 text-white/70">با شماره موبایل وارد شوید؛ اگر حساب ندارید، همان لحظه ساخته می‌شود.</p></div>
          <div className="pr-6"><b className="block text-base">سوالی دارید؟</b><p className="mt-2 leading-6 text-white/70">از بخش پشتیبانی برنامه با ما در ارتباط باشید.</p></div>
        </div>
      </aside>
      <AnimatePresence>{rules && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setRules(false)}>
          <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} transition={{ duration: .25 }} onClick={(e) => e.stopPropagation()} className="glass relative flex h-[min(760px,90vh)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-line bg-bg shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3"><b>قوانین و مقررات</b>
              <button onClick={() => setRules(false)} aria-label="بستن" className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-surface2 hover:text-ink"><svg strokeLinejoin="round" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
            <div className="min-h-0 flex-1 pt-4"><DocView k="rules" /></div>
          </motion.div>
        </motion.div>)}
      </AnimatePresence>
    </div>
  )
}
