import { useEffect, useRef } from 'react';

const labels = {
  discover: '긴 머리 여성과 안경을 쓴 남성이 손을 흔드는 모습',
  like: '여성에게서 남성에게로 천천히 날아가는 하트',
  chat: '말풍선으로 대화하는 두 사람',
  profile: '안경 쓴 남성과 인증 배지가 담긴 프로필 카드',
  welcome: '두 사람 사이에서 하트를 띄운 스마트폰',
};
export type SceneName = keyof typeof labels;

const ink = '#101c1a',
  light = '#e4ffda',
  deep = '#267348',
  shade = '#87db76';
const heart = [
  '01100110',
  '11111111',
  '11111111',
  '01111110',
  '00111100',
  '00011000',
];
// All drawing coordinates are whole cells, including the depth offsets.
function paint(
  canvas: HTMLCanvasElement,
  name: SceneName,
  dx: number,
  dy: number,
  beat: number,
  flight: number,
) {
  const c = canvas.getContext('2d')!;
  const green = getComputedStyle(canvas).backgroundColor;
  const unit = Math.max(
    1,
    Math.floor(Math.min(canvas.width / 106, canvas.height / 43)),
  );
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.setTransform(
    unit,
    0,
    0,
    unit,
    Math.round((canvas.width - 106 * unit) / 2),
    Math.round((canvas.height - 43 * unit) / 2),
  );
  function box(x: number, y: number, w: number, h: number, color = ink) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function panel(x: number, y: number, w: number, h: number, color = light) {
    box(x + 1, y, w - 2, h);
    box(x, y + 1, w, h - 2);
    box(x + 1, y + 1, w - 2, h - 2, color);
  }
  function stamp(x: number, y: number, rows: string[], color = ink) {
    rows.forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (v === '1') box(x + i, y + j, 1, 1, color);
      }),
    );
  }
  const star = ['00100', '00100', '11111', '00100', '00100'];
  function person(cx: number, girl: boolean) {
    c.save();
    c.translate(cx, 6);
    if (girl) {
      box(-12, 10, 24, 19);
      box(-13, 19, 26, 8);
      box(-11, 26, 22, 4);
    }
    box(-5, 23, 10, 6);
    box(-9, 27, 18, 7);
    box(-12, 29, 24, 5);
    box(-14, 31, 28, 3);
    box(-3, 23, 6, 6, shade);
    box(-2, 29, 4, 1, light);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        box(side * (7 - i), 28 + i, 1, 1, girl ? green : light);
      box(side * 5, 32, 1, 2, light);
    }
    c.translate(0, dy);
    box(-7, 1, 14, 22);
    box(-9, 2, 18, 18);
    box(-11, 4, 22, 14);
    box(-12, 7, 24, 8);
    if (!girl) {
      box(-8, 0, 6, 3);
      box(3, 0, 5, 3);
      box(9, 3, 3, 3);
      box(-12, 4, 3, 3);
    }
    box(-8, 4, 5, 1, deep);
    box(-6, 3, 4, 1, deep);
    box(5, 4, 3, 1, deep);
    panel(-12, 13, 5, 7, shade);
    panel(7, 13, 5, 7, shade);
    c.save();
    c.translate(dx, 0);
    for (const [w, y, h] of [
      [10, 9, 11],
      [9, 19, 4],
      [8, 22, 2],
      [6, 24, 1],
      [4, 25, 1],
    ]) {
      box(-w, y, 2 * w, h);
      box(-w + 1, y, 2 * w - 2, h, light);
      box(dx < 0 ? w - 3 : 1 - w, y, 2, h, shade);
    }
    box(-4, 26, 8, 1);
    box(-9, 8, 18, 3, light);
    box(-9, 7, 18, 2);
    box(-10, 8, 3, 5);
    box(7, 8, 3, 4);
    if (girl) {
      box(-7, 8, 8, 2);
      box(-6, 10, 4, 1);
      box(0, 9, 2, 3);
      box(4, 8, 3, 2);
      box(6, 6, 3, 1, green);
      box(7, 5, 2, 1, green);
    } else {
      box(-7, 8, 4, 2);
      box(-6, 10, 2, 1);
      box(2, 8, 4, 2);
    }
    c.translate(dx, dy);
    for (const s of [-1, 1]) {
      const x = s * 4;
      box(x - 2, 12, 4, 1);
      if (!girl) {
        panel(x - (s > 0 ? 4 : 3), 14, 7, 5, light);
        box(-2, 15, 4, 1);
      }
      box(x - 1, 15, 2, beat === 3 ? 1 : 3);
      if (girl) {
        box(x - 2, 15, 4, 1);
        box(x - 2, 19, 3, 1, shade);
      }
    }
    box(dx, 18, 1, 2);
    box(dx - 1, 19, 2, 1);
    box(-2, 22, 4, 1);
    box(2, 21, 1, 1);
    c.restore();
    box(10, 18, 1, 4, light);
    c.restore();
  }
  const bounce = beat === 1 ? -1 : 0;
  stamp(4 + dx, 9 + dy, star);
  stamp(97 + dx, 26 + dy, star);
  stamp(6, 31, ['010', '111', '010']);
  stamp(96, 6, ['010', '111', '010']);
  if (name === 'profile') {
    box(26 - dx, 8 - dy, 59, 31);
    panel(23, 6, 59, 32, light);
    box(25, 8, 29, 28, green);
    c.save();
    c.beginPath();
    c.rect(25, 8, 29, 28);
    c.clip();
    c.translate(0, 3);
    person(39, false);
    c.restore();
    box(58, 12, 12, 3);
    box(58, 18, 19, 1);
    box(58, 21, 15, 1);
    box(58, 28, 8, 4);
    panel(71 + dx, 25 + dy + bounce, 15, 13, green);
    stamp(74 + dx, 28 + dy + bounce, [
      '000000011',
      '000000110',
      '110001100',
      '011011000',
      '001110000',
      '000100000',
    ]);
    return;
  }
  person(25, true);
  person(81, false);
  c.save();
  c.translate(dx * 2, dy * 2 + bounce);
  if (name === 'welcome') {
    panel(47 - dx, 10 - dy, 15, 26, ink);
    panel(45, 8, 15, 26, light);
    box(47, 10, 11, 21);
    box(50, 10, 5, 1, light);
    stamp(49, 17, heart, green);
    box(51, 31, 3, 1);
  } else if (name === 'like') {
    // 60 steps in flight, then a short pause before the next heart.
    if (flight < 68) {
      const t = Math.min(flight / 60, 1);
      const x = Math.round(36 + 34 * t);
      const y = Math.round(31 - 19 * Math.sin(Math.PI * t));
      const size = flight < 10 || flight >= 51 ? 1 : 2;
      c.save();
      c.translate(x - 4 * size, y - 3 * size);
      c.scale(size, size);
      for (const [sx, sy] of [
        [0, 1],
        [-1, 0],
        [1, 0],
        [0, -1],
      ])
        stamp(sx, sy, heart, green);
      stamp(0, 0, heart);
      box(1, 1, 2, 1, light);
      c.restore();
      if (flight >= 60) stamp(x + 3, y - 9, star);
    }
  } else if (name === 'chat') {
    panel(39, 7, 22, 12);
    box(43, 18, 4, 2);
    box(43, 20, 2, 2);
    for (let i = 0; i < 3; i++)
      box(45 + 4 * i, 12 - (beat === i ? 1 : 0), 2, 2);
    panel(48, 21, 19, 11, ink);
    box(60, 31, 4, 2);
    box(62, 33, 2, 2);
    stamp(54, 24, heart, green);
  } else {
    stamp(50, 8, star);
    box(52, 16, 1, 4);
    box(46, 18, 1, 2);
    box(47, 20, 1, 1);
    box(58, 18, 1, 2);
    box(57, 20, 1, 1);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(53 + s * 9, 25 + (beat % 2 ? 1 : -1));
      c.scale(-s, 1);
      box(-4, 7, 7, 8);
      box(-3, 7, 5, 4, light);
      box(-4, 11, 7, 1, green);
      box(-4, 1, 8, 8);
      box(-3, 2, 6, 6, light);
      for (let i = 0; i < 3; i++) {
        const y = i === 1 ? -3 : -2;
        box(-4 + i * 3, y, 3, 5);
        box(-3 + i * 3, y + 1, 1, 5, light);
      }
      box(3, 3, 3, 4);
      box(3, 4, 2, 2, light);
      box(2, 6, 2, 1, light);
      c.restore();
    }
  }
  c.restore();
}

export default function PageScene({
  name,
  className = '',
}: {
  name: SceneName;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let x = 0,
      y = 0,
      beat = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const steps = name === 'like' ? 4 : 1;
    let frame = 0;
    const draw = () =>
      paint(el, name, x, y, beat, reduced.matches ? 30 : frame % 80);
    reduced.addEventListener('change', draw);
    const observer = new ResizeObserver(() => {
      el.width = Math.round(el.clientWidth * devicePixelRatio);
      el.height = Math.round(el.clientHeight * devicePixelRatio);
      draw();
    });
    observer.observe(el);
    function move(e: PointerEvent) {
      const r = el.getBoundingClientRect();
      x = Math.round((2 * (e.clientX - r.left)) / r.width - 1);
      y = Math.round((2 * (e.clientY - r.top)) / r.height - 1);
      draw();
    }
    function reset() {
      x = y = 0;
      draw();
    }
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerdown', move);
    el.addEventListener('pointerleave', reset);
    el.addEventListener('pointercancel', reset);
    const timer = setInterval(() => {
      if (!reduced.matches && !document.hidden) {
        frame++;
        beat = Math.floor(frame / steps) % 12;
        draw();
      }
    }, 220 / steps);
    return () => {
      reduced.removeEventListener('change', draw);
      observer.disconnect();
      clearInterval(timer);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerdown', move);
      el.removeEventListener('pointerleave', reset);
      el.removeEventListener('pointercancel', reset);
    };
  }, [name]);
  return (
    <figure className={`page-scene ${className}`}>
      <canvas
        ref={ref}
        className="page-scene-sprite"
        role="img"
        aria-label={labels[name]}
      />
    </figure>
  );
}
