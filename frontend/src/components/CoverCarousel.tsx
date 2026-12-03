import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

/** 이만큼(px) 넘게 끌면 넘기고, 그보다 적게 움직이면 누른 것으로 본다 */
const SWIPE = 48;
const TAP = 8;

/**
 * 3D 회전 넘기기: 가운데 카드는 원래 너비 그대로, 양옆 카드는 비스듬히 돌아 뒤로 물러나
 * 가장자리에 살짝 보인다. 손가락·마우스로 끌거나 좌우 화살표 키로 넘긴다.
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

  const go = (next: number) => onIndex(Math.max(0, Math.min(count - 1, next)));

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
    // 처음·마지막 카드에서 더 밀면 덜 따라오게
    const edge = (index === 0 && x > 0) || (index === count - 1 && x < 0);
    setDx(edge ? x / 3 : x);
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
      <div
        className={`cover-track${dragging ? 'dragging' : ''}`}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={count > 1 ? 0 : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        // 사진을 끌면 브라우저가 그림 끌기를 시작해 넘기기가 끊기므로 막는다
        onDragStart={(e) => e.preventDefault()}
        // 끌고 난 뒤 손을 떼는 순간의 누름은 카드 열기로 이어지지 않게 막는다
        onClickCapture={(e) => {
          if (!moved.current) return;
          e.preventDefault();
          e.stopPropagation();
          moved.current = false;
        }}
      >
        {items.map((item, i) => {
          const p = i - index + dx / (width.current * 0.9);
          const a = Math.max(-1.6, Math.min(1.6, p));
          const far = Math.abs(p);
          const active = i === index;
          return (
            <div
              key={getKey(item)}
              className="cover-card"
              aria-hidden={!active}
              style={{
                transform: `translateX(${a * 74}%) translateZ(${-Math.min(far, 1.6) * 180}px) rotateY(${-a * 40}deg)`,
                zIndex: 10 - Math.round(far * 2),
                opacity: far > 1.5 ? 0 : 1,
                filter: `brightness(${1 - Math.min(far, 1) * 0.45})`,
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
    </div>
  );
};
export default CoverCarousel;
