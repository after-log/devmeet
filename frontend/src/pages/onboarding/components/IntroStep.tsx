import { Controller } from 'react-hook-form';
import type { StepFields } from '../hooks/useOnboardingForm';
import { TagInput } from './tag-input';

export default function IntroStep({
  form,
  draft,
  setDraft,
}: Pick<StepFields, 'form' | 'draft' | 'setDraft'>) {
  return (
    <>
      <label className="big-field" htmlFor="intro">
        <span className="flex justify-between">
          자기소개
          <span className="font-mono text-[11px] text-fg-4" aria-live="polite">
            {(draft.intro ?? '').length} / 1000
          </span>
        </span>
        <textarea
          id="intro"
          className="min-h-36"
          maxLength={1000}
          autoFocus
          placeholder="주말엔 동네 빵집을 찾아다녀요. 같이 빵 사서 한강에 피크닉 가실래요?"
          {...form.register('intro', {
            onChange: (event) => setDraft({ intro: event.target.value }),
          })}
        />
      </label>
      <div className="big-field">
        <label htmlFor="tags">나를 표현하는 태그 · 최대 5개</label>
        <Controller
          name="tagsText"
          control={form.control}
          render={({ field }) => (
            <TagInput
              id="tags"
              value={String(field.value ?? '')}
              placeholder="산책, 커피처럼 쓰고 Enter"
              onChange={(tagsText) => {
                field.onChange(tagsText);
                setDraft({ tagsText });
              }}
            />
          )}
        />
      </div>
    </>
  );
}
