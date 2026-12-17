import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from '@/components/ui/carousel';

// 한 화면에 한 장씩 배치한 Embla 슬라이드를 가장 가까운 방향으로 회전시킨다.
function rotateCards(api: NonNullable<CarouselApi>) {
  const slides = api.slideNodes();
  const count = slides.length;
  const position = api.scrollProgress() * count;
  slides.forEach((slide, i) => {
    const offset = i - position;
    const distance = offset - Math.round(offset / count) * count;
    const far = Math.abs(distance);
    // 각 슬라이드의 기본 위치를 빼고 무대 중앙을 기준으로 배치한다.
    slide.style.setProperty(
      '--cover-transform',
      `translateX(${-100 * i}%) perspective(1000px) translateX(${distance * 0.96 * 68}%) translateZ(${-far * 160}px) rotateY(${-distance * 45}deg)`,
    );
    slide.style.zIndex = String(10 - Math.round(far * 2));
    slide.style.opacity = String(Math.max(0, Math.min(1, (1.5 - far) * 2)));
    slide.style.filter = `brightness(${1 - Math.min(far, 1) * 0.4})`;
  });
}

const CoverCarousel = <T,>({
  items,
  index,
  onIndex,
  getKey,
  label,
  children,
}: {
  items: T[];
  index: number;
  onIndex: (next: number) => void;
  getKey: (item: T) => string;
  label: string;
  children: (item: T, active: boolean) => ReactNode;
}) => {
  const [api, setApi] = useState<CarouselApi>();
  const startIndex = useRef(index);
  const multiple = items.length > 1;

  useEffect(() => {
    if (!api) return;
    const select = () => onIndex(api.selectedScrollSnap());
    rotateCards(api);
    api
      .on('scroll', rotateCards)
      .on('reInit', rotateCards)
      .on('select', select);
    return () => {
      api
        .off('scroll', rotateCards)
        .off('reInit', rotateCards)
        .off('select', select);
    };
  }, [api, onIndex]);

  useEffect(() => {
    if (api && api.selectedScrollSnap() !== index) api.scrollTo(index);
  }, [api, index, items.length]);

  return (
    <div className="cover-stage">
      <Carousel
        className="cover-frame"
        aria-label={label}
        tabIndex={multiple ? 0 : undefined}
        setApi={setApi}
        opts={{
          loop: multiple,
          startIndex: startIndex.current,
          watchDrag: multiple,
          watchFocus: false,
          skipSnaps: false,
        }}
      >
        <CarouselContent
          className="cover-track ml-0"
          controls={
            multiple && (
              <>
                <CarouselPrevious
                  className="cover-arrow cover-prev"
                  aria-label="이전 추천"
                />
                <CarouselNext
                  className="cover-arrow cover-next"
                  aria-label="다음 추천"
                />
              </>
            )
          }
        >
          {items.map((item, i) => (
            <CarouselItem
              key={getKey(item)}
              className="cover-card pl-0"
              aria-hidden={i !== index}
              onClick={i === index ? undefined : () => api?.scrollTo(i)}
            >
              <div className="cover-card-inner" inert={i !== index}>
                {children(item, i === index)}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};
export default CoverCarousel;
