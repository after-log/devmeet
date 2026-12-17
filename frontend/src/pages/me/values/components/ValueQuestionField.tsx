import { Check, Eye, LockKeyhole } from 'lucide-react';
import type { ValueQuestion } from '@/hooks/useValueCatalog';
import type { ValueAnswer } from '@/types';

type Props = {
  question: ValueQuestion;
  index: number;
  answer?: ValueAnswer;
  isPending: boolean;
  onChoice: (choice: string) => void;
  onTogglePublic: () => void;
};
const ValueQuestionField = ({
  question,
  index,
  answer,
  isPending,
  onChoice,
  onTogglePublic,
}: Props) => {
  const isPublic = answer?.choice != null && !answer.private;
  return (
    <fieldset className="min-w-0 border-0 p-0" disabled={isPending}>
      <legend className="value-statement">
        <span className="value-statement-meta">
          <span className="font-mono">
            {String(index + 1).padStart(2, '0')}
          </span>
          {question.axis && (
            <span className="value-axis">#{question.axis}</span>
          )}
        </span>
        {question.text}
      </legend>

      <div className={question.axis ? 'value-scale' : 'space-y-2'}>
        {question.options.map((option, level) => {
          const selected = answer?.choice === option;
          const className = question.axis
            ? selected
              ? 'scale-step is-selected'
              : 'scale-step'
            : `values-option ${selected ? 'is-selected' : ''}`;
          return (
            <label key={option} className={className}>
              <input
                type="radio"
                name={question.id}
                value={option}
                className={question.axis ? 'sr-only' : 'peer sr-only'}
                checked={selected}
                onChange={() => onChoice(option)}
              />
              {question.axis ? (
                <>
                  <span
                    className="scale-dot"
                    data-level={level}
                    aria-hidden="true"
                  />
                  <span>{option}</span>
                </>
              ) : (
                <>
                  <span className="flex-1">{option}</span>
                  <span className="values-radio" aria-hidden="true">
                    {selected && <Check size={12} strokeWidth={3} />}
                  </span>
                </>
              )}
            </label>
          );
        })}
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          aria-pressed={isPublic}
          aria-label={`${question.text} 프로필에 공개`}
          disabled={answer?.choice == null}
          className={`inline-flex items-center gap-1 text-[11px] disabled:opacity-40 ${isPublic ? 'text-point' : 'text-fg-4'}`}
          onClick={onTogglePublic}
        >
          {isPublic ? <Eye size={12} /> : <LockKeyhole size={12} />}
          {isPublic ? '프로필 공개 중' : '프로필에 공개'}
        </button>
      </div>
    </fieldset>
  );
};
export default ValueQuestionField;
