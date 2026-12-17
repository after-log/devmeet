import { useMemberId } from '@/hooks/queries/useMemberSession';
import { useDemoStore } from '@/stores/demo';
import { sessionQuery } from '@/lib/member-queries';
import { queryKeys, mutationKeys } from '@/lib/query-keys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { parseForm } from '@/validation/forms';
import { profileSchema } from '@/validation/profile';
import { usePhotoUpload } from './usePhotoUpload';
import type { EditableProfileField, Profile } from '@/types';

export const useProfileMutations = () => {
  const client = useQueryClient();
  const owner = useMemberId();
  const saved = async ({ profile }: { profile: Profile }) => {
    const current = client.getQueryData(sessionQuery.queryKey);
    if (
      useDemoStore.getState().demo ||
      !current?.user ||
      current.user.id !== owner
    )
      return;

    await client.cancelQueries({ queryKey: sessionQuery.queryKey });
    client.setQueryData(sessionQuery.queryKey, (session) =>
      session?.user && session.user.id === owner
        ? { user: { ...session.user, profile } }
        : session,
    );
    await client.invalidateQueries({
      queryKey: queryKeys.member.account(owner).queryKey,
    });
  };
  const profile = useMutation({
    mutationKey: mutationKeys.member.profile(owner).mutationKey,
    mutationFn: (input: Partial<Profile>) =>
      api.saveProfile(parseForm(profileSchema, input)),
    onSuccess: saved,
  });
  const values = useMutation({
    mutationKey: mutationKeys.member.values(owner).mutationKey,
    mutationFn: api.saveValues,
    onSuccess: saved,
  });
  const field = useMutation({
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
  const photo = usePhotoUpload(owner);
  return {
    saveProfile: profile.mutateAsync,
    updateProfileField: field.mutateAsync,
    saveValues: values.mutateAsync,
    photo: photo.mutateAsync,
  };
};
