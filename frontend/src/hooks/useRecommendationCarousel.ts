import { useShallow } from 'zustand/react/shallow';
import { useCarouselStore } from '@/pages/today/stores/carousel';

export const useRecommendationCarousel = (count: number) => {
  return useCarouselStore(
    useShallow(({ index, setIndex }) => ({
      index: Math.min(index, Math.max(0, count - 1)),
      setIndex,
    })),
  );
};
