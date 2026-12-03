import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Person } from '@/types';
import PixelPhoto from './pixel/PixelPhoto';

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

export type InfoRow = [key: string, value: string];

/**
 * 생활 리듬 상자: 터미널 출력처럼 주석 한 줄(// 소개) 아래에
 * 키(모노 글꼴)와 값(본문 글꼴)을 줄 맞춰 보여 준다.
 */
export const RhythmBox = ({
  rows,
  title = '소개',
  stepIn = false,
}: {
  rows: InfoRow[];
  title?: string;
  stepIn?: boolean;
}) => (
  <div className="rhythm">
    <p className="rhythm-title">
      <b>//</b>
      {title}
    </p>
    <dl>
      {rows.map(([k, v]) => (
        <div className={stepIn ? 'rhythm-row pixel-stepin' : 'rhythm-row'} key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  </div>
);

export const personRows = (p: Person): InfoRow[] => [
  ['meeting', p.meeting],
  ['contact', p.contact],
  ['tags', p.tags.slice(0, 3).join(' · ')],
];

/** GitHub 인증을 마친 회원 이름 옆에 붙는 초록 원형 고양이 배지 */
export const GithubBadge = () => (
  <span className="github-badge" role="img" aria-label="GitHub 인증 완료">
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
      />
    </svg>
  </span>
);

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
      <small className="truncate">{note ?? `${person.job} · ${person.location}`}</small>
    </span>
    {end ?? <ChevronRight className="ico" aria-hidden="true" />}
  </button>
);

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
