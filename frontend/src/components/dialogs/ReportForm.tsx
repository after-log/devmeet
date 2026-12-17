import { Controller } from 'react-hook-form';
import { FormErrors } from '@/components/ui/form-errors';
import { Select } from '@/components/ui/select';
import { DialogTitle } from '@/components/ui/dialog';
import { REPORT_REASONS } from '@/data/options';
import { useReportForm } from './hooks/useReportForm';

const ReportForm = ({ id, close }: { id: string; close: () => void }) => {
  const { form, submit } = useReportForm(id, close);
  return (
    <>
      <DialogTitle>신고 접수</DialogTitle>
      <label className="formlabel" htmlFor="report-reason">
        어떤 문제가 있었나요?
      </label>
      <Controller
        name="reason"
        control={form.control}
        render={({ field }) => (
          <Select
            id="report-reason"
            value={field.value}
            onValueChange={field.onChange}
            options={REPORT_REASONS}
          />
        )}
      />
      <FormErrors errors={form.formState.errors} />
      <button
        className="btn full"
        disabled={form.formState.isSubmitting}
        onClick={submit}
      >
        신고 기록하기
      </button>
      <p className="footnote">
        신고는 운영자가 검토하며, 신고자의 정보는 상대에게 공개되지 않아요.
      </p>
    </>
  );
};

export default ReportForm;
