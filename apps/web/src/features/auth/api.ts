import {
  loginPayloadSchema,
  type AuthUser,
  type LoginPayload
} from '@pillai/shared';

import { apiFetch, clearCsrfToken } from '@/api/client';

type AuthResponse = {
  user: AuthUser | null;
};

export const getCurrentUser = async () => {
  const response = await apiFetch<AuthResponse>('/auth/me');
  return response.user;
};

export const login = async (payload: LoginPayload) => {
  const response = await apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(loginPayloadSchema.parse(payload))
  });

  clearCsrfToken();
  return response.user;
};

export const logout = async () => {
  await apiFetch<{ ok: boolean }>('/auth/logout', {
    method: 'POST'
  });

  clearCsrfToken();
};
