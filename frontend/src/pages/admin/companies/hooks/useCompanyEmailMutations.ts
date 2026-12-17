import { queryKeys, mutationKeys, isSessionQueryKey } from '@/lib/query-keys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api';

export const useCompanyEmailMutations = () => {
  const client = useQueryClient();
  const onSuccess = () =>
    client.invalidateQueries({
      queryKey: queryKeys.admin._def,
      predicate: (query) => !isSessionQueryKey(query.queryKey),
    });
  const review = useMutation({
    mutationKey: mutationKeys.admin.companyEmailReview.mutationKey,
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Parameters<typeof adminApi.reviewCompanyEmail>[1];
    }) => adminApi.reviewCompanyEmail(id, input),
    onSuccess,
  });
  const register = useMutation({
    mutationKey: mutationKeys.admin.companyDomainRegister.mutationKey,
    mutationFn: adminApi.registerCompanyDomain,
    onSuccess,
  });
  const activate = useMutation({
    mutationKey: mutationKeys.admin.companyDomainActivate.mutationKey,
    mutationFn: ({
      domain,
      active,
      note,
    }: {
      domain: string;
      active: boolean;
      note: string;
    }) => adminApi.activateCompanyDomain(domain, active, note),
    onSuccess,
  });
  return {
    review: (
      id: string,
      input: Parameters<typeof adminApi.reviewCompanyEmail>[1],
    ) => review.mutateAsync({ id, input }),
    register: register.mutateAsync,
    activate: (domain: string, active: boolean, note: string) =>
      activate.mutateAsync({ domain, active, note }),
  };
};
