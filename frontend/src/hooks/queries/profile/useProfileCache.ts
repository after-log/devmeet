import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useDemoStore } from '@/stores/demo';
import { sessionQuery } from '@/lib/member-queries';
import { queryKeys } from '@/lib/query-keys';
import { useQueryClient } from '@tanstack/react-query';
import type { Profile } from '@/types';

export const useProfileCache = () => {
  const client = useQueryClient();
  const owner = useMemberId();
  const saved = async ({ profile }: { profile: Profile }) => {
    const current = client.getQueryData(sessionQuery.queryKey);
    if (
      useDemoStore.getState().demo ||
      !current?.user ||
      current.user.id !== owner
    )
      return;

    await client.cancelQueries({ queryKey: sessionQuery.queryKey });
    client.setQueryData(sessionQuery.queryKey, (session) =>
      session?.user && session.user.id === owner
        ? { user: { ...session.user, profile } }
        : session,
    );
    await client.invalidateQueries({
      queryKey: queryKeys.member.account(owner).queryKey,
    });
  };
  return { owner, saved };
};
