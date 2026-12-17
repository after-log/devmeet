import { usePhotoUpload } from '@/hooks/queries/profile/usePhotoUpload';
import { useShallow } from 'zustand/react/shallow';
import { useOnboardingStore } from '@/pages/onboarding/stores/onboarding';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { createOnboardingFieldsSchema } from '@/validation/profile';
import { splitLocation } from '@/data/options';
import type { Draft } from '@/types';
import { QUESTIONS } from '../constants/questions';
import type { OnboardingFormProps } from './useOnboarding';

export const useOnboardingForm = ({
  isPending,
  save,
  photos,
}: OnboardingFormProps) => {
  const { draft, setDraft, step, setStep } = useOnboardingStore(
    useShallow(({ draft, setDraft, step, setStep }) => ({
      draft,
      setDraft,
      step,
      setStep,
    })),
  );
  useEffect(() => {
    if (draft.city === undefined && draft.location)
      setDraft(splitLocation(draft.location));
  }, [draft.city, draft.location, setDraft]);
  const [error, setError] = useState('');
  const questions = QUESTIONS.filter(
    (q) => !q.devOnly || draft.role === 'developer',
  );
  const index = Math.min(step, questions.length - 1);
  const question = questions[index];
  const last = index === questions.length - 1;
  const form = useSchemaForm(createOnboardingFieldsSchema(question.fields), {
    values: {
      ...draft,
      photos,
      tagsText: draft.tagsText ?? draft.tags?.join(', ') ?? '',
    },
  });
  // 오류 문구는 '다음'을 눌러 본 뒤부터 보여 준다
  const [attempted, setAttempted] = useState(false);
  const advanceTimer = useRef<number>(undefined);
  useEffect(() => {
    setAttempted(false);
    setError('');
    form.clearErrors();
    return () => window.clearTimeout(advanceTimer.current);
  }, [index, form.clearErrors]);
  const selectChip = (
    key: 'education' | 'smoking' | 'drinking' | 'religion',
    value: string,
  ) => {
    form.setValue(key, value, { shouldValidate: attempted });
    setDraft({ [key]: value });
  };
  /** 고르고 잠깐 선택 표시를 보여 준 뒤 다음 화면으로 */
  const pickAndGo = (patch: Draft) => {
    for (const [key, value] of Object.entries(patch))
      form.setValue(key, value, { shouldValidate: true });
    setDraft(patch);
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => setStep(index + 1), 240);
  };

  const missing = (
    question.id === 'preference' ? (['preference'] as const) : question.fields
  ).filter((field) => {
    const value = form.getValues(field);
    if (field === 'photos') return photos.length < 3;
    return value === undefined || value === null || String(value).trim() === '';
  }).length;

  const updatePhotos = (next: string[]) => {
    setDraft({ photos: next, photo: next[0] ?? '' });
    form.setValue('photos', next, { shouldValidate: attempted });
  };
  const uploadPhotos = usePhotoUpload(photos, updatePhotos);

  const next = async (event?: FormEvent) => {
    event?.preventDefault();
    if (uploadPhotos.isPending || isPending) return;
    setError('');
    setAttempted(true);
    if (!(await form.trigger(undefined, { shouldFocus: true }))) return;
    if (!last) return setStep(index + 1);
    try {
      await save();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const selectCity = (city: string) => {
    form.setValue('city', city, { shouldValidate: attempted });
    form.setValue('district', '', { shouldValidate: attempted });
    setDraft({ city, district: '' });
  };
  return {
    question,
    index,
    total: questions.length,
    last,
    missing,
    attempted,
    error,
    form,
    next,
    isPending,
    uploadPhotos,
    fields: {
      form,
      draft,
      setDraft,
      selectChip,
      pickAndGo,
      selectCity,
      photoProps: {
        photos,
        disabled: isPending,
        onChange: updatePhotos,
        uploadPhotos,
        onError: setError,
        showHint: false,
      },
    },
  };
};
export type StepFields = ReturnType<typeof useOnboardingForm>['fields'];
