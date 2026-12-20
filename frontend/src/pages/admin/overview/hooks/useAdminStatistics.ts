import { useAdminQuery } from '../../hooks/useAdminQuery';
import { queryKeys } from '@/lib/query-keys';
import { adminApi } from '../../api';
import { useAdmin } from '../../hooks/useAdmin';

export const useAdminStatistics = (days: 7 | 30) => {
  const { username } = useAdmin();
  const query = useAdminQuery(username, {
    queryKey: queryKeys.admin.account(username)._ctx.statistics(days).queryKey,
    queryFn: () => adminApi.statistics(days),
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
