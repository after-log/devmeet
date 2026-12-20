import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { SLIDES } from '../constants/slides';

const LAST = SLIDES.length - 1;
const SEEN_KEY = 'devmeet.introSeen';
const readSeen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

export const useIntroSlides = () => {
  // 한 번 끝까지 본 사람은 다음에 올 때 바로 가입 장부터 본다
  const [step, setStep] = useState(() => (readSeen() ? LAST : 0));
  const touchX = useRef<number | null>(null);
  const go = (next: number) => setStep(Math.max(0, Math.min(LAST, next)));

  useEffect(() => {
    if (step !== LAST) return;
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* 저장하지 못하면 다음에 처음부터 다시 보여 준다 */
    }
  }, [step]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        (e.target instanceof Element && e.target.closest('[role="dialog"]'))
      )
        return;
      if (e.key === 'ArrowRight') setStep((n) => Math.min(LAST, n + 1));
      else if (e.key === 'ArrowLeft') setStep((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const onTouchStart = (event: TouchEvent) => {
    // 포털로 열린 안내창의 터치가 소개 화면까지 전달될 수 있다.
    touchX.current = event.currentTarget.contains(event.target as Node)
      ? event.touches[0].clientX
      : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) go(step + (dx < 0 ? 1 : -1));
  };

  return {
    step,
    go,
    isLast: step === LAST,
    skip: () => go(LAST),
    onTouchStart,
    onTouchEnd,
  };
};
