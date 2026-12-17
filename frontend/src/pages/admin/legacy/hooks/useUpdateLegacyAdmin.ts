import { queryKeys, mutationKeys } from '@/lib/query-keys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { request } from '@/lib/api';

export const useUpdateLegacyAdmin = () => {
  const client = useQueryClient();
  return useMutation({
    mutationKey: mutationKeys.admin.legacyUpdate.mutationKey,
    mutationFn: ({ path, body }: { path: string; body: unknown }) =>
      request(path, 'PUT', body),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: queryKeys.admin._def }),
  });
};
