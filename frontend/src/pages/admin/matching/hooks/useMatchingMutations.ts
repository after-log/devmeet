import { queryKeys, mutationKeys, isSessionQueryKey } from '@/lib/query-keys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api';

export const useMatchingMutations = () => {
  const client = useQueryClient();
  const onSuccess = () =>
    client.invalidateQueries({
      queryKey: queryKeys.admin._def,
      predicate: (query) => !isSessionQueryKey(query.queryKey),
    });
  const create = useMutation({
    mutationKey: mutationKeys.admin.matchingCreate.mutationKey,
    mutationFn: adminApi.createMatchingPreset,
    onSuccess,
  });
  const edit = useMutation({
    mutationKey: mutationKeys.admin.matchingEdit.mutationKey,
    mutationFn: ({
      id,
      draft,
    }: {
      id: string;
      draft: Parameters<typeof adminApi.editMatchingPreset>[1];
    }) => adminApi.editMatchingPreset(id, draft),
    onSuccess,
  });
  const remove = useMutation({
    mutationKey: mutationKeys.admin.matchingDelete.mutationKey,
    mutationFn: adminApi.deleteMatchingPreset,
    onSuccess,
  });
  const activate = useMutation({
    mutationKey: mutationKeys.admin.matchingActivate.mutationKey,
    mutationFn: adminApi.activateMatchingPreset,
    onSuccess,
  });
  return {
    create: create.mutateAsync,
    edit: edit.mutateAsync,
    remove: remove.mutateAsync,
    activate: activate.mutateAsync,
  };
};
