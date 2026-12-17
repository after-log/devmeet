import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import {
  queryKeys,
  getAuthQueryScope,
  isSessionQueryKey,
  type AuthQueryScope,
} from './query-keys';
import { ApiError } from './api-error';

function handleAuthError(error: Error, key?: readonly unknown[]) {
  const scope = getAuthQueryScope(key);
  if (error instanceof ApiError && error.status === 401 && scope) {
    if (scope === 'member') {
      void endMemberSession();
      return;
    }
    void clearQueryScope(scope).then(() => {
      queryClient.setQueryData(queryKeys[scope].session.queryKey, {
        authenticated: false,
        username: '',
      });
    });
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => handleAuthError(error, query.queryKey),
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) =>
      handleAuthError(error, mutation.options.mutationKey),
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, error) =>
        count < 1 && !(error instanceof ApiError && error.status < 500),
    },
    mutations: { retry: false },
  },
});

/** Cancel before removing so an old session's response cannot repopulate its cache. */
export async function clearQueryScope(scope: AuthQueryScope) {
  await queryClient.cancelQueries({ queryKey: queryKeys[scope]._def });
  queryClient.removeQueries({ queryKey: queryKeys[scope]._def });
}

// Keep the session observer attached so mounted routes see logout immediately.
export async function endMemberSession() {
  const { member } = queryKeys;
  const cancelled = queryClient.cancelQueries({ queryKey: member._def });
  queryClient.setQueryData(member.session.queryKey, { user: null });
  queryClient.removeQueries({
    queryKey: member._def,
    predicate: (q) => !isSessionQueryKey(q.queryKey),
  });
  await cancelled;
}
