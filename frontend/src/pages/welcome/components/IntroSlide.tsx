import type { IntroSlideData } from '../constants/slides';

const sceneLabels = {
  welcome: '노트북 앞에 앉은 두 개발자 사이에서 뛰는 하트',
  profile: '개발자의 프로필에 초록색 인증 체크가 그려지는 모습',
  discover: '오늘의 추천 프로필 세 장이 차례로 올라오는 모습',
  like: '두 사람의 하트가 모인 뒤 대화 말풍선이 열리는 모습',
};

const IntroSlide = ({ slide }: { slide: IntroSlideData }) => (
  <div className="tour-slide" aria-live="polite">
    <h2 className="tour-title text-balance">
      {slide.title}
      <i aria-hidden="true">.</i>
    </h2>
    <p className="tour-lead text-balance break-keep">
      {slide.lead[0]}
      <br />
      {slide.lead[1]}
      {slide.closing && <span className="mt-7 block">{slide.closing}</span>}
    </p>
    <picture className="tour-scene flex justify-center overflow-hidden">
      <source
        media="(prefers-reduced-motion: reduce)"
        srcSet={`/scenes/meet-pair/${slide.scene}.png`}
      />
      <img
        src={`/scenes/meet-pair/${slide.scene}.gif`}
        width="288"
        height="176"
        className="mx-auto block h-auto w-[min(100%,39dvh,288px)] [image-rendering:pixelated]"
        alt={sceneLabels[slide.scene]}
      />
    </picture>
  </div>
);
export default IntroSlide;
