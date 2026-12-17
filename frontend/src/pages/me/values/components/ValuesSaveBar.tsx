import PixelLoader from '@/components/pixel/PixelLoader';
import { FormErrors } from '@/components/ui/form-errors';
import { PUBLIC_VALUE_LIMIT } from '@/lib/value-answers';
import type { useValuesForm } from '../hooks/useValuesForm';

type Props = ReturnType<typeof useValuesForm>['saveProps'] & {
  publicCount: number;
  isPending: boolean;
};
const ValuesSaveBar = ({
  errors,
  error,
  demo,
  dirty,
  save,
  publicCount,
  isPending,
}: Props) => (
  <div className="values-save">
    <FormErrors errors={errors} />
    {error && (
      <p role="alert" className="mb-2 text-xs text-danger">
        {error}
      </p>
    )}
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 text-[11px] leading-5 text-fg-3" aria-live="polite">
        <span className="block text-point">
          프로필 공개 {publicCount} / {PUBLIC_VALUE_LIMIT}
        </span>
        {demo
          ? '둘러보기 중인 체험용 답변이에요.'
          : dirty
            ? '변경한 답변을 저장해 주세요.'
            : '저장한 답변은 언제든 바꿀 수 있어요.'}
      </p>
      <button
        type="button"
        className="btn shrink-0"
        disabled={isPending || !dirty}
        onClick={() => void save()}
      >
        {isPending ? <PixelLoader label="저장 중" /> : '저장하기'}
      </button>
    </div>
  </div>
);
export default ValuesSaveBar;
