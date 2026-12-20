import type { ReactNode } from 'react';

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="mt-4.25 block text-[13px] font-medium text-neutral-600">
      {label}
      {hint && (
        <span className="ml-1.5 text-[12px] font-normal text-neutral-600">
          {hint}
        </span>
      )}
      {children}
    </label>
  );
}
