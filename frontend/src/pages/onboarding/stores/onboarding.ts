import { create } from 'zustand';
import type { Draft } from '@/types';

const freshDraft = (): Draft => ({
  role: 'developer',
  meeting: '주말에 1–2번',
  contact: '바쁜 날에도 짧은 안부',
  preference: '상관없어요',
  smoking: '비흡연',
  drinking: '마시지 않아요',
  religion: '무교',
  education: '대학교 졸업',
  minAge: 19,
  maxAge: 60,
  region: '',
});

interface OnboardingState {
  draft: Draft;
  step: number;
  setDraft: (patch: Draft) => void;
  resetDraft: () => void;
  setStep: (step: number) => void;
}
export const useOnboardingStore = create<OnboardingState>()((set) => ({
  draft: freshDraft(),
  step: 0,
  setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  resetDraft: () => set({ draft: freshDraft(), step: 0 }),
  setStep: (step) => set({ step }),
}));
