import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Toolbar({
  search,
  onSearch,
  placeholder,
  children,
  inset = false,
}: {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  children?: ReactNode;
  inset?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3.5 max-sm:gap-2',
        inset ? 'px-6 py-5 max-sm:p-4' : 'mb-5.5',
      )}
    >
      <div className="relative w-85 max-w-full max-sm:w-full">
        <Search
          size={17}
          className="absolute top-3.25 left-3.25 text-neutral-600 max-sm:left-2.5 max-sm:size-3.5"
        />
        <input
          className="min-h-10.5 w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 pr-3 pl-9.75 text-sm text-[#262626] placeholder:text-neutral-600 max-sm:pl-7.75 max-sm:text-[13px]"
          aria-label="검색"
          placeholder={placeholder}
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      {children}
    </div>
  );
}
