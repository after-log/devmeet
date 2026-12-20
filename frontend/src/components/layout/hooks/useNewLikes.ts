import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useConnections } from '@/hooks/queries/connection/useConnections';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/** 받은 좋아요 중 아직 좋아요 탭에서 보지 않은 것이 있으면 true. 본 목록은 회원별로 이 브라우저에 기억한다. */
export const useNewLikes = () => {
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
