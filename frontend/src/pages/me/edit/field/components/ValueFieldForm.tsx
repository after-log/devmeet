import { useState } from 'react';
import { useProfileFieldForm } from '../hooks/useProfileFieldForm';
import ProfileFieldForm from './ProfileFieldForm';
import type { EditableProfileField } from '@/types';
import ProfileValueInput, { type ValueConfig } from './ProfileValueInput';

const ValueFieldForm = ({
  field,
  config,
  initialValue,
}: {
  field: EditableProfileField;
  config: ValueConfig;
  initialValue: string;
}) => {
  const [value, setValue] = useState(initialValue);
  const { formProps } = useProfileFieldForm(field, () => {
    if (config.kind === 'number')
      return value === '' ? undefined : Number(value);
    if (config.kind === 'tags')
      return value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
    return value;
  });
  return (
    <ProfileFieldForm {...formProps}>
      {config.kind !== 'choice' && (
        <label className="sr-only" htmlFor="edit-value">
          {config.label}
        </label>
      )}
      <ProfileValueInput
        config={config}
        value={value}
        setValue={setValue}
        isPending={formProps.isPending}
      />
    </ProfileFieldForm>
  );
};
export default ValueFieldForm;
