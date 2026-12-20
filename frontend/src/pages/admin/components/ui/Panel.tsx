import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-[11px] border border-[#e5e5e5] bg-white',
        className,
      )}
    >
      {children}
    </section>
  );
}
