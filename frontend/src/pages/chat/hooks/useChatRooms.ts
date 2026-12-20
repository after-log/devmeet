import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useConnections } from '@/hooks/queries/connection/useConnections';
import { useShallow } from 'zustand/react/shallow';
import { useDemoStore } from '@/stores/demo';
import { useQueries } from '@tanstack/react-query';
import { messagesQuery } from '../messagesQuery';
import { chatKey, useChatReadStore } from '../stores/useChatReadStore';
import { OPENERS } from '@/data/options';
import type { ChatRoom } from '@/types/chats';

export const useChatRooms = (profileId?: string) => {
  const connections = useConnections();
  const userId = useMemberId();
  const { demo, demoMessages } = useDemoStore(
    useShallow(({ demo, demoMessages }) => ({ demo, demoMessages })),
  );
  const readAt = useChatReadStore((s) => s.readAt);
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
  const rooms: ChatRoom[] = targets.map((p, index) => {
    const key = chatKey(ownerId, p.id);
    const list = demo
      ? (demoMessages[p.id] ?? [])
      : (queries[index].data?.messages ?? []);
    const incoming = list.filter(
      (message) => message.sender !== userId && message.sender !== 'demo-me',
    );
    return {
      profileId: p.id,
      interests: p.tags,
      starter: OPENERS[0],
      latestReceivedAt: incoming.at(-1)?.created ?? 0,
      unread: incoming.filter((m) => m.created > (readAt[key] ?? 0)).length,
      messages: list.map((m) => ({
        id: m.id,
        sender: m.sender === userId || m.sender === 'demo-me' ? 'me' : 'them',
        text: m.text,
        sentAt: new Date(m.created).toISOString(),
      })),
    };
  });
  const cursor =
    profileId && !demo ? (queries[0]?.data?.nextCursor ?? null) : null;
  return { rooms, profiles: targets, error, isPending, ownerId, cursor };
};
