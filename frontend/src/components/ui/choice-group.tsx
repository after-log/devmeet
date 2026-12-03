import { Check } from 'lucide-react';

export const ChoiceGroup = ({
  id,
  label,
  options,
  value,
  onValueChange,
  disabled,
  chips = false,
}: {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  /** 선택지가 많을 때: 글자 길이에 맞춘 알약 버튼을 줄바꿈하며 늘어놓는다 */
  chips?: boolean;
}) => (
  <fieldset className="mt-5.5 border-0 p-0" disabled={disabled}>
    <legend className="mb-2.25 p-0 text-[13px] text-fg-3">{label}</legend>
    <div className={chips ? 'flex flex-wrap gap-2' : 'grid grid-cols-2 gap-2'}>
      {options.map((option) => (
        <label key={option} className="relative cursor-pointer">
          <input
            className="peer sr-only"
            type="radio"
            name={id}
            value={option}
            checked={value === option}
            onChange={() => onValueChange(option)}
          />
          <span
            className={`flex items-center ${chips ? 'min-h-10 rounded-full px-4' : 'min-h-12 rounded-md px-3'} justify-center gap-2 border border-line-strong bg-surface py-2.5 text-center text-[13px] text-fg-3 transition-colors peer-checked:border-point peer-checked:bg-mine peer-checked:text-mine-fg peer-focus-visible:ring-2 peer-focus-visible:ring-point peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-canvas hover:border-hover-line`}
          >
            {value === option && <Check className="size-3.5 text-point" />}
            {option}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);
