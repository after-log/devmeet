import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { useChatsStore } from '@/stores/chats';

export const useLoadOlderMessages = (profileId: string) =>
  useMutation({
    mutationKey: mutationKeys.member.loadOlderMessages(profileId).mutationKey,
    mutationFn: () => useChatsStore.getState().loadOlder(profileId),
  });
