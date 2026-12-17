import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { sessionQuery, memberSnapshotQuery } from '@/lib/member-queries';
import { ApiError } from '@/lib/api-error';
import { endMemberSession } from '@/lib/query-client';
import { useDemoStore } from '@/stores/demo';
import { useCarouselStore } from '@/pages/today/stores/carousel';
import { useOnboardingStore } from '@/pages/onboarding/stores/onboarding';

// AppLayout owns fetching. Other hooks only subscribe to their selected cache data.
export const useSessionUser = () =>
  useQuery({ ...sessionQuery, enabled: false, select: (data) => data.user })
    .data ?? null;
export const useMemberId = () =>
  useQuery({ ...sessionQuery, enabled: false, select: (data) => data.user?.id })
    .data;

export const useMemberSession = () => {
  const demo = useDemoStore((s) => s.demo);
  const client = useQueryClient();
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
  return {
    ready: demo || !session.isPending,
    loadingSnapshot: !demo && !!user?.hasProfile && snapshot.isPending,
    error: demo ? '' : ((session.error ?? snapshot.error)?.message ?? ''),
    reconnect: async () => {
      const result = await session.refetch();
      const owner = result.data;
      if (owner?.hasProfile && owner.id)
        await client.invalidateQueries({
          queryKey: memberSnapshotQuery(owner.id).queryKey,
        });
    },
  };
};
