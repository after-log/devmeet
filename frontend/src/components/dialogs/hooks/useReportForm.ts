import { toast } from 'sonner';
import { useApp } from '@/stores/app';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { useSafetyMutations } from '@/hooks/queries/useSafety';
import { REPORT_REASONS } from '@/data/options';
import { reportSchema } from '@/validation/community';

export const useReportForm = (id: string, close: () => void) => {
  const safety = useSafetyMutations();
  const demo = useApp((s) => s.demo);
  const form = useSchemaForm(reportSchema.omit({ id: true }), {
    defaultValues: { reason: REPORT_REASONS[0] },
  });
  const submit = form.handleSubmit(async ({ reason }) => {
    if (demo) {
      close();
      return toast('둘러보기에서는 실제 신고가 접수되지 않아요.');
    }
    try {
      const r = await safety.report(id, reason);
      close();
      toast(`신고를 기록했어요 · ${r.id.slice(0, 8)}`);
    } catch (err) {
      toast((err as Error).message);
    }
  });
  return { form, submit };
};
