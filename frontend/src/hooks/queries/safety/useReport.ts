import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useReport = () =>
  useMutation({
    mutationKey: mutationKeys.member.report.mutationKey,
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      api.report(id, reason),
  });
