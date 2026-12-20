import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/query-keys';
import { mergeLatest, type MessagePage } from './messageCache';

export const messagesQuery = (owner: string, peer: string, before?: string) => {
  const queryKey = queryKeys.member
    .account(owner)
    ._ctx.messages(peer)
    ._ctx.page(before).queryKey;
  return queryOptions({
    queryKey,
    queryFn: async ({ client }) => {
      const page = await api.messages(peer, before);
      if (before) return page;
      return mergeLatest(client.getQueryData<MessagePage>(queryKey), page);
    },
    staleTime: 0,
    ...(before && { gcTime: 0 }),
  });
};
