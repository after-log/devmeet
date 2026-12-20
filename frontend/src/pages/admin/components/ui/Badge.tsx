import type { ReactNode } from 'react';
import {
  Clock3,
  CircleAlert,
  CircleCheck,
  CircleX,
  CircleMinus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { reviewLabels } from '../../constants/reviewLabels';

export function Badge({
  status,
  children,
}: {
  status: string;
  children?: ReactNode;
}) {
  const config = {
    PENDING: {
      tone: 'border-amber-200 bg-amber-50 text-amber-800',
      icon: Clock3,
    },
    OPEN: {
      tone: 'border-orange-200 bg-orange-50 text-orange-800',
      icon: CircleAlert,
    },
    APPROVED: {
      tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      icon: CircleCheck,
    },
    VALID: {
      tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      icon: CircleCheck,
    },
    REJECTED: { tone: 'border-red-200 bg-red-50 text-red-800', icon: CircleX },
    DISMISSED: {
      tone: 'border-neutral-200 bg-neutral-100 text-neutral-700',
      icon: CircleMinus,
    },
  }[status];
  const Icon = config?.icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs leading-5 font-semibold whitespace-nowrap',
        config?.tone ?? 'border-neutral-200 bg-neutral-100 text-neutral-700',
        status === 'MOCK' && 'tracking-[0.7px]',
      )}
    >
      {Icon && <Icon size={14} aria-hidden="true" className="shrink-0" />}
      {children ?? reviewLabels[status] ?? status}
    </span>
  );
}
