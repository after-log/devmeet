import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import { request } from '@/lib/api';
type Dashboard = {
  counts: Record<string, number>;
  photos: {
    id: string;
    name: string;
    photo: string;
    photos: string[];
    status: string;
  }[];
  reports: {
    id: string;
    senderId: string;
    targetId: string;
    reason: string;
    status: string;
  }[];
  pool: { role: string; count: number }[];
};
export const useLegacyAdmin = (page: number, enabled: boolean) => {
  const query = useQuery({
    queryKey: queryKeys.admin.legacy(page).queryKey,
    queryFn: () => request<Dashboard>('/admin?page=' + page),
    enabled,
  });
  return { data: query.data, error: query.error?.message ?? '' };
};
