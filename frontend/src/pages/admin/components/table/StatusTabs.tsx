import { cn } from '@/lib/utils';

export function StatusTabs({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label="상태 필터"
      className="flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-[#f5f5f5] p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'min-h-9 rounded-md border-0 px-3 py-1.5 text-sm whitespace-nowrap',
            value === option.value
              ? 'bg-white font-semibold text-[#262626] shadow-sm'
              : 'bg-transparent text-neutral-600 hover:text-[#262626]',
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span className="ml-1.5 text-[12px] opacity-70">
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
