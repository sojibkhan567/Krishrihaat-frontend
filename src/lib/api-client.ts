import { getAccessToken, clearAccessToken } from "./token-cache";

const BASE_URL = `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_API_PREFIX}`;

export class ApiClientError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown; // plain object → JSON, or a FormData instance (file uploads) passed through as-is
  skipAuth?: boolean;
  retryOn401?: boolean;
}

async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { body, skipAuth, retryOn401 = true, headers, ...rest } = options;

  const isFormData = body instanceof FormData;
  const finalHeaders: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(headers as Record<string, string>),
  };

  if (!skipAuth) {
    try {
      const token = await getAccessToken();
      finalHeaders.Authorization = `Bearer ${token}`;
    } catch {
      // let the request go cookie-only; backend will 401 if truly unauthenticated
    }
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    credentials: "include",
    body: isFormData
      ? (body as FormData)
      : body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  if (res.status === 401 && retryOn401 && !skipAuth) {
    clearAccessToken();
    return apiFetch<T>(path, { ...options, retryOn401: false });
  }

  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.success) {
    throw new ApiClientError(
      data?.message ?? "Request failed",
      res.status,
      data?.errors,
    );
  }

  return data.data as T;
}

export const api = {
  get: <T>(path: string, options?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};
