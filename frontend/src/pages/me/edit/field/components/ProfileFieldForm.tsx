import type { ReactNode } from 'react';
import PixelLoader from '@/components/pixel/PixelLoader';
import type { useProfileFieldForm } from '../hooks/useProfileFieldForm';

type Props = ReturnType<typeof useProfileFieldForm>['formProps'] & {
  children: ReactNode;
};

const ProfileFieldForm = ({
  onSubmit,
  children,
  error,
  isPending,
  disabled,
}: Props) => (
  <form noValidate onSubmit={onSubmit}>
    {children}
    {error && (
      <p role="alert" className="mt-3 text-sm text-danger">
        {error}
      </p>
    )}
    <button
      className="btn full mt-5"
      type="submit"
      disabled={disabled || isPending}
    >
      {isPending ? <PixelLoader label="저장 중" /> : '저장하기'}
    </button>
  </form>
);
export default ProfileFieldForm;
