import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Person } from '@/types';
import { Avatar } from './Avatar';

export const PersonRow = ({
  person,
  note,
  end,
  onClick,
}: {
  person: Person;
  note?: string;
  end?: ReactNode;
  onClick: () => void;
}) => (
  <button className="listrow" onClick={onClick}>
    <Avatar person={person} />
    <span className="min-w-0">
      <strong>
        {person.name}, {person.age}
      </strong>
      <small className="truncate">
        {note ?? `${person.job} · ${person.location}`}
      </small>
    </span>
    {end ?? <ChevronRight className="ico" aria-hidden="true" />}
  </button>
);
