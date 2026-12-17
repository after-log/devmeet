import { memberSnapshotQuery, sessionQuery } from './member-queries';
import { queryClient } from './query-client';
import { useDemoStore } from '@/stores/demo';

export const refreshMember = async () => {
  const user = queryClient.getQueryData(sessionQuery.queryKey)?.user;
  if (!user?.profile || useDemoStore.getState().demo) return;
  await queryClient.invalidateQueries(
    { queryKey: memberSnapshotQuery(user.id).queryKey },
    { cancelRefetch: false },
  );
};
