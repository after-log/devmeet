import { Eye } from 'lucide-react';
import { PUBLIC_VALUE_LIMIT } from '@/lib/value-answers';

const ValuesProgress = ({
  answered,
  total,
  publicCount,
}: {
  answered: number;
  total: number;
  publicCount: number;
}) => (
  <>
    <div className="mb-5 flex items-start justify-between gap-3">
      <p className="m-0 text-xs leading-6 text-fg-3">
        정답은 없어요. 문장을 읽고 나와 얼마나 같은지 골라 주세요.
        <br />
        답변은 기본 비공개예요. 프로필에는 최대 {PUBLIC_VALUE_LIMIT}개까지 골라
        공개할 수 있어요.
      </p>
      <span className="values-total">
        {answered}
        <span className="text-fg-4"> / {total}</span>
      </span>
    </div>
    <div className="mb-5 flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-3 text-xs">
      <span className="inline-flex items-center gap-2 text-fg-2">
        <Eye size={14} />
        프로필에 공개할 답변
      </span>
      <span className="font-mono text-point" aria-live="polite">
        {publicCount} / {PUBLIC_VALUE_LIMIT}
      </span>
    </div>
    <div
      className="mb-6 h-1 overflow-hidden rounded-full bg-line"
      role="progressbar"
      aria-label="가치관 답변 진행률"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={answered}
    >
      <div
        className="h-full rounded-full bg-point transition-all"
        style={{ width: `${(answered / Math.max(total, 1)) * 100}%` }}
      />
    </div>
  </>
);
export default ValuesProgress;
