import PixelLoader from '@/components/pixel/PixelLoader';
import { ArrowRight } from 'lucide-react';
import { FormErrors } from '@/components/ui/form-errors';
import type { OnboardingFormProps } from '../hooks/useOnboarding';
import { useOnboardingForm } from '../hooks/useOnboardingForm';
import OnboardingStep from './OnboardingStep';

export default function OnboardingForm(props: OnboardingFormProps) {
  const {
    question,
    index,
    total,
    last,
    missing,
    attempted,
    error,
    form,
    next,
    isPending,
    uploadPhotos,
    fields,
  } = useOnboardingForm(props);
  return (
    <form className="onboard" onSubmit={next} noValidate>
      <div
        className="onboard-progress"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-label="프로필 작성 단계"
      >
        <i style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
      <div className="onboard-step" key={question.id}>
        <p className="eyebrow">
          {index + 1} / {total}
        </p>
        <h2 className="onboard-hero">{question.title}</h2>
        {question.hint && <p className="onboard-lead">{question.hint}</p>}
        <div className="onboard-body">
          <OnboardingStep id={question.id} {...fields} />
        </div>
        <p className="error" role="alert">
          {error}
        </p>
        {attempted && <FormErrors errors={form.formState.errors} />}
      </div>
      {/* 하나만 고르는 질문은 누르면 넘어가므로, 이미 골라 둔 값이 있을 때만 다음 버튼을 보여 준다 */}
      {(!question.auto || missing === 0) && (
        <div className="onboard-actions">
          <button
            type="submit"
            className="btn full"
            disabled={uploadPhotos.isPending || isPending}
            aria-disabled={missing > 0}
          >
            {isPending ? (
              <PixelLoader label="저장 중" />
            ) : (
              <>
                {last ? '가입 완료' : '다음'}{' '}
                <ArrowRight className="ico" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}
    </form>
  );
}
