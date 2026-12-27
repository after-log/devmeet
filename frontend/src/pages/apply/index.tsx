import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Check } from 'lucide-react';
import SocialButtons from '@/components/SocialButtons';
import PixelLoader from '@/components/pixel/PixelLoader';
import { FormErrors } from '@/components/ui/form-errors';
import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { setFormError } from '@/hooks/setFormError';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/query-keys';

const applicationSchema = z.object({
  nickname: z.string().trim().min(1, '닉네임을 입력해 주세요.').max(30),
  age: z
    .number({ error: '만 나이를 입력해 주세요.' })
    .int('만 나이는 정수로 입력해 주세요.')
    .min(19, '만 19세 이상부터 신청할 수 있어요.')
    .max(80, '만 80세 이하로 입력해 주세요.'),
  contactEmail: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email('안내받을 이메일 주소를 확인해 주세요.')),
});

export default function ApplyPage() {
  const user = useSessionUser();
  const [params] = useSearchParams();
  const client = useQueryClient();
  const queryKey = queryKeys.member.account(user?.id)._ctx.launchApplication
    .queryKey;
  const status = useQuery({
    queryKey,
    queryFn: api.launchApplication,
    enabled: !!user,
  });
  const form = useSchemaForm(applicationSchema, { mode: 'onSubmit' });
  const busy = form.formState.isSubmitting;
  const submit = form.handleSubmit(async (input) => {
    form.clearErrors('root');
    try {
      const saved = await api.submitLaunchApplication(input);
      await client.cancelQueries({ queryKey, exact: true });
      client.setQueryData(queryKey, saved);
    } catch (error) {
      setFormError(form.setError, error);
    }
  });

  if (user && status.isPending)
    return <PixelLoader label="신청 내역 확인 중" />;

  if (user && status.isError)
    return (
      <section data-no-type>
        <p className="error" role="alert">
          {status.error.message}
        </p>
        <button
          className="btn secondary full mt-4"
          type="button"
          onClick={() => void status.refetch()}
        >
          다시 시도
        </button>
      </section>
    );

  if (user && status.data?.submitted)
    return (
      <section data-no-type className="py-7" role="status">
        <Check className="mb-4 text-point" aria-hidden="true" />
        <h1 className="onboard-hero">신청이 접수됐어요.</h1>
        <p className="onboard-lead">
          입력하신 이메일로 다음 절차를 안내해 드려요.
        </p>
        <Link className="btn full flex items-center justify-center" to="/">
          홈으로
        </Link>
      </section>
    );

  return (
    <section data-no-type className="py-5">
      <h1 className="onboard-hero">찌릿 이용 신청</h1>
      {params.get('oauth') === 'error' && (
        <p className="error" role="alert">
          카카오 로그인에 실패했어요. 다시 시도해 주세요.
        </p>
      )}
      {user && status.data?.kakaoAuthenticated ? (
        <form noValidate onSubmit={submit}>
          <fieldset className="m-0 min-w-0 border-0 p-0" disabled={busy}>
            <label className="formlabel">
              닉네임
              <input
                className="mt-2"
                autoComplete="nickname"
                maxLength={30}
                required
                {...form.register('nickname')}
              />
            </label>
            <label className="formlabel">
              만 나이
              <input
                className="mt-2"
                type="number"
                inputMode="numeric"
                min={19}
                max={80}
                required
                {...form.register('age', { valueAsNumber: true })}
              />
            </label>
            <label className="formlabel">
              안내받을 이메일
              <input
                className="mt-2"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                {...form.register('contactEmail')}
              />
            </label>
            <p className="mt-4 text-xs leading-relaxed text-fg-3">
              입력하신 정보는 신청 접수와 이용 안내에 사용돼요.
            </p>
            <FormErrors errors={form.formState.errors} />
            <button className="btn full mt-5" type="submit">
              {busy ? <PixelLoader label="신청 중" /> : '신청 제출'}
            </button>
          </fieldset>
        </form>
      ) : (
        <>
          <p className="onboard-lead">
            카카오로 로그인한 뒤 간단한 정보를 입력해 주세요.
          </p>
          <SocialButtons />
        </>
      )}
    </section>
  );
}
