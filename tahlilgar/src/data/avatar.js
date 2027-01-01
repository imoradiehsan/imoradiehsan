import { createAvatar } from '@dicebear/core'
import { personas } from '@dicebear/collection'
import { me } from './me'

// sample illustrated avatar for a user name, drawn in the app (no network). Same name → same face.
const BG = ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c7f0d8', 'fde68a']
const cache = new Map()
const ME = new Set(['احسان', 'احسان_مرادی', 'احسان مرادی'])
export const isMe = (name) => ME.has(name)
export function avatarUri(name = '') {
  if (ME.has(name)) return me.get().photo   // the signed-in user's own photo
  if (!cache.has(name)) cache.set(name, createAvatar(personas, { seed: name, backgroundColor: BG, backgroundType: ['solid'] }).toDataUri())
  return cache.get(name)
}
