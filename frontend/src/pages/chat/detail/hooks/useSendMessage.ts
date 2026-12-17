import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { useChatsStore } from '@/stores/chats';

export const useSendMessage = (profileId: string) =>
  useMutation({
    mutationKey: mutationKeys.member.sendMessage(profileId).mutationKey,
    mutationFn: (text: string) =>
      useChatsStore.getState().sendMessage(profileId, text),
  });
