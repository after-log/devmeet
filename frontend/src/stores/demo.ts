import { create } from 'zustand';
import { demoPeople } from '@/data/members';
import type {
  Connections,
  Message,
  Person,
  Recommendations,
  ValueAnswers,
  Profile,
} from '@/types';

type Preferences = Pick<Profile, 'region' | 'minAge' | 'maxAge'>;
interface DemoState {
  demo: boolean;
  recommendations: Recommendations;
  connections: Connections;
  preferences: Preferences;
  demoValueAnswers: ValueAnswers;
  demoMessages: Record<string, Message[]>;
  startDemo: () => void;
  exitDemo: () => void;
  setPreferences: (preferences: Preferences) => void;
  setDemoValueAnswers: (answers: ValueAnswers) => void;
  like: (person: Person) => boolean;
  demoBlock: (id: string) => void;
  demoSend: (id: string, text: string) => void;
}
const initial = () => ({
  demo: false,
  recommendations: { people: [], liked: [], remaining: 3, day: 'demo' },
  connections: { sent: [], received: [], matches: [] },
  preferences: { region: '', minAge: 19, maxAge: 60 },
  demoValueAnswers: {},
  demoMessages: {},
});
export const useDemoStore = create<DemoState>()((set, get) => ({
  ...initial(),
  startDemo: () => {
    const state = initial();
    set({
      ...state,
      demo: true,
      recommendations: { ...state.recommendations, people: demoPeople },
    });
  },
  exitDemo: () => set(initial()),
  setPreferences: (preferences) => set({ preferences }),
  setDemoValueAnswers: (demoValueAnswers) => set({ demoValueAnswers }),
  like: (person) => {
    const { recommendations, connections } = get();
    if (
      recommendations.liked.includes(person.id) ||
      recommendations.remaining <= 0
    )
      return false;
    set({
      recommendations: {
        ...recommendations,
        liked: [...recommendations.liked, person.id],
        remaining: recommendations.remaining - 1,
      },
      connections: {
        sent: [...connections.sent, person],
        received: [...connections.received, person],
        matches: [...connections.matches, person],
      },
    });
    return true;
  },
  demoSend: (id, text) =>
    set((s) => ({
      demoMessages: {
        ...s.demoMessages,
        [id]: [
          ...(s.demoMessages[id] ?? []),
          {
            id: crypto.randomUUID(),
            sender: 'demo-me',
            text,
            created: Date.now(),
          },
        ],
      },
    })),
  demoBlock: (id) =>
    set((s) => ({
      recommendations: {
        ...s.recommendations,
        people: s.recommendations.people.filter((p) => p.id !== id),
      },
      connections: {
        sent: s.connections.sent.filter((p) => p.id !== id),
        received: s.connections.received.filter((p) => p.id !== id),
        matches: s.connections.matches.filter((p) => p.id !== id),
      },
    })),
}));
