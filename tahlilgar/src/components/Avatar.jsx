import { avatarUri, isMe } from '../data/avatar'
import { useSession } from '../data/session'
import PlanRing, { tierOf } from './PlanRing'

// the one user avatar: photo plus the badge of the person's plan (none without a plan)
export default function Avatar({ name = '', size = 40, me }) {
  useSession()   // the signed-in user's badge follows their plan
  const mine = me || isMe(name)
  return <PlanRing tier={tierOf(name, mine)} size={size}>
    <img src={avatarUri(mine ? 'احسان مرادی' : name)} alt="" width={size} height={size} className="shrink-0 rounded-full" style={{ width: size, height: size }} />
  </PlanRing>
}
