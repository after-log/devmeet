import { useWorkEmailCache } from './useWorkEmailCache';
import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { request } from '@/lib/api';
import type { WorkEmailStatus } from '@/lib/workEmail';
import type { z } from 'zod';
import type { workEmailCodeSchema } from '@/validation/companyEmail';

export const useVerifyWorkEmail = () => {
  const onSuccess = useWorkEmailCache();
  return useMutation({
    onSuccess,
    mutationKey: mutationKeys.member.workEmailVerify.mutationKey,
    mutationFn: (input: z.output<typeof workEmailCodeSchema>) =>
      request<WorkEmailStatus>('/work-email/verify', 'POST', input),
  });
};
