import { useQuery } from '@tanstack/react-query';
import { sessionQuery } from '@/lib/member-queries';

export const useMemberId = () =>
  useQuery({ ...sessionQuery, enabled: false, select: (data) => data.user?.id })
    .data;
