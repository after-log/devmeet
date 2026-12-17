import { useReport } from '@/hooks/queries/safety/useReport';
import { useDemoStore } from '@/stores/demo';
import { toast } from 'sonner';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { REPORT_REASONS } from '@/data/options';
import { reportSchema } from '@/validation/community';

export const useReportForm = (id: string, close: () => void) => {
  const { mutateAsync: report } = useReport();
  const form = useSchemaForm(reportSchema.omit({ id: true }), {
    defaultValues: { reason: REPORT_REASONS[0] },
  });
  const submit = form.handleSubmit(async ({ reason }) => {
    if (useDemoStore.getState().demo) {
      close();
      return toast('둘러보기에서는 실제 신고가 접수되지 않아요.');
    }
    try {
      const r = await report({ id, reason });
      close();
      toast(`신고를 기록했어요 · ${r.id.slice(0, 8)}`);
    } catch (err) {
      toast((err as Error).message);
    }
  });
  return { form, submit };
};
