import { mutationKeys } from '@/lib/query-keys';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useLinkProvider = () =>
  useMutation({
    mutationKey: mutationKeys.member.socialLink.mutationKey,
    mutationFn: api.link,
  });
