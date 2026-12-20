import { useEffect } from 'react';
import { prefersReducedMotion } from '@/lib/pixel';
import { typeIn } from '@/lib/typewriter';

/**
 * main 안에 새 문구(라벨·제목·본문)가 나타나면 타이핑한다. 화면이 바뀌거나, 같은 화면에서
 * 데이터를 불러와 새 문구가 생겨도 동작한다. 이미 타이핑한 문구는 세션 동안 다시 타이핑하지 않는다.
 * 모션 줄이기 설정이면 재생하지 않는다.
 */
export const useRouteTyping = (
  key: string,
  ready: boolean,
  getRoot: () => Element | null,
) => {
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const root = getRoot();
    if (!root) return;
    const controller = new AbortController();
    let typing = false;
    let timer = 0;
    const check = () => {
      clearTimeout(timer);
      // 데이터가 그려진 직후에 확인한다 (보이지 않는 탭에서도 멈추지 않도록 rAF 대신 타이머)
      timer = window.setTimeout(() => {
        if (typing || controller.signal.aborted) return;
        typing = true;
        typeIn(root, controller.signal)
          .catch((err) => {
            if ((err as Error).name !== 'AbortError') console.error(err);
          })
          .finally(() => {
            typing = false;
          });
      }, 16);
    };
    const observer = new MutationObserver(() => {
      if (!typing) check();
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    check();
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, ready, getRoot]);
};
