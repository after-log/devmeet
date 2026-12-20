import { useAdminQuery } from '../../hooks/useAdminQuery';
import { useUpdateMatchingSchedule } from './useUpdateMatchingSchedule';
import { queryKeys } from '@/lib/query-keys';
import { useState } from 'react';
import { adminApi } from '../../api';
import { useAdmin } from '../../hooks/useAdmin';

const useMatchingSettings = () => {
  const { username } = useAdmin();
  const [notice, setNotice] = useState('');

  const queryKey = queryKeys.admin.account(username)._ctx.matching.queryKey;
  const query = useAdminQuery(username, {
    queryKey,
    queryFn: adminApi.matching,
  });
  const schedule = useUpdateMatchingSchedule(username);
  const data = query.data ?? null;
  return {
    data,
    loading: query.isFetching,
    error: query.error?.message ?? '',
    notice,
    setNotice,
    schedule,
    refresh: () => {
      void query.refetch();
    },
    visiblePresets:
      data?.presets.filter(
        (preset) => !preset.deletedAt && !preset.supersededAt,
      ) ?? [],
    activePreset: data?.presets.find((preset) => preset.id === data.activeId),
  };
};

export default useMatchingSettings;
