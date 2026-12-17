import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { useRecommendations } from '@/hooks/queries/recommendation/useRecommendations';
import { usePerson } from '@/hooks/queries/recommendation/usePerson';
import { useRecommendationCarousel } from '@/pages/today/hooks/useRecommendationCarousel';
import { reasonFor } from '@/lib/reason-for';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import PixelMerge from './components/PixelMerge';

const MatchPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { people } = useRecommendations();
  const { index, setIndex } = useRecommendationCarousel(people.length);
  const user = useSessionUser();
  const [merged, setMerged] = useState(false);
  const p = usePerson(id);
  if (!p) return <Navigate to="/today" replace />;

  const dev = (user?.profile?.role ?? 'developer') === 'developer';
  return (
    <div className="match">
      <PixelMerge
        me={user?.profile?.photo ?? ''}
        you={p.photo}
        onDone={() => setMerged(true)}
      />
      <div className={merged ? 'pixel-stepin' : 'invisible'} aria-live="polite">
        <div className="gradient-title mt-2!">
          {dev ? 'git merge --no-ff' : 'match = true;'}
        </div>
        <h2 className="onboard-hero">
          서로의 마음이
          <br />
          닿았어요.
        </h2>
        {dev && <p className="merged">Merged.</p>}
        <p className="onboard-lead">{p.name}님과 첫 인사를 건네볼까요?</p>
        <div className="panel text-left">
          <p className="section-comment">함께 맞는 점</p>
          <p className="m-0!">{reasonFor(p, user?.profile ?? undefined)}</p>
        </div>
      </div>
      <button className="btn full" onClick={() => navigate(`/chat/${p.id}`)}>
        첫 인사 보내기
      </button>
      <button
        className="btn secondary mt-2.5 w-full"
        onClick={() => {
          if (index < people.length - 1) setIndex(index + 1);
          navigate('/today');
        }}
      >
        추천 계속 보기
      </button>
    </div>
  );
};
export default MatchPage;
