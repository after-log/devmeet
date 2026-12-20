import { useSchemaForm } from '@/hooks/useSchemaForm';
import { questionDraftSchema } from '@/validation/admin';
import { FormErrors } from '@/components/ui/form-errors';
import { Plus } from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import { AdminButton } from '../components/ui/AdminButton';
import { Field } from '../components/form/Field';
import { Modal } from '../components/dialog/Modal';
import { ModalActions } from '../components/dialog/ModalActions';

export default function QuestionCreateDialog() {
  const { closeDialog, addQuestion, categories } = useAdmin();
  const form = useSchemaForm(questionDraftSchema, {
    defaultValues: {
      text: '',
      section: categories[0]?.label ?? '',
      purpose: '매칭',
      options: ['', '', '', ''],
    },
  });
  const submit = form.handleSubmit(async (draft) => {
    await addQuestion(draft);
  });
  return (
    <Modal
      title="가치관 문항 추가"
      description="새로운 질문으로 서로를 더 알아갈 수 있도록 해 주세요."
      close={closeDialog}
    >
      <form noValidate onSubmit={submit}>
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-[13px] font-medium text-neutral-600">
            분류
            <select
              className="mt-1.75 block min-h-10.5 w-full rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-sm font-normal text-[#262626]"
              {...form.register('section')}
            >
              {categories.map((c) => (
                <option key={c.id}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-[13px] font-medium text-neutral-600">
            용도
            <select
              className="mt-1.75 block min-h-10.5 w-full rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-sm font-normal text-[#262626]"
              {...form.register('purpose')}
            >
              <option>매칭</option>
              <option>프로필</option>
            </select>
          </label>
        </div>
        <Field label="문항 내용">
          <input
            className="mt-1.75 block min-h-10.5 w-full rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-sm font-normal text-[#262626] placeholder:text-neutral-600"
            required
            maxLength={200}
            {...form.register('text')}
            placeholder="예: 함께 보내는 주말은 어떤 모습인가요?"
          />
        </Field>
        <div className="mt-5.5">
          <strong className="text-[13px] font-medium text-neutral-600">
            선택지{' '}
            <span className="ml-1.5 text-[12px] font-normal text-neutral-600">
              서로 다른 선택지 4개를 입력해 주세요.
            </span>
          </strong>
          {[0, 1, 2, 3].map((i) => (
            <label key={i} className="mt-2.5 flex items-center gap-2.5">
              <span className="rounded-md bg-[#f5f5f5] p-1.5 font-mono text-[12px] text-neutral-600">
                {String(i + 1).padStart(2, '0')}
              </span>
              <input
                className="min-h-10.5 w-full rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-sm text-[#262626] placeholder:text-neutral-600"
                aria-label={`선택지 ${i + 1}`}
                required
                maxLength={100}
                placeholder={`선택지 ${i + 1}`}
                {...form.register(`options.${i}`)}
              />
            </label>
          ))}
        </div>
        <p className="mt-2.5! text-[12px] text-neutral-600">
          추가된 문항은 활성 상태로 시작합니다.
        </p>
        <FormErrors
          errors={form.formState.errors}
          className="mt-3 text-sm text-red-700"
        />
        <ModalActions>
          <AdminButton onClick={closeDialog}>취소</AdminButton>
          <AdminButton
            type="submit"
            variant="primary"
            disabled={form.formState.isSubmitting}
          >
            <Plus size={16} /> 문항 추가
          </AdminButton>
        </ModalActions>
      </form>
    </Modal>
  );
}
