import type { Message } from '@/types';

export type MessagePage = {
  messages: Message[];
  nextCursor: string | null;
};

function mergeMessages(first: Message[], second: Message[]) {
  const byId = new Map(first.map((message) => [message.id, message]));
  for (const message of second) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.created - b.created);
}

// 최신 조회가 끝나기 전에 전송하거나 불러온 이전 메시지도 유지한다.
export function mergeLatest(
  current: MessagePage | undefined,
  latest: MessagePage,
) {
  if (!current?.messages.length) return latest;
  const first = latest.messages[0];
  const gap =
    latest.nextCursor &&
    first &&
    !current.messages.some((m) => m.id === first.id);
  return {
    messages: mergeMessages(current.messages, latest.messages),
    nextCursor: gap ? latest.nextCursor : current.nextCursor,
  };
}

export function mergeOlder(
  current: MessagePage | undefined,
  cursor: string,
  older: MessagePage,
) {
  if (current?.nextCursor !== cursor) return current;
  return {
    messages: mergeMessages(older.messages, current.messages),
    nextCursor: older.nextCursor,
  };
}
