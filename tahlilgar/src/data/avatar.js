import { createAvatar } from '@dicebear/core'
import { personas } from '@dicebear/collection'

// sample illustrated avatar for a user name, drawn in the app (no network). Same name → same face.
const BG = ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c7f0d8', 'fde68a']
const cache = new Map()
const ME = new Set(['احسان', 'احسان_مرادی', 'احسان مرادی'])
// the signed-in user's own picture is chosen, not derived from the name
const ME_LOOK = { hair: ['shortCombover'], hairColor: ['362c47'], eyes: ['open'], mouth: ['smile'], nose: ['smallRound'], body: ['squared'], skinColor: ['e5a07e'], clothingColor: ['456dff'], facialHairProbability: 0, backgroundColor: ['b6e3f4'] }
export function avatarUri(name = '') {
  if (ME.has(name)) name = 'احسان مرادی'
  if (!cache.has(name)) cache.set(name, createAvatar(personas, { seed: name, backgroundColor: BG, backgroundType: ['solid'], ...(name === 'احسان مرادی' ? ME_LOOK : {}) }).toDataUri())
  return cache.get(name)
}
