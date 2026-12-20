import type { ReactNode } from 'react';

export function ModalActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5.75 flex flex-wrap justify-end gap-2.25">
      {children}
    </div>
  );
}
