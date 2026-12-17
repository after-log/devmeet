import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useShallow } from 'zustand/react/shallow';
import { useQuery } from '@tanstack/react-query';
import { memberSnapshotQuery } from '@/lib/member-queries';
import { useDemoStore } from '@/stores/demo';
import type { Connections, Recommendations } from '@/types';

type MemberData = {
  recommendations: Recommendations;
  connections: Connections;
};
const empty: MemberData = {
  recommendations: { people: [], liked: [], remaining: 3, day: '' },
  connections: { sent: [], received: [], matches: [] },
};

export const useMemberData = <T>(select: (data: MemberData) => T) => {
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
