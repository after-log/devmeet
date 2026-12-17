import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useDemoStore } from '@/stores/demo';
import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useBlockedPeople = () => {
  const owner = useMemberId();
  const demo = useDemoStore((s) => s.demo);
  return useQuery({
    queryKey: queryKeys.member.account(owner)._ctx.blocks.queryKey,
    queryFn: api.blocks,
    enabled: !!owner && !demo,
  });
};
