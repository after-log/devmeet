import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

/** 이만큼(px) 넘게 끌면 넘기고, 그보다 적게 움직이면 누른 것으로 본다 */
const SWIPE = 48;
const TAP = 8;

/**
 * 3D 회전 넘기기: 가운데 카드는 원래 너비 그대로, 양옆 카드는 비스듬히 돌아 뒤로 물러나
 * 가장자리에 살짝 보인다. 손가락·마우스로 끌거나 좌우 화살표 키로 넘긴다.
 * 끝이 없이 돈다: 마지막 다음은 처음, 처음 앞은 마지막.
 */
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
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);
  const width = useRef(1);
  const count = items.length;

  const go = (next: number) => onIndex(((next % count) + count) % count);
  /** 가운데에서 몇 칸 떨어졌는지. 한 바퀴 돌아 가까운 쪽으로 센다(-1 = 왼쪽, 1 = 오른쪽) */
  const offsetOf = (i: number) => {
    const off = (((i - index) % count) + count) % count;
    return off > count / 2 ? off - count : off;
  };
  // 한쪽 끝에서 반대쪽 끝으로 건너뛰는 카드는 가운데를 가로질러 날아가지 않게 움직임 없이 옮긴다
  const lastOffsets = useRef(new Map<string, number>());
  useEffect(() => {
    lastOffsets.current = new Map(items.map((item, i) => [getKey(item), offsetOf(i)]));
  });

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (count < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    moved.current = false;
    width.current = e.currentTarget.clientWidth || 1;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const x = e.clientX - s.x;
    if (!moved.current) {
      // 세로로 더 많이 움직이면 화면 스크롤로 넘겨준다
      if (Math.abs(e.clientY - s.y) > Math.abs(x) && Math.abs(e.clientY - s.y) > TAP) {
        start.current = null;
        return;
      }
      if (Math.abs(x) < TAP) return;
      moved.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDx(x);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    start.current = null;
    // 화면이 다시 그려지기 전에 손을 뗄 수 있어 끈 거리는 손을 뗀 위치로 다시 잰다
    const x = e.type === 'pointercancel' ? 0 : e.clientX - s.x;
    if (Math.abs(x) >= TAP) moved.current = true;
    if (moved.current && Math.abs(x) > SWIPE) go(index + (x < 0 ? 1 : -1));
    setDx(0);
    setDragging(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') go(index + 1);
    else if (e.key === 'ArrowLeft') go(index - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div className="cover-stage">
      {/* 끌기는 카드와 PC 좌우 누름 칸을 함께 감싼 틀에서 받는다.
          그래야 PC에서 누름 칸 위를 마우스로 끌어도 카드가 손을 따라 입체로 돈다 */}
      <div
        className={dragging ? 'cover-frame dragging' : 'cover-frame'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        // 사진을 끌면 브라우저가 그림 끌기를 시작해 넘기기가 끊기므로 막는다
        onDragStart={(e) => e.preventDefault()}
        // 끌고 난 뒤 손을 떼는 순간의 누름은 카드 열기·좌우 넘기기로 이어지지 않게 막는다
        onClickCapture={(e) => {
          if (!moved.current) return;
          e.preventDefault();
          e.stopPropagation();
          moved.current = false;
        }}
      >
        <div
          className="cover-track"
          role="region"
          aria-roledescription="carousel"
          aria-label={label}
          tabIndex={count > 1 ? 0 : undefined}
          onKeyDown={onKeyDown}
        >
          {items.map((item, i) => {
            const key = getKey(item);
            const off = offsetOf(i);
            const last = lastOffsets.current.get(key);
            const jump = last !== undefined && Math.abs(off - last) > 1;
            // 카드 너비의 60%만 끌어도 옆 카드가 가운데까지 돌아 들어온다
            const p = off + dx / (width.current * 0.6);
            const a = Math.max(-1.6, Math.min(1.6, p));
            const far = Math.abs(p);
            const active = i === index;
            return (
              <div
                key={key}
                className={jump ? 'cover-card jump' : 'cover-card'}
                aria-hidden={!active}
                style={{
                  transform: `translateX(${a * 68}%) translateZ(${-Math.min(far, 1.6) * 160}px) rotateY(${-a * 45}deg)`,
                  zIndex: 10 - Math.round(far * 2),
                  opacity: far > 1.5 ? 0 : 1,
                  filter: `brightness(${1 - Math.min(far, 1) * 0.4})`,
                }}
                onClick={active ? undefined : () => go(i)}
              >
                {/* 옆 카드 안의 버튼은 누르거나 고를 수 없게 하고, 누르면 그 카드로 넘어간다 */}
                <div className="cover-card-inner" inert={!active}>
                  {children(item, active)}
                </div>
              </div>
            );
          })}
        </div>
        {/* PC: 카드 왼쪽·오른쪽 가장자리를 누르면 넘어간다(커서가 ‹ › 로 바뀜). 가운데는 상세를 연다. 터치 화면에서는 숨긴다 */}
        {count > 1 && (
          <>
            <button
              type="button"
              className="cover-arrow cover-prev"
              aria-label="이전 추천"
              onClick={() => go(index - 1)}
            >
              <ChevronLeft size={26} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cover-arrow cover-next"
              aria-label="다음 추천"
              onClick={() => go(index + 1)}
            >
              <ChevronRight size={26} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
export default CoverCarousel;
