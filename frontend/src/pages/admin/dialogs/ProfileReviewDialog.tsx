import { useSchemaForm } from '@/hooks/useSchemaForm';
import { photoReviewSchema } from '@/validation/admin';
import { FormErrors } from '@/components/ui/form-errors';
import AdminPhoto from '../components/AdminPhoto';
import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Member } from '../types';
import { useAdmin } from '../hooks/useAdmin';
import { AdminButton } from '../components/ui/AdminButton';
import { Badge } from '../components/ui/Badge';
import { Field } from '../components/form/Field';
import { Guidance } from '../components/dialog/Guidance';
import { Modal } from '../components/dialog/Modal';
import { ModalActions } from '../components/dialog/ModalActions';
import { TextArea } from '../components/form/TextArea';

export default function ProfileReviewDialog({ member }: { member: Member }) {
  const { closeDialog, reviewProfile } = useAdmin();
  const [photoIndex, setPhotoIndex] = useState(0);
  const form = useSchemaForm(photoReviewSchema, {
    defaultValues: {
      status: 'APPROVED',
      reason: '',
      photos: member.reviewPhotos,
    },
  });
  const submitReview = (status: 'APPROVED' | 'REJECTED') => {
    form.setValue('status', status);
    void form.handleSubmit((input) =>
      reviewProfile(member, input.status, input.reason),
    )();
  };
  return (
    <Modal
      title="프로필 검수"
      description={`${member.name} · ${member.id} · 등록 ${member.joined}`}
      close={closeDialog}
    >
      <div className="grid grid-cols-2 gap-6.25 max-sm:grid-cols-1">
        <div>
          <AdminPhoto
            className="h-80 w-full rounded-xl bg-[#f5f5f5] object-cover max-sm:h-75"
            src={member.photos[photoIndex]}
            alt={`${member.name} 등록 사진 ${photoIndex + 1}`}
          />
          <div className="mt-2.5 flex gap-2.25">
            {member.photos.map((src, i) => (
              <button
                key={src}
                className={cn(
                  'h-15.5 w-14 rounded-md bg-white p-0.5',
                  i === photoIndex
                    ? 'border-2 border-[#404040]'
                    : 'border border-[#e5e5e5]',
                )}
                onClick={() => setPhotoIndex(i)}
                aria-label={`사진 ${i + 1} 확인`}
              >
                <AdminPhoto
                  className="size-full rounded-[3px] object-cover"
                  src={src}
                  alt={`등록 사진 ${i + 1}`}
                />
              </button>
            ))}
          </div>
        </div>
        <div>
          <Badge status={member.review} />
          <h3 className="mt-3.25! mb-1.5! text-[21px] font-semibold max-sm:text-[19px]">
            {member.name}{' '}
            <small className="text-sm font-normal text-neutral-600">
              {member.age}세 · {member.gender ?? '성별 미입력'}
            </small>
          </h3>
          <p className="text-sm text-neutral-600">
            {member.role}
            <br />
            {member.region}
          </p>
          <Guidance title="사진 검수 기준">
            <ul className="mt-2.25 mb-0 list-disc pl-3.75 leading-[1.9]">
              <li>본인의 얼굴을 명확하게 확인할 수 있나요?</li>
              <li>부적절하거나 타인의 사진이 아닌가요?</li>
              <li>등록한 사진 3장을 모두 확인해 주세요.</li>
            </ul>
          </Guidance>
          {member.reason && (
            <p className="mt-2.5! text-[12px] text-neutral-600">
              이전 반려 사유: {member.reason}
            </p>
          )}
          <Field label="검수 사유" hint="불합격 시 필수">
            <TextArea
              maxLength={500}
              placeholder="수정이 필요한 부분을 구체적으로 적어 주세요."
              {...form.register('reason')}
            />
          </Field>
          <FormErrors
            errors={form.formState.errors}
            className="mt-3 text-sm text-red-700"
          />
          <ModalActions>
            <AdminButton
              variant="danger"
              disabled={form.formState.isSubmitting}
              onClick={() => submitReview('REJECTED')}
            >
              <X size={16} /> 불합격
            </AdminButton>
            <AdminButton
              variant="primary"
              disabled={form.formState.isSubmitting}
              onClick={() => submitReview('APPROVED')}
            >
              <Check size={16} /> 합격
            </AdminButton>
          </ModalActions>
        </div>
      </div>
    </Modal>
  );
}
