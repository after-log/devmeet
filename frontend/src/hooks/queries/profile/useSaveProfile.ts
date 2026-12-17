import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { parseForm } from '@/validation/forms';
import { profileSchema } from '@/validation/profile';
import type { Profile } from '@/types';
import { useProfileCache } from './useProfileCache';

export const useSaveProfile = () => {
  const { owner, saved } = useProfileCache();
  return useMutation({
    mutationKey: mutationKeys.member.profile(owner).mutationKey,
    mutationFn: (input: Partial<Profile>) =>
      api.saveProfile(parseForm(profileSchema, input)),
    onSuccess: saved,
  });
};
