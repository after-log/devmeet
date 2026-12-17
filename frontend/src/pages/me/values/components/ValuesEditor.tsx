import { ArrowRight } from 'lucide-react';
import type { ValueSection } from '@/hooks/useValueCatalog';
import { useValuesForm } from '../hooks/useValuesForm';
import { useValueSections } from '../hooks/useValueSections';
import ValuesProgress from './ValuesProgress';
import ValuesTabs from './ValuesTabs';
import ValueQuestionField from './ValueQuestionField';
import ValuesSaveBar from './ValuesSaveBar';

const ValuesEditor = ({ sections }: { sections: ValueSection[] }) => {
  const {
    answers,
    counts,
    answered,
    total,
    publicCount,
    isPending,
    update,
    togglePublic,
    saveProps,
  } = useValuesForm(sections);
  const { active, panel, changeSection, tabProps } = useValueSections(
    sections.length,
  );
  const section = sections[active];
  return (
    <div className="values-page">
      <ValuesProgress
        answered={answered}
        total={total}
        publicCount={publicCount}
      />
      <ValuesTabs
        sections={sections}
        active={active}
        counts={counts}
        changeSection={changeSection}
        {...tabProps}
      />
      <div
        ref={panel}
        role="tabpanel"
        id={`panel-${section.id}`}
        aria-labelledby={`tab-${section.id}`}
        tabIndex={0}
        className="values-panel"
      >
        <div className="values-section-heading">
          <span className="text-[28px] text-sub" aria-hidden="true">
            {section.icon}
          </span>
          <p className="my-1 font-mono text-xs tracking-[0.2em]">
            {section.english}
          </p>
          <p className="mt-2 mb-3 text-xs text-fg-3">{section.description}</p>
          <span className="font-mono text-[10px] text-fg-4">
            {counts[active]} / {section.questions.length} 답변
          </span>
        </div>
        <div className="space-y-9 py-7">
          {section.questions.map((question, index) => (
            <ValueQuestionField
              key={question.id}
              question={question}
              index={index}
              answer={answers[question.id]}
              isPending={isPending}
              onChoice={(choice) => update(question.id, { choice })}
              onTogglePublic={() => togglePublic(question.id)}
            />
          ))}
        </div>
        {active < sections.length - 1 && (
          <button
            className="values-next"
            onClick={() => changeSection(active + 1, true)}
          >
            다음 섹션 · {sections[active + 1].label}
            <ArrowRight className="ico" aria-hidden="true" />
          </button>
        )}
      </div>

      <ValuesSaveBar
        publicCount={publicCount}
        isPending={isPending}
        {...saveProps}
      />
    </div>
  );
};
export default ValuesEditor;
