import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { mutationKeys, queryKeys } from '@/lib/query-keys';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useBlock = () => {
  const client = useQueryClient();
  const owner = useMemberId();
  return useMutation({
    mutationKey: mutationKeys.member.block.mutationKey,
    mutationFn: ({ id, remove }: { id: string; remove?: boolean }) =>
      remove ? api.unblock(id) : api.block(id),
    onSuccess: () =>
      client.invalidateQueries({
        queryKey: queryKeys.member.account(owner).queryKey,
      }),
  });
};
