import { ChoiceGroup } from '@/components/ui/choice-group';
import type { ProfileFieldConfig } from '../../fields';
import ProfileSelect from './ProfileSelect';

export type ValueConfig = Exclude<
  ProfileFieldConfig,
  { kind: 'photos' | 'location' }
>;

const ProfileValueInput = ({
  config,
  value,
  setValue,
  isPending,
}: {
  config: ValueConfig;
  value: string;
  setValue: (value: string) => void;
  isPending: boolean;
}) => {
  switch (config.kind) {
    case 'choice':
      return (
        <ChoiceGroup
          id="edit-value"
          label={config.label}
          options={config.options}
          value={value}
          onValueChange={setValue}
          disabled={isPending}
        />
      );
    case 'select':
      return (
        <ProfileSelect
          options={config.options}
          value={value}
          onValueChange={setValue}
          disabled={isPending}
        />
      );
    case 'intro':
      return (
        <textarea
          id="edit-value"
          className="min-h-28 w-full rounded-md border border-line-strong bg-surface p-3 text-sm text-fg"
          maxLength={1000}
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
          disabled={isPending}
        />
      );
    case 'number':
      return (
        <input
          id="edit-value"
          type="number"
          inputMode="numeric"
          min={config.min}
          max={config.max}
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
          disabled={isPending}
        />
      );
    case 'tags':
    case 'text':
      return (
        <>
          <input
            id="edit-value"
            type="text"
            maxLength={config.kind === 'tags' ? 120 : config.maxLength}
            value={value}
            onChange={(event) => setValue(event.currentTarget.value)}
            disabled={isPending}
          />
          {config.kind === 'tags' && (
            <p className="mt-2 text-sm text-fg-3">
              쉼표로 구분해서 최대 5개까지 입력할 수 있어요.
            </p>
          )}
        </>
      );
  }
};
export default ProfileValueInput;
