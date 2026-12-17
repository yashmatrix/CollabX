import type { CSSProperties } from 'react';
import type { Collaborator } from '../../types';
export function Avatar({ person, size = 'md', className = '' }: { person: Pick<Collaborator, 'name' | 'initials' | 'color' | 'speaking' | 'muted'>; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return <span className={`avatar avatar-${size} ${person.speaking ? 'avatar-speaking' : ''} ${className}`} style={{ '--avatar-color': person.color } as CSSProperties} title={person.name} aria-label={person.name}>
    {person.initials}<span className="sr-only">{person.name}{person.speaking ? ' is speaking' : ''}{person.muted ? ', muted' : ''}</span>
  </span>;
}
