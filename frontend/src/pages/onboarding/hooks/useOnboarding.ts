import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { useSaveProfile } from '@/hooks/queries/profile/useSaveProfile';
import { useShallow } from 'zustand/react/shallow';
import { useOnboardingStore } from '@/pages/onboarding/stores/onboarding';
import { toast } from 'sonner';
import { useState } from 'react';

export const useOnboarding = () => {
  const user = useSessionUser();
  const { step, draft } = useOnboardingStore(
    useShallow(({ step, draft }) => ({ step, draft })),
  );
  const welcomeKey = user ? `devmeet.welcomed.${user.id}` : '';
  const [welcome, setWelcome] = useState(() => {
    try {
      return !!user && !user.profile && !sessionStorage.getItem(welcomeKey);
    } catch {
      return false;
    }
  });

  const dismissWelcome = () => {
    try {
      sessionStorage.setItem(welcomeKey, '1');
    } catch {
      // 저장 공간이 없으면 이번 화면에서만 닫는다
    }
    setWelcome(false);
  };

  const { mutateAsync: saveProfile, isPending, data } = useSaveProfile();
  const photos = draft.photos ?? (draft.photo ? [draft.photo] : []);
  const save = async () => {
    const tags = (draft.tagsText ?? (draft.tags ?? []).join(', '))
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    await saveProfile({
      ...draft,
      photos,
      location: `${draft.city} ${draft.district}`,
      preference: draft.role === 'non-developer' ? '개발자' : draft.preference,
      tags,
    });
    toast('가입이 완료됐어요. 사진 승인 후 추천이 시작돼요.');
  };

  return {
    user,
    name: draft.name,
    showWelcome: welcome && !user?.profile && step === 0,
    dismissWelcome,
    built: data?.profile,
    formProps: { isPending, save, photos },
  };
};
export type OnboardingFormProps = ReturnType<typeof useOnboarding>['formProps'];
