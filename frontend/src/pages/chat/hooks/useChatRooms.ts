import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useConnections } from '@/hooks/queries/connection/useConnections';
import { useShallow } from 'zustand/react/shallow';
import { useDemoStore } from '@/stores/demo';
import { useQueries } from '@tanstack/react-query';
import { messagesQuery } from '@/lib/member-queries';
import { useEffect } from 'react';
import { chatKey, useChatsStore } from '@/stores/chats';
import { OPENERS } from '@/data/options';
import type { ChatRoom } from '@/types/chats';

export const useChatRooms = (profileId?: string) => {
  const connections = useConnections();
  const userId = useMemberId();
  const { demo, demoMessages } = useDemoStore(
    useShallow(({ demo, demoMessages }) => ({ demo, demoMessages })),
  );
  const { messages, readAt } = useChatsStore(
    useShallow(({ messages, readAt }) => ({ messages, readAt })),
  );
  const ownerId = demo ? 'demo' : (userId ?? '');
  const targets = connections.matches.filter(
    (person) => !profileId || person.id === profileId,
  );
  const queries = useQueries({
    queries: targets.map((person) => ({
      ...messagesQuery(ownerId, person.id),
      enabled: !demo && !!userId,
      refetchInterval: 30_000,
    })),
  });
  const isPending = !demo && queries.some((query) => query.isPending);
  const failed = demo ? [] : queries.filter((query) => query.isError);
  const error = failed.length
    ? {
        message: failed[0].error.message || '메시지를 불러오지 못했어요.',
        isFetching: failed.some((query) => query.isFetching),
        retry: () => {
          for (const query of failed)
            void query.refetch({ cancelRefetch: false });
        },
      }
    : null;
  const revision = queries
    .map((query, index) => `${targets[index].id}:${query.dataUpdatedAt}`)
    .join('|');
  // SSE and paginated history merge by message id into the existing chat projection.
  useEffect(() => {
    const { receiveLatest } = useChatsStore.getState();
    queries.forEach((query, index) => {
      if (query.data) receiveLatest(ownerId, targets[index].id, query.data);
    });
  }, [ownerId, revision]);

  const rooms: ChatRoom[] = connections.matches.map((p) => {
    const key = chatKey(ownerId, p.id);
    const list = demo ? (demoMessages[p.id] ?? []) : (messages[key] ?? []);
    return {
      profileId: p.id,
      interests: p.tags,
      starter: OPENERS[0],
      unread: list.filter(
        (m) =>
          m.sender !== userId &&
          m.sender !== 'demo-me' &&
          m.created > (readAt[key] ?? 0),
      ).length,
      messages: list.map((m) => ({
        id: m.id,
        sender: m.sender === userId || m.sender === 'demo-me' ? 'me' : 'them',
        text: m.text,
        sentAt: new Date(m.created).toISOString(),
      })),
    };
  });
  return { rooms, profiles: connections.matches, error, isPending };
};
