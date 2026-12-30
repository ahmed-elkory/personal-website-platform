import type {
  ApiErrorResponse,
  CsrfResponse,
} from "./types";

const API_BASE_URL = "/api";

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

async function parseApiError(
  response: Response,
): Promise<ApiErrorResponse> {
  try {
    const error = (await response.json()) as ApiErrorResponse;

    return error;
  } catch {
    return {
      timestamp: new Date().toISOString(),
      status: response.status,
      error: response.statusText || "Request Failed",
      message: "An unexpected error occurred.",
      path: "",
    };
  }
}

async function getCsrfToken(): Promise<CsrfResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/csrf`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return (await response.json()) as CsrfResponse;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const method = options.method ?? "GET";
  const headers = new Headers({
    Accept: "application/json",
  });

  const requiresCsrf = !["GET"].includes(method);

  if (requiresCsrf) {
    const csrf = await getCsrfToken();
    headers.set(csrf.headerName, csrf.token);
  }

  let body: BodyInit | undefined;

  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers,
    body,
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}