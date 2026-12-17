import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { preparePhotoUpload } from '@/lib/preparePhotoUpload';

export const usePhotoUpload = (
  photos: string[],
  onChange: (photos: string[]) => void,
) => {
  const owner = useMemberId();
  return useMutation({
    mutationKey: mutationKeys.member.photo(owner).mutationKey,
    mutationFn: async (files: File[]) => {
      const uploaded = [...photos];
      for (const file of files) {
        const { photo } = await api.photo(await preparePhotoUpload(file));
        uploaded.push(photo);
        onChange([...uploaded]);
      }
    },
  });
};
