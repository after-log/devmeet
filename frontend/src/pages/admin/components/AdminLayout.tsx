import PixelLoader from '@/components/pixel/PixelLoader';
import PageOutlet from '@/components/layout/PageOutlet';
import AdminHeader from './AdminHeader';
import { Check } from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import AdminSidebar from './AdminSidebar';
import { AdminSurface } from './ui/AdminSurface';
import AdminDialogs from '../dialogs/AdminDialogs';

export default function AdminLayout({
  sessionError,
  onRetry,
}: {
  sessionError?: string;
  onRetry: () => void;
}) {
  const {
    loading,
    isPending,
    notice,
    error: requestError,
    refresh,
  } = useAdmin();
  const error = sessionError || requestError;
  return (
    <AdminSurface className="flex min-h-dvh bg-[#fafafa] max-sm:block">
      <AdminSidebar />
      <div className="ml-61 flex min-h-dvh min-w-0 flex-1 flex-col max-[900px]:ml-45 max-xl:ml-54 max-sm:ml-0">
        <AdminHeader />
        <main className="mx-auto w-full max-w-[1550px] flex-1 px-10.75 pt-9.75 pb-7.5 max-xl:px-6.25 max-xl:pt-7.5 max-sm:px-4.5 max-sm:py-6.25">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
              <button
                className="ml-3 underline"
                onClick={sessionError ? onRetry : refresh}
                disabled={loading || isPending}
              >
                다시 불러오기
              </button>
            </div>
          )}
          {(loading || isPending) && (
            <p className="mb-4! text-sm text-neutral-600">
              <PixelLoader
                label={isPending ? '변경 사항 저장 중' : '데이터를 불러오는 중'}
              />
            </p>
          )}
          <PageOutlet />
        </main>
      </div>
      <AdminDialogs />
      {notice && (
        <div
          className="fixed bottom-7 left-[calc(50%+100px)] z-90 flex max-w-[calc(100%-30px)] -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#525252] bg-[#262626] px-5 py-3.25 text-sm text-white shadow-lg max-sm:left-1/2 max-sm:w-max max-sm:text-[13px]"
          role="status"
        >
          <Check size={17} className="shrink-0 text-emerald-300" />
          {notice}
        </div>
      )}
    </AdminSurface>
  );
}
