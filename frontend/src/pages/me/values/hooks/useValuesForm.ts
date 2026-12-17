import { useShallow } from 'zustand/react/shallow';
import { useSessionUser } from '@/hooks/queries/useMemberSession';
import { useDemoStore } from '@/stores/demo';
import { useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { useProfileMutations } from '@/hooks/queries/useProfileMutations';
import type { ValueSection } from '@/hooks/useValueCatalog';
import type { ValueAnswer } from '@/types';
import { createValueAnswersSchema } from '@/validation/profile';
import { normalizeValueAnswers, publicValueAnswers } from '@/lib/value-answers';

export const useValuesForm = (sections: ValueSection[]) => {
  const profileMutations = useProfileMutations();
  const questions = sections.flatMap((section) => section.questions);
  const total = questions.length;
  const user = useSessionUser();
  const { demo, demoValueAnswers } = useDemoStore(
    useShallow(({ demo, demoValueAnswers }) => ({ demo, demoValueAnswers })),
  );
  const initial = demo ? demoValueAnswers : (user?.profile?.valueAnswers ?? {});

  const schema = createValueAnswersSchema(questions);
  const form = useSchemaForm(z.object({ valueAnswers: schema }), {
    defaultValues: {
      valueAnswers: normalizeValueAnswers(initial, questions),
    },
  });
  const answers = form.watch('valueAnswers');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const counts = sections.map(
    (section) =>
      section.questions.filter((q) => answers[q.id]?.choice != null).length,
  );
  const answered = counts.reduce((sum, count) => sum + count, 0);
  const publicCount = publicValueAnswers(answers, questions).length;

  const update = (id: string, patch: Partial<ValueAnswer>) => {
    const current = form.getValues('valueAnswers');
    form.setValue(
      'valueAnswers',
      {
        ...current,
        [id]: { ...(current[id] ?? { choice: null, private: true }), ...patch },
      },
      { shouldValidate: true, shouldDirty: true },
    );
    setError('');
  };
  const togglePublic = (id: string) => {
    const answer = answers[id];
    if (!answer?.choice) return;
    const next = schema.safeParse({
      ...answers,
      [id]: { ...answer, private: !answer.private },
    });
    if (!next.success) {
      toast(next.error.issues[0].message);
      return;
    }
    update(id, { private: !answer.private });
  };
  const save = form.handleSubmit(async ({ valueAnswers: answers }) => {
    setSaving(true);
    setError('');
    try {
      let savedAnswers = answers;
      if (demo) useDemoStore.getState().setDemoValueAnswers(answers);
      else {
        const { profile } = await profileMutations.saveValues(answers);
        savedAnswers = normalizeValueAnswers(
          profile.valueAnswers ?? {},
          questions,
        );
      }
      form.reset({ valueAnswers: savedAnswers });
      toast(demo ? '체험용 답변을 저장했어요.' : '가치관을 저장했어요.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  });

  return {
    answers,
    counts,
    answered,
    total,
    publicCount,
    saving,
    update,
    togglePublic,
    saveProps: {
      demo,
      dirty: form.formState.isDirty,
      errors: form.formState.errors,
      error,
      save,
    },
  };
};
