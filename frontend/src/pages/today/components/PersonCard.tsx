import type { ReactNode } from 'react';
import type { Person } from '@/types';
import { GithubBadge } from '@/components/profile/GithubBadge';
import PixelPhoto from './PixelPhoto';

/**
 * 오늘의 추천 카드: 사진을 카드 전체에 깔고, 아래쪽 그림자 위에 이름·나이·인증 배지와
 * 직업·지역만 올린다. 자세한 소개는 누르면 열리는 프로필 화면에서 본다.
 */
const PersonCard = ({
  person,
  onOpen,
  action,
}: {
  person: Person;
  onOpen: () => void;
  action?: ReactNode;
}) => (
  <article className="profile-card">
    <button
      type="button"
      className="profile-card-open"
      onClick={onOpen}
      aria-label={`${person.name} 프로필 자세히 보기`}
    >
      {person.photo ? (
        <PixelPhoto src={person.photo} alt={`${person.name} 프로필 사진`} />
      ) : (
        <span className="profile-card-initial" aria-hidden="true">
          {person.name.slice(0, 1)}
        </span>
      )}
    </button>
    <div className="profile-card-info">
      <div className="min-w-0">
        <p className="profile-card-name">
          {person.name}
          <span>{person.age}</span>
          {person.githubVerified && <GithubBadge />}
        </p>
        <p className="profile-card-meta">
          {person.job} · {person.location}
        </p>
      </div>
      {action}
    </div>
  </article>
);
export default PersonCard;

export const Empty = ({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) => (
  <div className="empty">
    <h3>{title}</h3>
    <p>{children}</p>
    {action}
  </div>
);
