import { useConnections } from '@/hooks/queries/connection/useConnections';
import type { LikeEntry } from '@/types/likes';

export const useLikes = (): LikeEntry[] => {
  const connections = useConnections();
  return [
    ...connections.received.map((p) => ({
      profileId: p.id,
      direction: 'received' as const,
      likedAt: null,
    })),
    ...connections.sent.map((p) => ({
      profileId: p.id,
      direction: 'sent' as const,
      likedAt: null,
    })),
  ];
};
