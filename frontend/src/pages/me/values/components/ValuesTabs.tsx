import type { ValueSection } from '@/hooks/useValueCatalog';
import type { useValueSections } from '../hooks/useValueSections';

type Props = ReturnType<typeof useValueSections>['tabProps'] & {
  sections: ValueSection[];
  counts: number[];
  active: number;
  changeSection: (index: number) => void;
};
const ValuesTabs = ({
  sections,
  counts,
  active,
  tabs,
  changeSection,
  tabKey,
}: Props) => (
  <div className="values-tabs" role="tablist" aria-label="가치관 섹션">
    {sections.map((item, index) => (
      <button
        key={item.id}
        ref={(el) => {
          tabs.current[index] = el;
        }}
        type="button"
        role="tab"
        id={`tab-${item.id}`}
        aria-controls={`panel-${item.id}`}
        aria-selected={active === index}
        tabIndex={active === index ? 0 : -1}
        className={`values-tab ${active === index ? 'is-active' : ''}`}
        onClick={() => changeSection(index)}
        onKeyDown={(event) => tabKey(event, index)}
      >
        <b className="text-base leading-none font-normal" aria-hidden="true">
          {item.icon}
        </b>
        {item.label}
        <span>
          {counts[index]} /{item.questions.length}
        </span>
      </button>
    ))}
  </div>
);
export default ValuesTabs;
