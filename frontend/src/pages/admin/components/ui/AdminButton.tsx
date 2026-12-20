import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/utils';

export function AdminButton({
  variant = 'default',
  className,
  type = 'button',
  ...props
}: ComponentPropsWithRef<'button'> & {
  variant?: 'default' | 'primary' | 'danger';
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3.75 py-2.5 text-sm font-medium whitespace-nowrap',
        variant === 'primary'
          ? 'border-[#262626] bg-[#262626] text-white hover:bg-[#404040]'
          : variant === 'danger'
            ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
            : 'border-[#e5e5e5] bg-white text-neutral-600 hover:bg-[#f5f5f5]',
        className,
      )}
      {...props}
    />
  );
}
