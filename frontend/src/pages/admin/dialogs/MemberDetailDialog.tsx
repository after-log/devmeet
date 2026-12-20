import { useSchemaForm } from '@/hooks/useSchemaForm';
import { suspensionSchema } from '@/validation/admin';
import { FormErrors } from '@/components/ui/form-errors';
import AdminPhoto from '../components/AdminPhoto';
import type { Member } from '../types';
import { useAdmin } from '../hooks/useAdmin';
import { AdminButton } from '../components/ui/AdminButton';
import { Badge } from '../components/ui/Badge';
import { DetailList } from '../components/dialog/DetailList';
import { Field } from '../components/form/Field';
import { Modal } from '../components/dialog/Modal';
import { ModalActions } from '../components/dialog/ModalActions';
import { TextArea } from '../components/form/TextArea';

export default function MemberDetailDialog({ member }: { member: Member }) {
  const { closeDialog, openReview, toggleSuspension } = useAdmin();
  const form = useSchemaForm(suspensionSchema, {
    defaultValues: { suspended: !member.suspended, reason: '' },
  });
  return (
    <Modal
      title="회원 상세"
      description={`${member.id} · 가입 ${member.joined}`}
      close={closeDialog}
    >
      <div className="flex items-center gap-4.25">
        <AdminPhoto
          className="h-21.25 w-18.75 rounded-xl object-cover"
          src={member.photos[0]}
          alt={member.name}
        />
        <div>
          <h3 className="text-lg font-semibold">{member.name}</h3>
          <p className="mt-0.75! mb-1.75! text-[13px] text-neutral-600">
            {member.email}
          </p>
          <Badge status={member.suspended ? 'REJECTED' : 'APPROVED'}>
            {member.suspended ? '이용 제한' : '정상 회원'}
          </Badge>
        </div>
      </div>
      <DetailList
        items={[
          ['직무', member.role],
          ['성별', member.gender ?? '미입력'],
          [
            '나이 / 지역',
            member.hasProfile ? `${member.age}세 / ${member.region}` : '미등록',
          ],
          ['프로필 검수', <Badge status={member.review} />],
        ]}
      />
      <Field
        label={member.suspended ? '이용 제한 해제 사유' : '이용 제한 사유'}
      >
        <TextArea
          maxLength={1000}
          {...form.register('reason')}
          placeholder="처리 사유를 입력해 주세요."
        />
      </Field>
      <FormErrors
        errors={form.formState.errors}
        className="mt-3 text-sm text-red-700"
      />
      <ModalActions>
        <AdminButton
          disabled={!member.hasProfile}
          onClick={() => openReview(member)}
        >
          프로필 사진 확인
        </AdminButton>
        <AdminButton
          variant={member.suspended ? 'primary' : 'danger'}
          disabled={form.formState.isSubmitting}
          onClick={form.handleSubmit((input) =>
            toggleSuspension(member, input.reason),
          )}
        >
          {member.suspended ? '이용 제한 해제' : '이용 제한'}
        </AdminButton>
      </ModalActions>
    </Modal>
  );
}
