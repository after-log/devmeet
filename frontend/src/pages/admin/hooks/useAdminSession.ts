import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api';

export const useAdminSession = () =>
  useQuery({
    queryKey: queryKeys.admin.session.queryKey,
    queryFn: adminApi.me,
    staleTime: 0,
  });
