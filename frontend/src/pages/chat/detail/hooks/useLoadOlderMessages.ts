import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { messagesQuery } from '../../messagesQuery';
import { mergeOlder } from '../../messageCache';

export const useLoadOlderMessages = (
  profileId: string,
  cursor: string | null,
) => {
  const client = useQueryClient();
  const owner = useMemberId();
  const page = messagesQuery(owner ?? '', profileId, cursor ?? undefined);
  const isFetching =
    useIsFetching({ queryKey: page.queryKey, exact: true }) > 0;

  const loadOlder = async () => {
    if (!owner || !cursor || isFetching) return;
    const older = await client.fetchQuery(page);
    client.setQueryData(messagesQuery(owner, profileId).queryKey, (current) =>
      mergeOlder(current, cursor, older),
    );
  };
  return { isFetching, loadOlder };
};
