import { Select, type SelectOption } from '@/components/ui/select';

const ProfileSelect = ({
  options,
  value,
  onValueChange,
  disabled,
}: {
  options: SelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  disabled: boolean;
}) => {
  const hasValue = options.some(
    (option) => (typeof option === 'string' ? option : option.value) === value,
  );
  return (
    <Select
      id="edit-value"
      value={value}
      options={value && !hasValue ? [value, ...options] : options}
      onValueChange={onValueChange}
      disabled={disabled}
    />
  );
};
export default ProfileSelect;
