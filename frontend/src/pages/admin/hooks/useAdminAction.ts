import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';

export const useAdminAction = () =>
  useMutation({
    mutationKey: mutationKeys.admin.action.mutationKey,
    mutationFn: (run: () => Promise<unknown>) => run(),
  });
