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
    void replaceAdminSession({ authenticated: false, username: '' });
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

// 세션 구독은 유지하고 이전 계정의 요청과 조회 결과만 정리한다.
async function replaceSession(
  scope: AuthQueryScope,
  session: { user: null } | { authenticated: boolean; username: string },
) {
  const keys = queryKeys[scope];
  const cancelled = queryClient.cancelQueries({ queryKey: keys._def });
  queryClient.setQueryData(keys.session.queryKey, session);
  queryClient.removeQueries({
    queryKey: keys._def,
    predicate: (query) => !isSessionQueryKey(query.queryKey),
  });
  await cancelled;
}

export const endMemberSession = () => replaceSession('member', { user: null });

export const replaceAdminSession = (session: {
  authenticated: boolean;
  username: string;
}) => replaceSession('admin', session);
