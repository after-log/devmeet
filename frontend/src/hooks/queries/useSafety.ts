import { useMemberId } from '@/hooks/queries/useMemberSession';
import { useDemoStore } from '@/stores/demo';
import { queryKeys, mutationKeys } from '@/lib/query-keys';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useSafetyMutations = () => {
  const client = useQueryClient();
  const owner = useMemberId();
  const block = useMutation({
    mutationKey: mutationKeys.member.block.mutationKey,
    mutationFn: ({ id, remove }: { id: string; remove?: boolean }) =>
      remove ? api.unblock(id) : api.block(id),
    onSuccess: () =>
      client.invalidateQueries({
        queryKey: queryKeys.member.account(owner).queryKey,
      }),
  });
  const report = useMutation({
    mutationKey: mutationKeys.member.report.mutationKey,
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      api.report(id, reason),
  });
  return {
    block: (id: string, remove = false) => block.mutateAsync({ id, remove }),
    report: (id: string, reason: string) => report.mutateAsync({ id, reason }),
  };
};
export const useBlockedPeople = () => {
  const owner = useMemberId();
  const demo = useDemoStore((s) => s.demo);
  return useQuery({
    queryKey: queryKeys.member.account(owner)._ctx.blocks.queryKey,
    queryFn: api.blocks,
    enabled: !!owner && !demo,
  });
};
