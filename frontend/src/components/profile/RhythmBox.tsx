import type { Person } from '@/types';

export type InfoRow = [key: string, value: string];

/**
 * 생활 리듬 상자: 터미널 출력처럼 주석 한 줄(// 소개) 아래에
 * 키(모노 글꼴)와 값(본문 글꼴)을 줄 맞춰 보여 준다.
 */
export const RhythmBox = ({
  rows,
  title = '소개',
  stepIn = false,
}: {
  rows: InfoRow[];
  title?: string;
  stepIn?: boolean;
}) => (
  <div className="rhythm">
    <p className="rhythm-title">
      <b>//</b>
      {title}
    </p>
    <dl>
      {rows.map(([k, v]) => (
        <div
          className={stepIn ? 'rhythm-row pixel-stepin' : 'rhythm-row'}
          key={k}
        >
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  </div>
);

export const personRows = (p: Person): InfoRow[] => [
  ['meeting', p.meeting],
  ['contact', p.contact],
  ['tags', p.tags.slice(0, 3).join(' · ')],
];
