import { X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

/**
 * 태그 입력: 글자를 쓰고 Enter나 쉼표를 누르면 알약 하나가 생기고, ✕로 지운다.
 * 값은 지금까지처럼 쉼표로 이은 글자(예: "산책, 커피")로 주고받는다.
 */
export const TagInput = ({
  id,
  value,
  onChange,
  max = 5,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  placeholder?: string;
}) => {
  const tags = value
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const [text, setText] = useState('');
  const full = tags.length >= max;
  const commit = (raw: string) => {
    const tag = raw.replace(/,/g, '').trim().slice(0, 20);
    if (!tag || full || tags.includes(tag)) return setText('');
    onChange([...tags, tag].join(', '));
    setText('');
  };
  const remove = (tag: string) =>
    onChange(tags.filter((t) => t !== tag).join(', '));
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit(text);
    } else if (e.key === 'Backspace' && !text && tags.length)
      remove(tags[tags.length - 1]);
  };
  return (
    <div className="tag-input">
      {tags.map((tag) => (
        <span key={tag} className="tag-chip">
          {tag}
          <button
            type="button"
            aria-label={`${tag} 태그 지우기`}
            onClick={() => remove(tag)}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </span>
      ))}
      {!full && (
        <input
          id={id}
          value={text}
          maxLength={21}
          placeholder={tags.length ? '태그 더하기' : placeholder}
          enterKeyHint="done"
          onChange={(e) => {
            if (e.target.value.includes(',')) commit(e.target.value);
            else setText(e.target.value);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => commit(text)}
        />
      )}
    </div>
  );
};
