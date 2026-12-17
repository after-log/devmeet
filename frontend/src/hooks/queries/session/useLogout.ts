import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useDemoStore } from '@/stores/demo';
import { endMemberSession } from '@/lib/query-client';

export const useLogout = () =>
  useMutation({
    mutationKey: mutationKeys.member.logout.mutationKey,
    mutationFn: async () => {
      const { demo, exitDemo } = useDemoStore.getState();
      if (demo) return exitDemo();
      await api.logout();
      await endMemberSession();
    },
  });
