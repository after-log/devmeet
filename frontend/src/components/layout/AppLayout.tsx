import PixelLoader from '@/components/pixel/PixelLoader';
import PageOutlet from '@/components/layout/PageOutlet';
import { useMemberSession } from './hooks/useMemberSession';
import { useMemberEvents } from './hooks/useMemberEvents';
import { useRouteTyping } from './hooks/useRouteTyping';
import { refreshMember } from '@/lib/refreshMember';
import { useDemoStore } from '@/stores/demo';
import { useOnboardingStore } from '@/pages/onboarding/stores/onboarding';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useRef } from 'react';
import AppHeader from '@/components/layout/AppHeader';
import BottomNav from '@/components/layout/BottomNav';
import { Toaster } from '@/components/ui/sonner';
import { usePwaInstall } from './hooks/usePwaInstall';
import { PwaInstallBanner } from './PwaInstall';
import PwaUpdate from './PwaUpdate';

const TABS = ['/today', '/likes', '/chat', '/me'];

const AppLayout = () => {
  const { reconnect, ready, snapshotReady, error, isFetching } =
    useMemberSession();
  const navigate = useNavigate();
  const installState = usePwaInstall();
  const demo = useDemoStore((s) => s.demo);
  const step = useOnboardingStore((s) => s.step);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isPublicEntry = isHome || pathname === '/apply';
  // 저장 직후 첫 추천을 읽는 동안 온보딩 완료 화면을 유지한다.
  const booted =
    isHome ||
    (ready && (snapshotReady || isPublicEntry || pathname === '/onboarding'));
  // 라벨 → 제목 → 본문 타이핑. 상세 화면은 사람과 상관없이 한 화면으로 보고, 온보딩은 단계마다 따로 센다
  const mainRef = useRef<HTMLElement>(null);
  const getMain = useCallback(() => mainRef.current, []);
  const typingKey =
    pathname.replace(/^\/(chat|people|match|likes)\/[^/]+/, '/$1/:id') +
    (pathname === '/onboarding' ? `#${step}` : '');
  useRouteTyping(typingKey, booted, getMain);
  const isChatDetail = /^\/chat\/[^/]+\/?$/.test(pathname);
  const isValuesPage = pathname === '/me/values';
  useMemberEvents();
  useEffect(() => {
    window.scrollTo(0, 0);
    // 탭으로 돌아올 때마다 추천·좋아요·매칭을 다시 불러온다
    if (TABS.includes(pathname)) void refreshMember();
  }, [pathname, step]);
  return (
    <>
      <div className="mx-auto max-w-120">
        <div
          className={`min-h-dvh bg-canvas ${isValuesPage ? 'min-[650px]:overflow-clip' : 'min-[650px]:overflow-hidden'} ${isChatDetail ? 'chat-detail-layout' : TABS.includes(pathname) ? 'pb-28' : ''}`}
        >
          <AppHeader />
          {TABS.includes(pathname) && <PwaInstallBanner state={installState} />}
          {demo && !isPublicEntry && (
            <div className="demo-banner">
              <span>둘러보기 중 · 실제로 보내지지 않아요</span>
              <button
                onClick={() => {
                  useDemoStore.getState().exitDemo();
                  navigate('/');
                }}
              >
                종료
              </button>
            </div>
          )}
          <main
            ref={mainRef}
            className={
              isChatDetail
                ? 'chat-detail-main'
                : 'px-6 pt-7 pb-6 max-[480px]:px-5 max-[480px]:py-5.75 max-[360px]:px-3.75'
            }
          >
            {error && !demo && !isHome && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-danger p-3 text-xs text-danger"
              >
                {error}
                <button
                  className="ml-3 underline"
                  disabled={isFetching}
                  onClick={() => void reconnect()}
                >
                  다시 연결
                </button>
              </div>
            )}
            {booted ? (
              <PageOutlet />
            ) : !error ? (
              <p className="prompt">
                <PixelLoader label="불러오는 중" />
              </p>
            ) : null}
          </main>
          {TABS.some((t) => pathname === t) && <BottomNav />}
        </div>
      </div>
      <PwaUpdate />
      <Toaster />
    </>
  );
};
export default AppLayout;
