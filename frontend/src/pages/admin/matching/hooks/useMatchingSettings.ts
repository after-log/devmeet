import { mutationKeys, queryKeys } from '@/lib/query-keys';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api';
import { useAdmin } from '../../hooks/useAdmin';

const useMatchingSettings = () => {
  const { authenticated, username } = useAdmin();
  const [notice, setNotice] = useState('');
  const client = useQueryClient();
  const queryKey = queryKeys.admin.account(username)._ctx.matching.queryKey;
  const query = useQuery({
    queryKey,
    queryFn: adminApi.matching,
    enabled: authenticated,
  });
  const schedule = useMutation({
    mutationKey: mutationKeys.admin.matchingSchedule.mutationKey,
    mutationFn: adminApi.updateMatchingSchedule,
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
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
