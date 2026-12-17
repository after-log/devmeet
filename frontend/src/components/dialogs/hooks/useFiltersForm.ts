import { useShallow } from 'zustand/react/shallow';
import { useSessionUser } from '@/hooks/queries/useMemberSession';
import { useDemoStore } from '@/stores/demo';
import { toast } from 'sonner';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { preferencesSchema } from '@/validation/profile';
import { useProfileMutations } from '@/hooks/queries/useProfileMutations';

export const useFiltersForm = (close: () => void) => {
  const user = useSessionUser();
  const { demo, preferences } = useDemoStore(
    useShallow(({ demo, preferences }) => ({ demo, preferences })),
  );
  const profileMutations = useProfileMutations();
  const profile = demo ? preferences : (user?.profile ?? preferences);
  const form = useSchemaForm(preferencesSchema, {
    defaultValues: {
      region: profile.region ?? '',
      minAge: profile.minAge ?? 19,
      maxAge: profile.maxAge ?? 60,
    },
  });

  const save = form.handleSubmit(async (patch) => {
    try {
      if (demo || !user?.profile) useDemoStore.getState().setPreferences(patch);
      else {
        await profileMutations.saveProfile({ ...user.profile, ...patch });
      }
      close();
      toast('추천 조건을 저장했어요.');
    } catch (err) {
      toast((err as Error).message);
    }
  });
  return { form, save };
};
