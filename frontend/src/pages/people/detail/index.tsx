import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { useRecommendations } from '@/hooks/queries/recommendation/useRecommendations';
import { useConnections } from '@/hooks/queries/connection/useConnections';
import { usePerson } from '@/hooks/queries/recommendation/usePerson';
import { useShallow } from 'zustand/react/shallow';
import { useDemoStore } from '@/stores/demo';
import { reasonFor } from '@/lib/reason-for';
import { ArrowRight } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { GithubBadge } from '@/components/profile/GithubBadge';
import PhotoGallery from './components/PhotoGallery';
import LikeButton from '@/components/LikeButton';
import { useValueCatalog } from '@/hooks/useValueCatalog';
import { publicValueAnswers } from '@/lib/value-answers';

/**
 * 추천 카드를 누르면 열리는 프로필 상세.
 * 사진 → 이름·나이·인증 배지 → 소개 표 → 한마디 → 가치관(분야별, 나와 같은 답 표시) → 좋아요.
 */
const PersonPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { people, liked } = useRecommendations();
  const { demo, demoAnswers } = useDemoStore(
    useShallow((s) => ({ demo: s.demo, demoAnswers: s.demoValueAnswers })),
  );
  const connections = useConnections();
  const user = useSessionUser();
  const { sections } = useValueCatalog(demo);
  const p = usePerson(id);
  if (!p) return <Navigate to="/today" replace />;
  const inToday = people.some((x) => x.id === p.id);
  const matched = connections.matches.some((x) => x.id === p.id);
  const sent =
    liked.includes(p.id) || connections.sent.some((x) => x.id === p.id);

  const rows = (
    [
      ['만남 빈도', p.meeting],
      ['연락 리듬', p.contact],
      ['키워드', p.tags.join(', ')],
      ['키', p.height ? `${p.height}cm` : ''],
      ['학력', p.education],
      ['흡연', p.smoking],
      ['음주', p.drinking],
      ['종교', p.religion],
    ] as [string, string | undefined][]
  ).filter((row): row is [string, string] => !!row[1]);

  // 공개한 가치관 답을 분야(일상·연애·…)별로 묶고, 내 답과 같은지 표시한다
  const myAnswers = demo ? demoAnswers : (user?.profile?.valueAnswers ?? {});
  const answers = publicValueAnswers(
    p.valueAnswers ?? {},
    sections.flatMap((section) => section.questions),
  );
  const groups = sections
    .map((section) => ({
      ...section,
      items: answers
        .filter((answer) => section.questions.some((q) => q.id === answer.id))
        .map((answer) => ({
          ...answer,
          same: myAnswers[answer.id]?.choice === answer.choice,
        })),
    }))
    .filter((group) => group.items.length > 0);
  const sameCount = groups.reduce(
    (n, g) => n + g.items.filter((item) => item.same).length,
    0,
  );
  const status = demo
    ? '가상 프로필'
    : p.photoStatus === 'APPROVED'
      ? ''
      : p.photoStatus === 'REJECTED'
        ? '사진 다시 검수 중'
        : '사진 검수 중';

  return (
    <>
      <article className="person">
        <PhotoGallery photos={p.photos} photo={p.photo} name={p.name} />
        <header className="person-head">
          <h1 className="person-name">
            {p.name}
            <span>{p.age}</span>
            {p.githubVerified && <GithubBadge />}
          </h1>
          <p>
            {p.job} · {p.location}
          </p>
          {status && <span className="person-status">{status}</span>}
        </header>

        <section className="person-sec" aria-labelledby="person-intro">
          <h2 className="person-label" id="person-intro">
            <b aria-hidden="true">//</b> 소개
          </h2>
          <dl className="person-info">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {p.intro && (
          <section className="person-sec" aria-labelledby="person-bio">
            <h2 className="person-label" id="person-bio">
              <b aria-hidden="true">//</b> 한마디
            </h2>
            <p className="person-bio">{p.intro}</p>
          </section>
        )}

        <section className="person-sec" aria-labelledby="person-values">
          <h2 className="person-label" id="person-values">
            <b aria-hidden="true">//</b> 가치관
          </h2>
          <p className="value-summary">
            {sameCount > 0 ? (
              <>
                가치관 답이 <b>{sameCount}개</b> 나와 같아요.
              </>
            ) : (
              reasonFor(p, user?.profile ?? undefined)
            )}
          </p>
          {groups.length === 0 ? (
            <p className="value-empty">아직 공개한 가치관 답이 없어요.</p>
          ) : (
            <div className="value-groups">
              {groups.map((group) => (
                <div className="value-group" key={group.id}>
                  <p className="value-group-title">
                    <span aria-hidden="true">{group.icon}</span>
                    {group.label}
                  </p>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item.id}>
                        <p className="value-q">
                          {item.axis && (
                            <span className="value-axis">#{item.axis}</span>
                          )}
                          {item.text}
                        </p>
                        <p className={item.same ? 'value-a same' : 'value-a'}>
                          {item.choice}
                          {item.same && (
                            <span className="value-same">나와 같아요</span>
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </article>
      {!inToday && !sent && !matched && (
        <p className="footnote">
          오늘의 추천에 포함된 사람에게만 좋아요를 보낼 수 있어요.
        </p>
      )}
      {/* 대화하기·좋아요 버튼은 화면 아래에 늘 붙어 있다 */}
      <div className="person-cta-space" aria-hidden="true" />
      <div className="person-cta-bar">
        {matched ? (
          <button
            className="btn person-cta"
            onClick={() => navigate(`/chat/${p.id}`)}
          >
            대화하기 <ArrowRight className="ico" aria-hidden="true" />
          </button>
        ) : (
          <LikeButton
            person={p}
            disabled={sent || !inToday}
            className="btn person-cta"
          />
        )}
      </div>
    </>
  );
};
export default PersonPage;
