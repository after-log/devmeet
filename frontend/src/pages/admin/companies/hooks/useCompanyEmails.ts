import { useAdminQuery } from '../../hooks/useAdminQuery';
import { queryKeys } from '@/lib/query-keys';
import { useState } from 'react';
import { adminApi } from '../../api';
import { useAdmin } from '../../hooks/useAdmin';

const useCompanyEmails = () => {
  const { username } = useAdmin();
  const [notice, setNotice] = useState('');
  const query = useAdminQuery(username, {
    queryKey: queryKeys.admin.account(username)._ctx.companyEmails.queryKey,
    queryFn: adminApi.companyEmails,
  });
  return {
    data: query.data ?? null,
    loading: query.isFetching,
    error: query.error?.message ?? '',
    notice,
    refresh: () => {
      void query.refetch();
    },
    saved: () => {
      setNotice('기업 이메일 인증 설정을 저장했어요.');
    },
  };
};

export default useCompanyEmails;
