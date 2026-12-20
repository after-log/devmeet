import type { ReactNode } from 'react';

export function DetailList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="my-5 text-sm">
      {items.map(([label, value]) => (
        <div key={label} className="flex border-b border-[#f5f5f5] py-3">
          <dt className="w-28.75 shrink-0 text-neutral-600">{label}</dt>
          <dd className="m-0 text-neutral-700">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
