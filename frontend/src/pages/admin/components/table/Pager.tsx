import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Pager({
  page,
  total,
  change,
}: {
  page: number;
  total: number;
  change: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / 8));
  return (
    <nav
      aria-label="페이지 이동"
      className="flex items-center justify-center py-5 text-sm text-neutral-500"
    >
      <div className="flex items-center gap-1.25">
        <button
          className="grid size-9 place-items-center rounded-md border border-transparent bg-transparent"
          aria-label="이전 페이지"
          disabled={!page}
          onClick={() => change(page - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: pages }, (_, i) => (
          <button
            key={i}
            aria-label={`${i + 1}페이지`}
            aria-current={page === i ? 'page' : undefined}
            className={cn(
              'grid size-9 place-items-center rounded-md border',
              page === i
                ? 'border-neutral-800 bg-neutral-800 text-white'
                : 'border-transparent bg-transparent',
            )}
            onClick={() => change(i)}
          >
            {i + 1}
          </button>
        ))}
        <button
          className="grid size-9 place-items-center rounded-md border border-transparent bg-transparent"
          aria-label="다음 페이지"
          disabled={page + 1 >= pages}
          onClick={() => change(page + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
