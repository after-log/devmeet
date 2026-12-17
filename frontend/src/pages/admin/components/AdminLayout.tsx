import PixelLoader from '@/components/pixel/PixelLoader';
import PageOutlet from '@/components/layout/PageOutlet';
import { Navigate, useLocation } from 'react-router-dom';
import { Check, ChevronRight, LogOut, RefreshCw } from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import AdminSidebar from './AdminSidebar';
import { AdminAvatar, AdminSurface, IconButton } from './AdminUI';
import AdminDialogs from '../dialogs/AdminDialogs';

export default function AdminLayout() {
  const {
    authenticated,
    isSessionPending,
    loading,
    isPending,
    username,
    notice,
    error,
    refresh,
    logout,
  } = useAdmin();
  const { pathname } = useLocation();
  const title =
    (
      {
        profiles: '프로필 검수',
        members: '회원 관리',
        values: '가치관 관리',
        matching: '매칭 설정',
        companies: '기업 이메일 인증',
      } as Record<string, string>
    )[pathname.split('/')[2]] ?? '대시보드';
  if (isSessionPending)
    return (
      <AdminSurface className="grid min-h-dvh place-items-center bg-white">
        <p>
          <PixelLoader label="관리자 데이터를 불러오는 중" />
        </p>
      </AdminSurface>
    );
  if (!authenticated) return <Navigate to="/admin/login" replace />;
  return (
    <AdminSurface className="flex min-h-dvh bg-[#fafafa] max-sm:block">
      <AdminSidebar />
      <div className="ml-61 flex min-h-dvh min-w-0 flex-1 flex-col max-[900px]:ml-45 max-xl:ml-54 max-sm:ml-0">
        <header className="flex h-19 items-center justify-between border-b border-[#e5e5e5] bg-white px-10.75 max-[900px]:h-16.25 max-xl:px-6.25 max-sm:h-13 max-sm:px-5">
          <div className="flex items-center gap-3.25 text-[13px] text-neutral-600 max-sm:gap-1.75 max-sm:text-[12px]">
            워크스페이스 <ChevronRight size={14} />
            <strong className="font-medium text-neutral-700">{title}</strong>
          </div>
          <div className="flex items-center gap-3.25 text-[13px] text-neutral-600 max-sm:gap-1.75">
            <AdminAvatar />
            <span>{username}</span>
            <IconButton
              aria-label="데이터 새로고침"
              disabled={loading || isPending}
              onClick={() => void refresh()}
            >
              <RefreshCw size={16} />
            </IconButton>
            <IconButton
              aria-label="로그아웃"
              disabled={isPending}
              onClick={() => void logout()}
            >
              <LogOut size={16} />
            </IconButton>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1550px] flex-1 px-10.75 pt-9.75 pb-7.5 max-xl:px-6.25 max-xl:pt-7.5 max-sm:px-4.5 max-sm:py-6.25">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
              <button
                className="ml-3 underline"
                onClick={() => void refresh()}
                disabled={loading}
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
