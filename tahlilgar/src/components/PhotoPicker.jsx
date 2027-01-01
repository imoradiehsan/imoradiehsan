import GL from './glyphs'
import Avatar from './Avatar'
import { readPhoto } from '../data/me'
import { toast } from './Toast'

// the user's avatar with a camera button; the chosen picture goes to onPick and is saved with the form around it
export default function PhotoPicker({ photo, size = 88, onPick }) {
  const pick = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    try { onPick(await readPhoto(f)) } catch { toast('این فایل باز نشد؛ یک عکس دیگر انتخاب کنید', 'error') }
  }
  return (
    <label title="تغییر عکس پروفایل" className="group relative block w-fit shrink-0 cursor-pointer rounded-full focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-surface">
      <Avatar me src={photo} size={size} />
      <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full bg-brand text-white ring-2 ring-surface transition-colors group-hover:bg-brand-light"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={GL.camera} /></svg></span>
      <input type="file" accept="image/*" aria-label="تغییر عکس پروفایل" className="sr-only" onChange={pick} />
    </label>
  )
}
