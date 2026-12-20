import { useMutation } from '@tanstack/react-query';
import { replaceAdminSession } from '@/lib/query-client';
import { mutationKeys } from '@/lib/query-keys';
import { adminApi } from '../../api';

export const useAdminLogin = () =>
  useMutation({
    mutationKey: mutationKeys.admin.login.mutationKey,
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      adminApi.login(id, password),
    onSuccess: replaceAdminSession,
  });
