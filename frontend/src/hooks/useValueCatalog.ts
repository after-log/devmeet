import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import demoSections from '@/data/value-questions.json';
import { request } from '@/lib/api';

export type ValueQuestion = {
  id: string;
  text: string;
  /** 문항이 재는 성향 이름(예: 계획성). 진술문 문항에만 있다 */
  axis?: string | null;
  purpose: string;
  options: string[];
};
export type ValueSection = {
  id: string;
  label: string;
  english: string;
  icon: string;
  description: string;
  questions: ValueQuestion[];
};
export const useValueCatalog = (demo = false) => {
  const query = useQuery({
    queryKey: queryKeys.public.valueCatalog.queryKey,
    queryFn: () => request<{ sections: ValueSection[] }>('/value-questions'),
    enabled: !demo,
  });
  return {
    sections: demo ? demoSections : (query.data?.sections ?? []),
    isPending: !demo && query.isPending,
    error: demo ? '' : (query.error?.message ?? ''),
    refresh: () => query.refetch(),
  };
};
