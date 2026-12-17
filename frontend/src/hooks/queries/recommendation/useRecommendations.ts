import { useMemberData } from '../useMemberData';

export const useRecommendations = () => useMemberData((s) => s.recommendations);
