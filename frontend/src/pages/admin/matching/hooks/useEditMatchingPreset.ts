import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { adminApi } from '../../api';
import { useInvalidateAdminData } from '../../hooks/useInvalidateAdminData';

export const useEditMatchingPreset = () => {
  const onSuccess = useInvalidateAdminData();
  return useMutation({
    mutationKey: mutationKeys.admin.matchingEdit.mutationKey,
    mutationFn: ({
      id,
      draft,
    }: {
      id: string;
      draft: Parameters<typeof adminApi.editMatchingPreset>[1];
    }) => adminApi.editMatchingPreset(id, draft),
    onSuccess,
  });
};
