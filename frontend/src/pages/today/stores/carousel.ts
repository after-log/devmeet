import { useShallow } from 'zustand/react/shallow';
import { create } from 'zustand';

export const useCarouselStore = create<{
  index: number;
  setIndex: (index: number) => void;
}>()((set) => ({
  index: 0,
  setIndex: (index) => set({ index }),
}));

export const useRecommendationCarousel = (count: number) => {
  return useCarouselStore(
    useShallow(({ index, setIndex }) => ({
      index: Math.min(index, Math.max(0, count - 1)),
      setIndex,
    })),
  );
};
