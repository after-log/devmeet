import type { Person } from '@/types';

/** 사진이 없거나 불러오지 못하면 이니셜 박스로 대신한다. */
export const Avatar = ({
  person,
  size = 46,
}: {
  person: Pick<Person, 'name' | 'photo'>;
  size?: number;
}) =>
  person.photo ? (
    <img
      className="avatar-photo"
      style={{ width: size, height: size }}
      src={person.photo}
      alt={`${person.name} 프로필 사진`}
      onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
    />
  ) : (
    <span className="small-avatar" style={{ width: size, height: size }}>
      {person.name.slice(0, 1)}
    </span>
  );
