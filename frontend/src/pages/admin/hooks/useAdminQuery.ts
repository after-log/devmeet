import { useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import type { adminApi } from '../api';

type AdminSession = Awaited<ReturnType<typeof adminApi.me>>;

export const useAdminQuery = <T>(
  username: string,
  options: { queryKey: QueryKey; queryFn: () => Promise<T> },
) => {
  const client = useQueryClient();
  return useQuery({
    ...options,
    // 로그아웃 직후 이전 화면이 언마운트되기 전에도 재조회를 막는다.
    enabled: () => {
      const session = client.getQueryData<AdminSession>(
        queryKeys.admin.session.queryKey,
      );
      return session?.authenticated === true && session.username === username;
    },
  });
};
