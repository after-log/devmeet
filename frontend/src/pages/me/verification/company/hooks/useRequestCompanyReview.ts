import { useWorkEmailCache } from './useWorkEmailCache';
import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { request } from '@/lib/api';
import type { WorkEmailStatus } from '@/lib/workEmail';
import type { z } from 'zod';
import type { companyEmailReviewSchema } from '@/validation/companyEmail';

export const useRequestCompanyReview = () => {
  const onSuccess = useWorkEmailCache();
  return useMutation({
    onSuccess,
    mutationKey: mutationKeys.member.companyReview.mutationKey,
    mutationFn: (input: z.output<typeof companyEmailReviewSchema>) =>
      request<WorkEmailStatus>('/work-email/company-review', 'POST', input),
  });
};
