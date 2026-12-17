import type { Collaborator } from '../../types';
import { Avatar } from './Avatar';

export function AvatarStack({ people, limit = 3, onClick }: { people: Collaborator[]; limit?: number; onClick?: () => void }) {
  const contents = <>{people.slice(0, limit).map(person => <Avatar key={person.id} person={person} size="sm" />)}{people.length > limit && <span className="avatar-more">+{people.length - limit}</span>}</>;
  const label = `${people.length} participants`;
  return onClick
    ? <button className="avatar-stack" type="button" onClick={onClick} aria-label={label} title={label}>{contents}</button>
    : <span className="avatar-stack" aria-label={label} title={label}>{contents}</span>;
}
