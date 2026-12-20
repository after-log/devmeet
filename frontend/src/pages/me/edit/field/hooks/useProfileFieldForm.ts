import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import type { EditableProfileField } from '@/types';
import { formErrorMessage } from '@/validation/forms';
import { useUpdateProfileField } from './useUpdateProfileField';

export const useProfileFieldForm = (
  field: EditableProfileField,
  getValue: () => string | number | string[] | undefined,
  disabled = false,
) => {
  const { mutateAsync, isPending } = useUpdateProfileField();
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { state } = useLocation();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled || isPending) return;
    setError('');
    try {
      await mutateAsync({ field, value: getValue() });
      toast('프로필을 저장했어요.');
      if (state?.fromMe || state?.fromProfileEdit) navigate(-1);
      else navigate('/me/edit', { replace: true });
    } catch (error) {
      setError(formErrorMessage(error));
    }
  };

  return { formProps: { onSubmit, error, isPending, disabled }, setError };
};
