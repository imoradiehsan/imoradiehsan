import { avatarUri, isMe } from '../data/avatar'
import { useMe } from '../data/me'
import { useSession } from '../data/session'
import PlanRing, { tierOf } from './PlanRing'

// the one user avatar: photo plus the badge of the person's plan (none without a plan)
export default function Avatar({ name = '', size = 40, me, src }) {
  useSession()   // the signed-in user's badge follows their plan
  useMe()        // and their photo follows their settings
  const mine = me || isMe(name)
  return <PlanRing tier={tierOf(name, mine)} size={size} quiet={mine}>
    <img src={src || avatarUri(mine ? 'احسان مرادی' : name)} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  </PlanRing>
}
