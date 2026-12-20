import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function IconButton({
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(
        'inline-grid size-8 shrink-0 place-items-center rounded-md border-0 bg-transparent text-neutral-600 hover:bg-[#f5f5f5]',
        className,
      )}
      {...props}
    />
  );
}
