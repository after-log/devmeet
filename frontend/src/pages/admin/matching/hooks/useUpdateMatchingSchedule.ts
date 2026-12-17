import { queryKeys, mutationKeys } from '@/lib/query-keys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api';

export const useUpdateMatchingSchedule = (username: string) => {
  const client = useQueryClient();
  const queryKey = queryKeys.admin.account(username)._ctx.matching.queryKey;
  return useMutation({
    mutationKey: mutationKeys.admin.matchingSchedule.mutationKey,
    mutationFn: adminApi.updateMatchingSchedule,
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
};
