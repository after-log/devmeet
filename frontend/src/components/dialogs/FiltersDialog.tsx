import { useState, type ReactElement } from 'react';
import { Controller } from 'react-hook-form';
import { FormErrors } from '@/components/ui/form-errors';
import { Select } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useFiltersForm } from './hooks/useFiltersForm';

const FiltersForm = ({ close }: { close: () => void }) => {
  const { form, save } = useFiltersForm(close);
  return (
    <form noValidate onSubmit={save}>
      <DialogTitle>추천 조건</DialogTitle>
      <label className="formlabel" htmlFor="filter-region">
        지역
      </label>
      <Controller
        name="region"
        control={form.control}
        render={({ field }) => (
          <Select
            id="filter-region"
            value={field.value || 'all'}
            onValueChange={(value) =>
              field.onChange(value === 'all' ? '' : value)
            }
            options={[
              { value: 'all', label: '서울·경기 전체' },
              { value: '서울', label: '서울시' },
              { value: '경기', label: '경기도' },
            ]}
          />
        )}
      />

      <div className="grid grid-cols-2 gap-2">
        <label className="formlabel">
          최소 나이
          <input
            className="mt-2"
            type="number"
            min={19}
            max={80}
            {...form.register('minAge', { valueAsNumber: true })}
          />
        </label>
        <label className="formlabel">
          최대 나이
          <input
            className="mt-2"
            type="number"
            min={19}
            max={80}
            {...form.register('maxAge', { valueAsNumber: true })}
          />
        </label>
      </div>
      <DialogDescription className="secure mt-5.5">
        변경한 조건은 다음 날 새 추천에 적용돼요.
        <br />
        오늘 이미 배정된 인연은 유지돼요.
      </DialogDescription>
      <FormErrors errors={form.formState.errors} />
      <button
        type="submit"
        className="btn full"
        disabled={form.formState.isSubmitting}
      >
        조건 저장
      </button>
    </form>
  );
};

const FiltersDialog = ({ children }: { children: ReactElement }) => {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <FiltersForm close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};
export default FiltersDialog;
