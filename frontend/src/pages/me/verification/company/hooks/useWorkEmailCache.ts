import { useQueryClient } from '@tanstack/react-query';
import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { sessionQuery } from '@/lib/member-queries';
import { queryKeys } from '@/lib/query-keys';
import type { WorkEmailStatus } from '@/lib/workEmail';

export const useWorkEmailCache = () => {
  const client = useQueryClient();
  const owner = useMemberId();
  return (status: WorkEmailStatus) => {
    if (
      !owner ||
      client.getQueryData(sessionQuery.queryKey)?.user?.id !== owner
    )
      return;
    client.setQueryData(
      queryKeys.member.account(owner)._ctx.workEmail.queryKey,
      status,
    );
  };
};
