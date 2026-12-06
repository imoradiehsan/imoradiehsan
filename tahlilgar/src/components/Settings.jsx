import { motion } from 'framer-motion'
import { fa } from '../data/market'
import { Dropdown } from './SitePanel'

export const SIZES = [['s', 'کوچک', 14], ['m', 'متوسط', 16], ['l', 'بزرگ', 17], ['xl', 'خیلی بزرگ', 18]]
const Ico = ({ d }) => <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface2 text-muted"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg></span>

export default function Settings({ ui, setUi, dark, setDark }) {
  const row = (icon, title, desc, control) => (
    <div className="flex items-center gap-3 px-5 py-4">
      <Ico d={icon} />
      <div className="min-w-0 flex-1"><b className="block text-sm">{title}</b><span className="text-xs text-muted">{desc}</span></div>
      {control}
    </div>
  )
  return (
    <div className="scroll-y h-full">
      <div className="mx-auto max-w-2xl space-y-5 p-6">
        {/* live preview — reflects every change immediately */}
        <div>
          <div className="mb-2 text-xs text-muted">پیش‌نمایش</div>
          <motion.div layout className="rounded-2xl border border-brand/50 bg-surface2/30 p-4">
            <div className="flex items-start justify-between">
              <div><b className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-up" />فجام · جام دارو</b><span className="text-xs text-muted">ساخت محصولات فلزی</span></div>
              <div className="text-left text-xs text-muted">بورس<div className="num">{fa(1401)}/{fa(12).padStart(2, fa(0))}/{fa(3).padStart(2, fa(0))} · {fa(16)}:{fa(25)}</div></div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2 border-t border-line pt-3 text-center">
              {[['حجم', fa(675629)], ['تعداد', fa(142)], ['حجم مبنا', fa(2.8, 1) + ' M'], ['م. حجم ۱ ماهه', fa(5.3, 1) + ' M']].map(([k, v]) => (
                <div key={k}><div className="text-[11px] text-muted">{k}</div><b className="num mt-1 block">{v}</b></div>
              ))}
            </div>
          </motion.div>
        </div>
        <div className="divide-y divide-line rounded-2xl border border-line bg-surface2/20">
          {row(<path d="M4 7V5h10v2M9 5v14M7 19h4M14 12v-1h6v1M17 11v8M16 19h2" />, 'اندازه متن', 'اندازه همه نوشته‌ها و اعداد',
            <div className="w-36"><Dropdown full value={ui.size} options={SIZES.map(([k, t]) => [k, t])} onChange={(v) => setUi({ ...ui, size: v })} /></div>)}
          {row(<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zm0 7h7a3.5 3.5 0 0 1 0 7H7z" />, 'ضخامت متن', 'برای خوانایی بیشتر روی صفحه‌های کم‌نور',
            <div className="w-36"><Dropdown full value={ui.weight} options={[['m', 'متوسط'], ['b', 'ضخیم']]} onChange={(v) => setUi({ ...ui, weight: v })} /></div>)}
          {row(<path d="M4 7h10M4 7l3-3M4 7l3 3M20 17H10m10 0-3-3m3 3-3 3" />, 'نحوه نمایش اعداد', 'ارقام فارسی (۱۲۳) یا انگلیسی (123)',
            <div className="w-36"><Dropdown full value={ui.digits} options={[['fa', 'فارسی ۱۲۳'], ['en', 'انگلیسی 123']]} onChange={(v) => setUi({ ...ui, digits: v })} /></div>)}
          {row(<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />, 'حالت شب', 'تم تیره برای استفاده در شب',
            <button onClick={() => setDark(!dark)} aria-label="حالت شب" className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${dark ? 'justify-end bg-brand' : 'justify-start bg-line'}`}><motion.span layout className="h-5 w-5 rounded-full bg-white shadow" /></button>)}
        </div>
        <button onClick={() => setUi({ size: 'm', weight: 'm', digits: 'fa' })} className="text-xs text-brand-light">بازگشت به تنظیمات پیش‌فرض</button>
      </div>
    </div>
  )
}
