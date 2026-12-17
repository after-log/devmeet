import { useDemoStore } from '@/stores/demo';
import { refreshMember } from '@/hooks/queries/useMemberData';
import { useMemberId } from '@/hooks/queries/useMemberSession';
import { useEffect } from 'react';
import { useChatsStore } from '@/stores/chats';

export const useMemberEvents = () => {
  const demo = useDemoStore((s) => s.demo);
  const owner = useMemberId();
  useEffect(() => {
    if (demo || !owner) return;
    const events = new EventSource('/api/events');
    const refreshAll = () => void refreshMember();
    const message = (event: MessageEvent) => {
      const { peerId } = JSON.parse(event.data);
      void useChatsStore
        .getState()
        .loadMessages(peerId)
        .catch(() => void refreshMember());
    };
    ['like', 'match', 'connections', 'profile'].forEach((kind) =>
      events.addEventListener(kind, refreshAll),
    );
    events.addEventListener('message', message);
    return () => {
      events.close();
    };
  }, [demo, owner]);
};
