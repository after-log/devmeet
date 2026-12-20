import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { refreshMember } from '@/lib/refreshMember';
import { useDemoStore } from '@/stores/demo';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';

export const useMemberEvents = () => {
  const demo = useDemoStore((s) => s.demo);
  const owner = useMemberId();
  const client = useQueryClient();
  useEffect(() => {
    if (demo || !owner) return;
    const events = new EventSource('/api/events');
    const refreshAll = () => void refreshMember();
    const message = (event: MessageEvent) => {
      const { peerId } = JSON.parse(event.data);
      const queryKey = queryKeys.member
        .account(owner)
        ._ctx.messages(peerId)
        ._ctx.page().queryKey;
      void client
        .invalidateQueries({ queryKey, exact: true }, { throwOnError: true })
        .catch(refreshAll);
    };
    ['like', 'match', 'connections', 'profile'].forEach((kind) =>
      events.addEventListener(kind, refreshAll),
    );
    events.addEventListener('message', message);
    return () => {
      events.close();
    };
  }, [client, demo, owner]);
};
