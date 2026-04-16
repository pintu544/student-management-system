import { apiErrorSchema, csrfTokenSchema } from '@pillai/shared';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? 'http://localhost:4000';

let csrfTokenCache: string | null = null;

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

const isSafeMethod = (method: string) => ['GET', 'HEAD', 'OPTIONS'].includes(method);

const fetchCsrfToken = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/csrf-token`, {
    credentials: 'include'
  });

  const payload = csrfTokenSchema.parse(await response.json());
  csrfTokenCache = payload.csrfToken;
  return csrfTokenCache;
};

const ensureCsrfToken = async () => csrfTokenCache ?? fetchCsrfToken();

const parseError = async (response: Response) => {
  try {
    const data = apiErrorSchema.parse(await response.json());

    return new ApiClientError(
      response.status,
      data.error.code,
      data.error.message,
      data.error.details?.fields
    );
  } catch {
    return new ApiClientError(response.status, 'REQUEST_FAILED', 'Request failed');
  }
};

type ApiFetchOptions = RequestInit & {
  retryOnCsrf?: boolean;
  skipCsrf?: boolean;
};

export const clearCsrfToken = () => {
  csrfTokenCache = null;
};

export const apiFetch = async <T>(path: string, options: ApiFetchOptions = {}): Promise<T> => {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (!isSafeMethod(method) && !options.skipCsrf) {
    headers.set('x-csrf-token', await ensureCsrfToken());
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include'
  });

  if (response.status === 403 && !options.retryOnCsrf && !isSafeMethod(method)) {
    clearCsrfToken();
    return apiFetch<T>(path, {
      ...options,
      retryOnCsrf: true
    });
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};
