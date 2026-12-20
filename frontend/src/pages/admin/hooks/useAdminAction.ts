import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mutationKeys, queryKeys } from '@/lib/query-keys';
import { useInvalidateAdminData } from './useInvalidateAdminData';
import { adminActions } from '../adminActions';

export const useAdminAction = (onSaved: (message: string) => void) => {
  const client = useQueryClient();
  const refresh = useInvalidateAdminData();
  const inFlight = useRef(false);
  const mutation = useMutation({
    mutationKey: mutationKeys.admin.action.mutationKey,
    mutationFn: (request: () => Promise<unknown>) => request(),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({
          queryKey: queryKeys.public.valueCatalog.queryKey,
        }),
        refresh(),
      ]);
    },
  });

  const run = async (request: () => Promise<unknown>, message: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      await mutation.mutateAsync(request);
      onSaved(message);
    } catch {
      // 요청 오류는 mutation.error로 다이얼로그와 페이지에 표시한다.
    } finally {
      inFlight.current = false;
    }
  };
  return {
    actions: adminActions(run),
    isPending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
};
