import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useProfileCache } from '@/hooks/queries/profile/useProfileCache';

export const useSaveValues = () => {
  const { owner, saved } = useProfileCache();
  return useMutation({
    mutationKey: mutationKeys.member.values(owner).mutationKey,
    mutationFn: api.saveValues,
    onSuccess: saved,
  });
};
