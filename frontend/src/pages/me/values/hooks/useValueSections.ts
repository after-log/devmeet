import { useRef, useState, type KeyboardEvent } from 'react';

export const useValueSections = (count: number) => {
  const [selected, setActive] = useState(0);
  const active = Math.min(selected, count - 1);
  const panel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const changeSection = (index: number, focus = false) => {
    setActive(index);
    if (focus) tabs.current[index]?.focus();
    tabs.current[index]?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    });
    panel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const tabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % count;
    else if (event.key === 'ArrowLeft') next = (index + count - 1) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault();
    changeSection(next, true);
  };

  return { active, panel, changeSection, tabProps: { tabs, tabKey } };
};
