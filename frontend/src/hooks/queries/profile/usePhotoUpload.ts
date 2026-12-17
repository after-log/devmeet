import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { preparePhotoUpload } from '@/lib/preparePhotoUpload';

export const usePhotoUpload = () => {
  const owner = useMemberId();
  return useMutation({
    mutationKey: mutationKeys.member.photo(owner).mutationKey,
    mutationFn: async (file: File) => api.photo(await preparePhotoUpload(file)),
  });
};
