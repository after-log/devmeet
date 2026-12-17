import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { adminApi } from '../../api';
import { useInvalidateAdminData } from '../../hooks/useInvalidateAdminData';

export const useDeleteMatchingPreset = () => {
  const onSuccess = useInvalidateAdminData();
  return useMutation({
    mutationKey: mutationKeys.admin.matchingDelete.mutationKey,
    mutationFn: adminApi.deleteMatchingPreset,
    onSuccess,
  });
};
