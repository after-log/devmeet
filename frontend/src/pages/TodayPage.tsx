import { SlidersHorizontal } from 'lucide-react';
import { useLayoutEffect, useRef, type UIEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../stores/app';
import PersonCard, { Empty } from '@/components/PersonCard';
import LikeButton from '@/components/LikeButton';
import PixelCountdown from '@/components/pixel/PixelCountdown';
import PageScene from '@/components/pixel/PageScene';
import { prefersReducedMotion } from '@/lib/pixel';

const cardStride = (scroller: HTMLDivElement, count: number) =>
  count > 1 ? (scroller.scrollWidth - scroller.clientWidth) / (count - 1) : 0;

const TodayPage = () => {
  const navigate = useNavigate();
  const { people, index, setIndex, remaining, openSheet, refresh, notice } = useApp();
  const p = people[index];
  const carousel = useRef<HTMLDivElement>(null);
  const count = people.length;

  useLayoutEffect(() => {
    const scroller = carousel.current;
    if (scroller) scroller.scrollLeft = useApp.getState().index * cardStride(scroller, count);
  }, [count]);

  const updateIndex = ({ currentTarget }: UIEvent<HTMLDivElement>) => {
    const stride = cardStride(currentTarget, count);
    if (!stride) return;
    const next = Math.max(0, Math.min(count - 1, Math.round(currentTarget.scrollLeft / stride)));
    if (next !== useApp.getState().index) setIndex(next);
  };

  const showCard = (targetIndex: number) => {
    const scroller = carousel.current;
    if (!scroller) return;
    scroller.scrollTo({
      left: targetIndex * cardStride(scroller, count),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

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
        <button
          type="button"
          className="icon-btn"
          onClick={() => openSheet({ kind: 'filters' })}
          aria-label="추천 조건 설정"
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
        </button>
      </div>
      {!p ? (
        <>
          <PageScene name="discover" />
          <Empty
            title="좋은 만남을 준비하고 있어요"
            action={
              <>
                <button className="btn secondary full" onClick={() => void refresh()}>
                  다시 확인하기
                </button>
                <PixelCountdown label="새 추천까지" />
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
          <div
            ref={carousel}
            className="grid snap-x snap-mandatory scrollbar-none auto-cols-[100%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-point [&::-webkit-scrollbar]:hidden"
            role="region"
            aria-label="오늘의 추천 프로필"
            tabIndex={count > 1 ? 0 : undefined}
            onScroll={updateIndex}
          >
            {people.map((person) => (
              <div className="min-w-0 snap-start" key={person.id}>
                <PersonCard
                  person={person}
                  onOpen={() => navigate(`/people/${person.id}`)}
                  action={<LikeButton person={person} className="like-fab" iconOnly />}
                />
              </div>
            ))}
          </div>
          {dots}
          {remaining <= 0 && (
            <>
              <p className="footnote mt-3! text-center">오늘의 좋아요를 모두 사용했어요.</p>
              <PixelCountdown />
            </>
          )}
        </>
      )}
    </>
  );
};
export default TodayPage;
