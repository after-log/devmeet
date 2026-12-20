import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { parseForm } from '@/validation/forms';
import { profileSchema } from '@/validation/profile';
import type { EditableProfileField } from '@/types';
import { useProfileCache } from '@/hooks/queries/profile/useProfileCache';

export const useUpdateProfileField = () => {
  const { owner, saved } = useProfileCache();
  return useMutation({
    mutationKey: mutationKeys.member.profile(owner).mutationKey,
    mutationFn: ({
      field,
      value,
    }: {
      field: EditableProfileField;
      value: unknown;
    }) =>
      api.updateProfileField(
        field,
        parseForm(profileSchema.shape[field], value),
      ),
    onSuccess: saved,
  });
};
