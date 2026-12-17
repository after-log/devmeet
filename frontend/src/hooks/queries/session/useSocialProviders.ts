import { queryKeys } from '@/lib/query-keys';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useSocialProviders = () =>
  useQuery({
    queryKey: queryKeys.public.providers.queryKey,
    queryFn: api.providers,
  });
