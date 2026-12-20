import type { ReactNode } from 'react';

export function Guidance({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="my-4.5 rounded-lg border border-[#e5e5e5] bg-[#f5f5f5] p-3.75 text-[13px] text-neutral-600">
      <strong className="font-semibold text-neutral-600">{title}</strong>
      {children}
    </div>
  );
}
