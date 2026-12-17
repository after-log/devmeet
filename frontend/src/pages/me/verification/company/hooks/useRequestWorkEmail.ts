import { useWorkEmailCache } from './useWorkEmailCache';
import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { request } from '@/lib/api';
import type { WorkEmailStatus } from '@/lib/workEmail';
import type { z } from 'zod';
import type { workEmailRequestSchema } from '@/validation/companyEmail';

export const useRequestWorkEmail = () => {
  const onSuccess = useWorkEmailCache();
  return useMutation({
    onSuccess,
    mutationKey: mutationKeys.member.workEmailRequest.mutationKey,
    mutationFn: (input: z.output<typeof workEmailRequestSchema>) =>
      request<WorkEmailStatus>('/work-email/request', 'POST', input),
  });
};
