import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

/** 크게 누르는 선택 카드. 이미 고른 것을 다시 눌러도 다음으로 넘어가게 버튼으로 만든다 */
const BigChoice = ({
  selected,
  onPick,
  title,
  description,
  icon,
}: {
  selected: boolean;
  onPick: () => void;
  title: string;
  description?: string;
  icon?: ReactNode;
}) => (
  <button
    type="button"
    className="big-choice"
    aria-pressed={selected}
    onClick={onPick}
  >
    {icon && <span className="big-choice-icon">{icon}</span>}
    <span className="min-w-0 flex-1">
      <strong>{title}</strong>
      {description && <small>{description}</small>}
    </span>
    <span className="big-choice-check" aria-hidden="true">
      {selected && <Check className="size-4" />}
    </span>
  </button>
);

export default BigChoice;
