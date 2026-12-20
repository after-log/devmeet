import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sessionQuery, memberSnapshotQuery } from '@/lib/member-queries';
import { ApiError } from '@/lib/api-error';
import { endMemberSession } from '@/lib/query-client';
import { useDemoStore } from '@/stores/demo';
import { useCarouselStore } from '@/pages/today/stores/carousel';
import { useOnboardingStore } from '@/pages/onboarding/stores/onboarding';

export const useMemberSession = () => {
  const demo = useDemoStore((s) => s.demo);
  const session = useQuery({
    ...sessionQuery,
    enabled: !demo,
    select: ({ user }) => ({ id: user?.id, hasProfile: !!user?.profile }),
  });
  const user = session.data;
  const snapshot = useQuery({
    ...memberSnapshotQuery(user?.id ?? ''),
    enabled: !demo && !!user?.hasProfile,
    refetchInterval: (query) => {
      const next = query.state.data?.recommendations.nextRefreshAt;
      const left = next ? Date.parse(next) - Date.now() : NaN;
      return left > 0 ? Math.min(left, 30000) : 30000;
    },
  });
  useEffect(() => {
    if (
      !demo &&
      snapshot.error instanceof ApiError &&
      snapshot.error.status === 403
    )
      void endMemberSession();
  }, [demo, snapshot.error]);
  useEffect(() => {
    useCarouselStore.getState().setIndex(0);
  }, [user?.id, demo]);
  useEffect(() => {
    useOnboardingStore.getState().resetDraft();
  }, [user?.id]);
  const error = session.error ?? (user?.hasProfile ? snapshot.error : null);
  return {
    // 비로그인 응답도 세션 데이터다. 응답 없이 실패한 경우에만 진입을 보류한다.
    ready: demo || session.data !== undefined,
    snapshotReady: demo || !user?.hasProfile || snapshot.data !== undefined,
    error: !demo && error ? error.message || '연결에 실패했어요.' : '',
    isFetching: session.isFetching || snapshot.isFetching,
    reconnect: async () => {
      if (session.error) {
        const result = await session.refetch();
        if (
          result.isError ||
          !result.data?.hasProfile ||
          result.data.id !== user?.id
        )
          return;
      }
      if (snapshot.error) await snapshot.refetch();
    },
  };
};
