import PageScene from '@/components/pixel/PageScene';
import type { IntroSlideData } from '../constants/slides';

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
    <PageScene name={slide.scene} className="tour-scene" />
  </div>
);
export default IntroSlide;
