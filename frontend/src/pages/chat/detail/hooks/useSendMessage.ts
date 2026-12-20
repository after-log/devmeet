import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mutationKeys } from '@/lib/query-keys';
import { api } from '@/lib/api';
import { memberSnapshotQuery, sessionQuery } from '@/lib/member-queries';
import { useDemoStore } from '@/stores/demo';
import { parseForm } from '@/validation/forms';
import { messageTextSchema } from '@/validation/community';
import { messagesQuery } from '../../messagesQuery';
import { mergeLatest } from '../../messageCache';

export const useSendMessage = (profileId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationKey: mutationKeys.member.sendMessage(profileId).mutationKey,
    mutationFn: async (text: string) => {
      const trimmed = parseForm(messageTextSchema, text);
      const { demo, demoSend, connections } = useDemoStore.getState();
      const owner = client.getQueryData(sessionQuery.queryKey)?.user?.id ?? '';
      if (!demo && !owner) throw new Error('로그인이 필요해요.');
      const matches = demo
        ? connections.matches
        : client.getQueryData(memberSnapshotQuery(owner).queryKey)?.connections
            .matches;
      if (!matches?.some((p) => p.id === profileId))
        throw new Error('서로 좋아요를 보낸 상대와만 대화할 수 있어요.');
      if (demo) return demoSend(profileId, trimmed);
      const { message } = await api.send(profileId, trimmed);
      return { owner, message };
    },
    onSuccess: (result) => {
      if (!result || useDemoStore.getState().demo) return;
      const { owner, message } = result;
      if (client.getQueryData(sessionQuery.queryKey)?.user?.id !== owner)
        return;
      client.setQueryData(messagesQuery(owner, profileId).queryKey, (current) =>
        mergeLatest(current, { messages: [message], nextCursor: null }),
      );
    },
  });
};
