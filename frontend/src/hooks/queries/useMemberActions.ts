import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { useDemoStore } from '@/stores/demo';
import { api } from '@/lib/api';
import { endMemberSession, queryClient } from '@/lib/query-client';
import { memberSnapshotQuery, sessionQuery } from '@/lib/member-queries';
import type { Person } from '@/types';

export const useMemberActions = () => {
  const like = useMutation({
    mutationKey: mutationKeys.member.like.mutationKey,
    mutationFn: async (person: Person) => {
      const demo = useDemoStore.getState();
      if (demo.demo) return demo.like(person);
      const owner = queryClient.getQueryData(sessionQuery.queryKey)?.user?.id;
      if (!owner) throw new Error('로그인이 필요해요.');
      const { queryKey } = memberSnapshotQuery(owner);
      if (
        queryClient
          .getQueryData(queryKey)
          ?.recommendations.liked.includes(person.id)
      )
        return false;
      const { matched } = await api.like(person.id);
      await queryClient.invalidateQueries({ queryKey });
      return matched;
    },
  });
  const logout = useMutation({
    mutationKey: mutationKeys.member.logout.mutationKey,
    mutationFn: async () => {
      const { demo, exitDemo } = useDemoStore.getState();
      if (demo) return exitDemo();
      await api.logout();
      await endMemberSession();
    },
  });
  return { like: like.mutateAsync, logout: logout.mutateAsync };
};
