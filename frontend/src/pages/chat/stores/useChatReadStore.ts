import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface ChatReadState {
  readAt: Record<string, number>;
  markRead: (key: string, readThrough: number) => void;
}

export const chatKey = (ownerId: string, profileId: string) =>
  `${ownerId}:${profileId}`;

export const useChatReadStore = create<ChatReadState>()(
  persist(
    (set, get) => ({
      readAt: {},
      markRead: (key, readThrough) => {
        if ((get().readAt[key] ?? 0) >= readThrough) return;
        set((s) => ({ readAt: { ...s.readAt, [key]: readThrough } }));
      },
    }),
    {
      name: 'devmeet.chat-read-state',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ readAt: state.readAt }),
    },
  ),
);
