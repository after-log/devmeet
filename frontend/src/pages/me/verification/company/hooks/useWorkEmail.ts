import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import { request } from '@/lib/api';
import type { WorkEmailStatus } from '@/lib/workEmail';

export const useWorkEmail = () => {
  const owner = useMemberId();
  const key = queryKeys.member.account(owner)._ctx.workEmail.queryKey;
  return useQuery({
    queryKey: key,
    queryFn: () => request<WorkEmailStatus>('/work-email'),
    enabled: !!owner,
  });
};
