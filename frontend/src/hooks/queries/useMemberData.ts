import { useShallow } from 'zustand/react/shallow';
import { useQuery } from '@tanstack/react-query';
import { memberSnapshotQuery, sessionQuery } from '@/lib/member-queries';
import { queryClient } from '@/lib/query-client';
import { useDemoStore } from '@/stores/demo';
import { useMemberId } from './useMemberSession';
import type { Connections, Recommendations } from '@/types';

type MemberData = {
  recommendations: Recommendations;
  connections: Connections;
};
const empty: MemberData = {
  recommendations: { people: [], liked: [], remaining: 3, day: '' },
  connections: { sent: [], received: [], matches: [] },
};

const useMemberData = <T>(select: (data: MemberData) => T) => {
  const owner = useMemberId();
  const { demo, local } = useDemoStore(
    useShallow((s) => ({
      demo: s.demo,
      local: s.demo ? select(s) : undefined,
    })),
  );
  const { data } = useQuery({
    ...memberSnapshotQuery(owner ?? ''),
    enabled: false,
    select,
  });
  return (demo ? local : data) ?? select(empty);
};
export const useRecommendations = () => useMemberData((s) => s.recommendations);
export const useConnections = () => useMemberData((s) => s.connections);
export const usePerson = (id?: string) =>
  useMemberData(({ recommendations, connections }) => {
    if (!id) return;
    for (const list of [
      recommendations.people,
      connections.sent,
      connections.received,
      connections.matches,
    ]) {
      const person = list.find((p) => p.id === id);
      if (person) return person;
    }
  });

export const refreshMember = async () => {
  const user = queryClient.getQueryData(sessionQuery.queryKey)?.user;
  if (!user?.profile || useDemoStore.getState().demo) return;
  await queryClient.invalidateQueries(
    { queryKey: memberSnapshotQuery(user.id).queryKey },
    { cancelRefetch: false },
  );
};
