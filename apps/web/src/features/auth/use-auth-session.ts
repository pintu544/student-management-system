import { useQuery } from '@tanstack/react-query';

import { getCurrentUser } from './api';

export const authQueryKey = ['auth', 'session'] as const;

export const useAuthSession = () =>
  useQuery({
    queryKey: authQueryKey,
    queryFn: getCurrentUser,
    retry: false
  });
