import { cn } from '@/lib/utils';

export function Tabs({
  options,
  value,
  onChange,
  inset = false,
}: {
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
  inset?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex gap-6.25 overflow-x-auto border-b border-[#e5e5e5] max-sm:gap-4.5',
        inset ? 'px-6 max-sm:px-4' : 'mb-5.5',
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'border-0 border-b-2 bg-transparent px-px pt-3.25 pb-3.75 text-sm whitespace-nowrap max-sm:text-[13px]',
            value === option.value
              ? 'border-b-[#262626] font-semibold text-[#262626]'
              : 'border-b-transparent text-neutral-600',
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span
              className={cn(
                'ml-1.75 inline-block rounded-md px-1.5 py-px text-[12px]',
                value === option.value
                  ? 'bg-[#e5e5e5] text-[#404040]'
                  : 'bg-[#f5f5f5] text-neutral-600',
              )}
            >
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
