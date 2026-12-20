import { useMutation } from '@tanstack/react-query';
import { replaceAdminSession } from '@/lib/query-client';
import { mutationKeys } from '@/lib/query-keys';
import { adminApi } from '../api';

export const useAdminLogout = () =>
  useMutation({
    mutationKey: mutationKeys.admin.logout.mutationKey,
    mutationFn: adminApi.logout,
    onSuccess: () =>
      replaceAdminSession({ authenticated: false, username: '' }),
  });
