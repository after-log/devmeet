import SocialButtons from '@/components/SocialButtons';
import { useLocalPasswordLogin } from '@/hooks/queries/session/useLocalPasswordLogin';
import { SLIDES } from '../constants/slides';
import { useIntroSlides } from '../hooks/useIntroSlides';
import IntroSlide from './IntroSlide';
import WelcomeFooter from './WelcomeFooter';

const IntroSlides = () => {
  const localPasswordLogin = useLocalPasswordLogin();
  const { step, go, isLast, skip, onTouchStart, onTouchEnd } = useIntroSlides();
  return (
    <section
      className="tour"
      // 화면 공통 타이핑 효과는 끈다: 장이 바뀔 때마다 글이 바로 보여야 한다
      data-no-type
      aria-roledescription="carousel"
      aria-label="찌릿 소개"
      onTouchStart={onTouchStart}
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

      <IntroSlide key={step} slide={SLIDES[step]} />
      {/* 버튼은 화면 아래에 늘 붙어 있다. 그 높이만큼 빈 자리를 둬 그림이 가리지 않게 한다 */}
      <div
        className={isLast ? 'tour-actions-space last' : 'tour-actions-space'}
        aria-hidden="true"
      />
      <div className="tour-actions">
        {!isLast ? (
          <>
            <button
              type="button"
              className="tour-next"
              onClick={() => go(step + 1)}
            >
              다음
            </button>
            <button type="button" className="tour-skip" onClick={skip}>
              건너뛰기
            </button>
          </>
        ) : (
          <>
            <SocialButtons />
            <WelcomeFooter localPasswordLogin={localPasswordLogin} />
          </>
        )}
      </div>
    </section>
  );
};
export default IntroSlides;
