import GL from './glyphs'
// Shared close/cancel glyph: same 2px rounded stroke as the rest of the icon set, optically centred
export default function CloseIcon({ size = 18 }) {
  return <svg strokeLinejoin="round" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d={GL.close} /></svg>
}
