import { toast } from 'sonner';
import { useApp } from '@/stores/app';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { preferencesSchema } from '@/validation/profile';
import { useProfileMutations } from '@/hooks/queries/useProfileMutations';

export const useFiltersForm = (close: () => void) => {
  const { user, demo, draft, setDraft } = useApp();
  const profileMutations = useProfileMutations();
  const profile = user?.profile ?? draft;
  const form = useSchemaForm(preferencesSchema, {
    defaultValues: {
      region: profile.region ?? '',
      minAge: profile.minAge ?? 19,
      maxAge: profile.maxAge ?? 60,
    },
  });

  const save = form.handleSubmit(async (patch) => {
    try {
      if (demo || !user?.profile) setDraft(patch);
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
