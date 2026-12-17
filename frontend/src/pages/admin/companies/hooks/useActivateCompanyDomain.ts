import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { adminApi } from '../../api';
import { useInvalidateAdminData } from '../../hooks/useInvalidateAdminData';

export const useActivateCompanyDomain = () => {
  const onSuccess = useInvalidateAdminData();
  return useMutation({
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
};
