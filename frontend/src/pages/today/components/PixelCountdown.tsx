import { useEffect, useRef, useState } from 'react';
import { DIGITS, palette, secondsToKstMidnight } from '@/lib/pixel';

const pad = (n: number) => String(n).padStart(2, '0');
const format = (left: number) =>
  `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;

const secondsUntilRefresh = (nextRefreshAt: string | null) => {
  const next = nextRefreshAt ? Date.parse(nextRefreshAt) : NaN;
  if (Number.isNaN(next)) return secondsToKstMidnight();
  return Math.max(0, Math.ceil((next - Date.now()) / 1000));
};

/** 다음 추천까지 남은 시간을 픽셀 숫자로 보여 준다. */
const PixelCountdown = ({
  nextRefreshAt,
}: {
  nextRefreshAt: string | null;
}) => {
  const label = '새 추천까지';
  const canvas = useRef<HTMLCanvasElement>(null);
  const [left, setLeft] = useState(() => secondsUntilRefresh(nextRefreshAt));
  useEffect(() => {
    const update = () => setLeft(secondsUntilRefresh(nextRefreshAt));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [nextRefreshAt]);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const col = palette();
    ctx.clearRect(0, 0, 41, 9);
    let x = 1;
    for (const ch of format(left)) {
      const glyph = DIGITS[ch];
      glyph.forEach((row, y) =>
        [...row].forEach((v, dx) => {
          if (v !== '1') return;
          ctx.fillStyle = ch === ':' ? col.g : col.f;
          ctx.fillRect(x + dx, 2 + y, 1, 1);
        }),
      );
      x += glyph[0].length + 1;
    }
  }, [left]);
  return (
    <div className="pixel-countdown">
      <p className="section-comment mb-2!">{label}</p>
      <canvas
        ref={canvas}
        width={41}
        height={9}
        role="img"
        aria-label={`${label} ${format(left)}`}
      />
    </div>
  );
};
export default PixelCountdown;
