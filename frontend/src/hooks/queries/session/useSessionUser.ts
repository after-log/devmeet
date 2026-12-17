import { useQuery } from '@tanstack/react-query';
import { sessionQuery } from '@/lib/member-queries';

export const useSessionUser = () =>
  useQuery({ ...sessionQuery, enabled: false, select: (data) => data.user })
    .data ?? null;
