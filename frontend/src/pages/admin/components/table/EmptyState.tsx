import { Search } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="flex min-h-55 flex-col items-center justify-center gap-2.25 text-neutral-600">
      <Search size={28} />
      <strong className="text-[14px] text-neutral-600">
        조건에 맞는 항목이 없어요
      </strong>
      <span className="text-[13px]">검색어나 필터를 변경해 보세요.</span>
    </div>
  );
}
