import { useLocation } from 'react-router-dom';
import { ChevronRight, LogOut, RefreshCw } from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import { AdminAvatar } from './AdminAvatar';
import { IconButton } from './ui/IconButton';

const AdminHeader = () => {
  const { loading, isPending, username, refresh, logout } = useAdmin();
  const { pathname } = useLocation();
  const title =
    (
      {
        applications: '이용 신청',
        profiles: '프로필 검수',
        members: '회원 관리',
        values: '가치관 관리',
        matching: '매칭 설정',
        companies: '기업 이메일 인증',
      } as Record<string, string>
    )[pathname.split('/')[2]] ?? '대시보드';
  return (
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
        <IconButton aria-label="로그아웃" disabled={isPending} onClick={logout}>
          <LogOut size={16} />
        </IconButton>
      </div>
    </header>
  );
};
export default AdminHeader;
