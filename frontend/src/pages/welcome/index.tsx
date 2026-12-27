import { Link, useNavigate } from 'react-router-dom';
import PageScene from '@/components/pixel/PageScene';
import { useDemoStore } from '@/stores/demo';

export default function WelcomePage() {
  const navigate = useNavigate();
  const startDemo = () => {
    useDemoStore.getState().startDemo();
    navigate('/today');
  };

  return (
    <section
      data-no-type
      className="flex min-h-[calc(100dvh-116px)] flex-col pt-8 max-[480px]:min-h-[calc(100dvh-108px)] max-[480px]:pt-6"
    >
      <h1 className="m-0 text-[clamp(2rem,9vw,2.5rem)] leading-tight font-bold break-keep">
        개발자와의 소개팅<span className="text-point">.</span>
      </h1>
      <p className="mt-4 text-base leading-relaxed break-keep text-fg-2">
        서로의 하루가 궁금해지는 만남, 찌릿에서 시작해요.
      </p>
      <div className="my-auto py-8">
        <PageScene name="welcome" />
      </div>
      <div className="grid gap-3 pb-[max(0px,env(safe-area-inset-bottom))]">
        <Link
          className="btn flex items-center justify-center"
          to="/apply"
          onClick={() => useDemoStore.getState().exitDemo()}
        >
          신청하기
        </Link>
        <button className="btn secondary" type="button" onClick={startDemo}>
          둘러보기
        </button>
        <p className="mt-1 text-center text-xs text-fg-3">
          만 19세 이상 이용 가능
        </p>
      </div>
    </section>
  );
}
