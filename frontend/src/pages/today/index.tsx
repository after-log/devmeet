import { useRecommendations } from '@/hooks/queries/recommendation/useRecommendations';
import { useRecommendationCarousel } from './hooks/useRecommendationCarousel';
import { refreshMember } from '@/lib/refreshMember';
import FiltersDialog from '@/components/dialogs/FiltersDialog';
import { SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PersonCard, { Empty } from './components/PersonCard';
import LikeButton from '@/components/LikeButton';
import PixelCountdown from './components/PixelCountdown';
import PageScene from '@/components/pixel/PageScene';
import CoverCarousel from './components/CoverCarousel';

const TodayPage = () => {
  const navigate = useNavigate();
  const {
    people,
    remaining,
    nextRefreshAt = null,
    notice,
  } = useRecommendations();
  const { index, setIndex } = useRecommendationCarousel(people.length);
  const p = people[index];
  const count = people.length;
  const showCard = (targetIndex: number) => setIndex(targetIndex);

  const dots = count > 1 && (
    <div className="card-dots" role="group" aria-label="추천 카드 이동">
      {people.map((person, i) => (
        <button
          key={person.id}
          type="button"
          aria-label={`${i + 1}번째 추천 보기`}
          aria-current={i === index ? 'true' : undefined}
          onClick={() => showCard(i)}
        >
          <span aria-hidden="true" />
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="topline">
        <h2>오늘의 추천</h2>
        <FiltersDialog>
          <button
            type="button"
            className="icon-btn"

            aria-label="추천 조건 설정"
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
          </button>
        </FiltersDialog>
      </div>
      {!p ? (
        <>
          <PageScene name="discover" />
          <Empty
            title="좋은 만남을 준비하고 있어요"
            action={
              <>
                <button
                  className="btn secondary full"
                  onClick={() => void refreshMember()}
                >
                  다시 확인하기
                </button>
                <PixelCountdown nextRefreshAt={nextRefreshAt} />
              </>
            }
          >
            {notice || '조건에 맞는 회원이 아직 충분하지 않아요.'}
            <br />
            회원이 모이면 최대 세 사람을 소개해요.
          </Empty>
        </>
      ) : (
        <>
          <CoverCarousel
            items={people}
            index={index}
            onIndex={setIndex}
            getKey={(person) => person.id}
            label="오늘의 추천 프로필"
          >
            {(person) => (
              <PersonCard
                person={person}
                onOpen={() => navigate(`/people/${person.id}`)}
                action={
                  <LikeButton person={person} className="like-fab" iconOnly />
                }
              />
            )}
          </CoverCarousel>
          {dots}
          {remaining <= 0 && (
            <>
              <p className="footnote mt-3! text-center">
                오늘의 좋아요를 모두 사용했어요.
              </p>
              <PixelCountdown nextRefreshAt={nextRefreshAt} />
            </>
          )}
        </>
      )}
    </>
  );
};
export default TodayPage;
