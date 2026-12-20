import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useAdmin } from '../../hooks/useAdmin';
import * as Dialog from '@radix-ui/react-dialog';
import { AdminSurface } from '../ui/AdminSurface';
import { IconButton } from '../ui/IconButton';

export function Modal({
  title,
  description,
  children,
  close,
}: {
  title: string;
  description: string;
  children: ReactNode;
  close: () => void;
}) {
  const { isPending, error } = useAdmin();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-[#17171770] backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-61 max-h-[90dvh] w-[calc(100%-36px)] max-w-180 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6.75 shadow-[0_24px_100px_#17171730] max-sm:max-h-[92dvh] max-sm:p-5.25">
          <AdminSurface>
            <header className="mb-5.5 flex items-start justify-between gap-3.75 border-b border-[#f5f5f5] pb-5">
              <div>
                <Dialog.Title className="text-xl font-semibold">
                  {title}
                </Dialog.Title>
                <Dialog.Description className="mt-1.25 text-[13px] text-neutral-600">
                  {description}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <IconButton aria-label="닫기" disabled={isPending}>
                  <X size={20} />
                </IconButton>
              </Dialog.Close>
            </header>
            <fieldset
              className="m-0 min-w-0 border-0 p-0"
              disabled={isPending}
              aria-busy={isPending}
            >
              {error && (
                <p
                  role="alert"
                  className="mb-4! rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                >
                  {error}
                </p>
              )}
              {children}
            </fieldset>
          </AdminSurface>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
