import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api';
import { useAdmin } from '../../hooks/useAdmin';

export const useAdminStatistics = (days: 7 | 30) => {
  const { authenticated, username } = useAdmin();
  const query = useQuery({
    queryKey: queryKeys.admin.account(username)._ctx.statistics(days).queryKey,
    queryFn: () => adminApi.statistics(days),
    enabled: authenticated,
  });
  return {
    data: query.data,
    loading: query.isFetching,
    error: query.error?.message ?? '',
    refresh: () => {
      void query.refetch();
    },
  };
};
