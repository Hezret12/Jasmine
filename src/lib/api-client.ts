/**
 * Thin fetch wrapper for the future REST API (e.g. Nest.js + PostgreSQL).
 *
 * Not used yet — feature `api.ts` modules currently resolve mock data. When the
 * backend is ready, replace the mock bodies with calls such as:
 *
 *   return apiClient<Paginated<User>>("/users", { params: { page, pageSize, search } });
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type QueryValue = string | number | boolean | null | undefined;

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, QueryValue>;
}

export async function apiClient<T>(path: string, { body, params, headers, ...init }: RequestOptions = {}): Promise<T> {
  const url = new URL(`${API_BASE_URL}${path}`, typeof window === "undefined" ? "http://localhost" : window.location.origin);

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }

  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "include",
  });

  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message = (data as { message?: string } | null)?.message ?? response.statusText;
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}
