import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useConnections } from '@/hooks/queries/connection/useConnections';
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Heart, House, MessageCircle, User } from 'lucide-react';
// 떠 있는 둥근 탭 막대. 지금 탭은 밝은 칸 위에 채운 아이콘, 나머지는 회색 선 아이콘
const tabs = [
  { page: 'today', label: '홈', Icon: House },
  { page: 'likes', label: '좋아요', Icon: Heart },
  { page: 'chat', label: '대화', Icon: MessageCircle },
  { page: 'me', label: '내 정보', Icon: User },
] as const;
/** 받은 좋아요 중 아직 좋아요 탭에서 보지 않은 것이 있으면 true. 본 목록은 회원별로 이 브라우저에 기억한다. */
const useNewLikes = () => {
  const { pathname } = useLocation();
  const userId = useMemberId();
  const received = useConnections().received;
  const key = userId ? `devmeet.seenLikes.${userId}` : '';
  const ids = received.map((p) => p.id);
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? '[]') as string[];
    } catch {
      return [];
    }
  };
  const [seen, setSeen] = useState<string[]>(read);
  useEffect(() => setSeen(read()), [key]);
  useEffect(() => {
    if (pathname !== '/likes' || !key) return;
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {
      // 저장 공간이 없으면 이번 방문 동안만 숨긴다
    }
    setSeen(ids);
  }, [pathname, key, ids.join(',')]);
  return !!key && pathname !== '/likes' && ids.some((id) => !seen.includes(id));
};

const BottomNav = () => {
  const fresh = useNewLikes();
  return (
    <nav className="bottom-nav" aria-label="주요 메뉴">
      <div className="bottom-nav-bar">
        {tabs.map((tab) => (
          <NavLink
            key={tab.page}
            to={`/${tab.page}`}
            className="bottom-nav-tab"
          >
            {({ isActive }) => (
              <>
                <span className="relative">
                  <tab.Icon
                    className="size-5.5"
                    strokeWidth={isActive ? 2 : 1.8}
                    fill={isActive ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  {tab.page === 'likes' && fresh && (
                    <i
                      className="pixel-new-dot"
                      role="img"
                      aria-label="새 좋아요"
                    />
                  )}
                </span>
                {tab.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
export default BottomNav;
