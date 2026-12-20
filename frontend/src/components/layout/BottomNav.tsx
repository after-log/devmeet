import { useNewLikes } from './hooks/useNewLikes';
import { NavLink } from 'react-router-dom';
import { Heart, House, MessageCircle, User } from 'lucide-react';
// 떠 있는 둥근 탭 막대. 지금 탭은 밝은 칸 위에 채운 아이콘, 나머지는 회색 선 아이콘
const tabs = [
  { page: 'today', label: '홈', Icon: House },
  { page: 'likes', label: '좋아요', Icon: Heart },
  { page: 'chat', label: '대화', Icon: MessageCircle },
  { page: 'me', label: '내 정보', Icon: User },
] as const;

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
