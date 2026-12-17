import { useQueryClient } from '@tanstack/react-query';
import { queryKeys, isSessionQueryKey } from '@/lib/query-keys';

export const useInvalidateAdminData = () => {
  const client = useQueryClient();
  return () =>
    client.invalidateQueries({
      queryKey: queryKeys.admin._def,
      predicate: (query) => !isSessionQueryKey(query.queryKey),
    });
};
