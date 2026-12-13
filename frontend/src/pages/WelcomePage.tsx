import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../stores/app';
import SocialButtons from '@/components/SocialButtons';
import PageScene, { type SceneName } from '@/components/pixel/PageScene';
import { useLocalPasswordLogin } from '@/hooks/queries/useLocalPasswordLogin';

const secondaryAction =
  'inline-flex min-h-10 items-center rounded-sm text-xs text-fg-3 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-point';

/** 처음 온 사람에게 한 장씩 보여 주는 소개. 제목 끝 점만 초록으로 강조한다 */
const SLIDES: { title: string; lead: string[]; scene: SceneName }[] = [
  {
    title: '새로운 연결',
    lead: ['개발자, 그리고 개발자를', '만나고 싶은 사람을 이어 줘요.'],
    scene: 'welcome',
  },
  {
    title: '진짜 개발자',
    lead: ['개발자는 GitHub로 확인된', '사람만 추천에 나와요.'],
    scene: 'profile',
  },
  {
    title: '하루 세 사람',
    lead: ['연락하고 만나는 리듬이 맞는', '세 사람을 매일 골라 드려요.'],
    scene: 'discover',
  },
  {
    title: '서로 좋아요면 대화',
    lead: ['둘 다 좋아요를 눌러야 대화가 열려요.', '원하지 않는 메시지는 오지 않아요.'],
    scene: 'like',
  },
];
const LAST = SLIDES.length - 1;
const SEEN_KEY = 'devmeet.introSeen';
const readSeen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

const WelcomePage = () => {
  const { user } = useApp();
  if (user?.profile) return <Navigate to="/today" replace />;
  // 로그인했지만 프로필이 없는 회원은 소개 없이 바로 이어서 만들기 화면을 본다
  return user ? <SignedUpWelcome /> : <IntroSlides />;
};

/** 처음 온 사람: 소개 네 장을 넘기고 마지막 장에서 카카오로 가입한다 */
const IntroSlides = () => {
  const navigate = useNavigate();
  const { startDemo, openSheet } = useApp();
  const localPasswordLogin = useLocalPasswordLogin();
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
      if (e.key === 'ArrowRight') setStep((n) => Math.min(LAST, n + 1));
      else if (e.key === 'ArrowLeft') setStep((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) go(step + (dx < 0 ? 1 : -1));
  };
  const slide = SLIDES[step];

  return (
    <section
      className="tour"
      // 화면 공통 타이핑 효과는 끈다: 장이 바뀔 때마다 글이 바로 보여야 한다
      data-no-type
      aria-roledescription="carousel"
      aria-label="찌릿 소개"
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={onTouchEnd}
    >
      <div className="tour-top">
        <div className="tour-dots" aria-label="소개 순서">
          {SLIDES.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-label={`${index + 1}번째 소개: ${item.title}`}
              aria-current={index === step ? 'step' : undefined}
              onClick={() => go(index)}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div className="tour-slide" key={step} aria-live="polite">
        <h2 className="tour-title">
          {slide.title}
          <i aria-hidden="true">.</i>
        </h2>
        <p className="tour-lead">
          {slide.lead[0]}
          <br />
          {slide.lead[1]}
        </p>
        <PageScene name={slide.scene} className="tour-scene" />
      </div>

      <div className="tour-actions">
        {step < LAST ? (
          <>
            <button type="button" className="tour-next" onClick={() => go(step + 1)}>
              다음
            </button>
            <button type="button" className="tour-skip" onClick={() => go(LAST)}>
              건너뛰기
            </button>
          </>
        ) : (
          <>
            <SocialButtons />
            <div
              className={
                localPasswordLogin ? 'mt-3 flex flex-wrap justify-center gap-x-5' : undefined
              }
            >
              {localPasswordLogin && (
                <Link className={secondaryAction} to="/auth/login">
                  이메일로 로그인
                </Link>
              )}
              <button
                className={localPasswordLogin ? secondaryAction : 'skip'}
                onClick={() => {
                  startDemo();
                  navigate('/today');
                }}
              >
                가입 없이 화면 둘러보기
              </button>
            </div>
            <p className="footnote">
              만 19세 이상 이용 가능
              <br />
              <button
                className="underline underline-offset-2"
                onClick={() => openSheet({ kind: 'social' })}
              >
                카카오 로그인 안내
              </button>
            </p>
          </>
        )}
      </div>
    </section>
  );
};

/** 로그인했지만 프로필이 없는 회원: 예전 첫 화면 그대로 이어서 만들기·로그아웃을 보여 준다 */
const SignedUpWelcome = () => {
  const navigate = useNavigate();
  const { startDemo, openSheet, logout } = useApp();
  return (
    <>
      <h2 className="onboard-hero">
        당신의 일상에,
        <br />
        새로운 연결.
      </h2>
      <p className="onboard-lead">
        개발자와 개발자를 만나고 싶은 사람을 위한,
        <br />
        하루 세 번의 새로운 가능성.
      </p>
      <PageScene name="welcome" className="mt-6" />
      <ul className="checks">
        <li>
          <b>01</b>매일 세 사람만 소개하고, 그날 하루 동안 유지돼요
        </li>
        <li>
          <b>02</b>만남·연락의 리듬이 맞는 사람을 먼저 보여 줘요
        </li>
        <li>
          <b>03</b>서로 좋아요를 보냈을 때만 대화가 열려요
        </li>
      </ul>
      <div className="mt-4 space-y-2">
        <button type="button" className="btn full" onClick={() => navigate('/onboarding')}>
          프로필 이어서 만들기
        </button>
        <button type="button" className="btn secondary full" onClick={() => void logout()}>
          로그아웃
        </button>
      </div>
      <button
        className="skip"
        onClick={() => {
          startDemo();
          navigate('/today');
        }}
      >
        가입 없이 화면 둘러보기
      </button>
      <p className="footnote">
        만 19세 이상 이용 가능
        <br />
        <button
          className="underline underline-offset-2"
          onClick={() => openSheet({ kind: 'social' })}
        >
          카카오 로그인 안내
        </button>
      </p>
    </>
  );
};
export default WelcomePage;
